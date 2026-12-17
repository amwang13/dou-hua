#!/usr/bin/env python3
"""Read-only access to local Claude Science records (~/.claude-science).

Library used by server.py, and a CLI for Claude Code:
  python3 cs.py orgs
  python3 cs.py sessions [--q TEXT] [--project NAME] [--limit N]
  python3 cs.py show SESSION_ID [--no-tools] [--notices] [--subagents] [--max-chars N]
  python3 cs.py search TEXT [--session SESSION_ID] [--limit N] [--timeout SEC]
  python3 cs.py artifacts SESSION_ID
  python3 cs.py sql "SELECT ..."
All commands accept --org ORG_ID (default: most recently used org).
Session ids may be given as a prefix (first 8 chars).
"""
import argparse
import datetime
import glob
import json
import os
import re
import sqlite3
import sys
import threading
import time

ROOT = os.path.expanduser("~/.claude-science")
ORGS_DIR = os.path.join(ROOT, "orgs")
NOTICE_PREFIXES = ("[System]", "[Memory]", "[image:", "[document:", "[compute]",
                   "You are reviewing work an agent did in frame ")
_WH_FLAGS = ("_task_boundary", "_rolling_summary", "_harness_prompt", "_from_agent", "_from_aside")
_LOT_FLAGS = ("_compact_boundary", "_plan_discarded", "_customize_audit", "_working_dir_refused",
              "_kept_beside", "_share_told")
_VIEW_CROP = re.compile(r"^_view_\d{3,}_.+\.png$")


def _cw(t):
    """'[System] Attached file X could not be auto-attached' is shown to the user, not hidden."""
    return t.startswith("[System] Attached file ") and "could not be auto-attached" in t


def _sys_text(t):
    return (t.startswith("[System]") and not _cw(t)) or t.startswith(NOTICE_PREFIXES[1:])


def is_system_message(m):
    """Claude Science's Wh(): harness/system traffic rather than something the person typed."""
    if any(m.get(k) for k in _WH_FLAGS):
        return True
    c = m.get("content")
    if not c:
        return False
    if isinstance(c, str):
        return (c.startswith("[System]") and not _cw(c)) or c.startswith("[compute]") or \
            c.startswith("You are reviewing work an agent did in frame ")
    if not isinstance(c, list):
        return False
    if all(isinstance(b, dict) and b.get("type") == "tool_result" for b in c):
        return True
    texts = [b for b in c if isinstance(b, dict) and b.get("type") == "text"]
    return bool(texts) and all(_sys_text(b.get("text") or "") for b in texts)


def is_real_prompt(m):
    """Claude Science's XLe(): a user turn that starts a new prompt (draft numbering restarts here)."""
    return m.get("role") == "user" and (not is_system_message(m) or any(m.get(k) for k in _LOT_FLAGS))


def _cell_list(v):
    out = []
    for h in v if isinstance(v, list) else []:
        if not isinstance(h, dict):
            continue
        fn = h.get("filename")
        if not isinstance(fn, str) or not fn:
            continue
        sha = h.get("sha256") if isinstance(h.get("sha256"), str) and re.fullmatch(r"[0-9a-f]{64}", h.get("sha256") or "") else None
        w, hh = h.get("width"), h.get("height")
        ok = isinstance(w, (int, float)) and isinstance(hh, (int, float)) and w > 0 and hh > 0
        x = {"sha256": sha, "path": h.get("path") if isinstance(h.get("path"), str) and h.get("path") else None,
             "filename": fn, "content_type": h.get("content_type") or "image/png"}
        if ok:
            x["width"], x["height"] = int(w), int(hh)
        if _VIEW_CROP.match(fn):
            x["crop"] = True
        out.append(x)
    return out


def cell_images_of(m):
    ci = m.get("_cell_images")
    if not isinstance(ci, dict):
        return None
    out = {k: _cell_list(v) for k, v in ci.items()}
    return {k: v for k, v in out.items() if v} or None


_CR_CACHE = {}


def cell_renders(org, fid):
    """Draft numbering of step figures, as Claude Science's tin(): within one prompt, the same
    figure filename saved by several steps becomes 'draft k of M'. Returns {tool_use_id: [render|None]}."""
    c = conn(org)
    key = (org, fid)
    sig = c.execute("select count(*), max(idx) from frame_messages where frame_id=?", (fid,)).fetchone()
    sig = (sig[0], sig[1])
    hit = _CR_CACHE.get(key)
    if hit and hit[0] == sig:
        return hit[1]
    result, pending = {}, {}

    def flush():
        nonlocal pending
        for lst in pending.values():
            if lst and len(lst) >= 2:
                for i, (tu, j) in enumerate(lst):
                    result.setdefault(tu, {})[j] = {"n": i + 1, "of": len(lst)}
        pending = {}

    rows = c.execute("""select substr(msg_json,1,40) as head,
                               case when instr(msg_json,'"_cell_images"')>0 then 1 else 0 end as hasci,
                               case when substr(msg_json,1,40) like '%"user"%' or instr(msg_json,'"_cell_images"')>0
                                    then msg_json end as body
                        from frame_messages where frame_id=? order by idx""", (fid,))
    for head, hasci, body in rows:
        if body is None:
            continue
        try:
            m = json.loads(body)
        except Exception:
            continue
        real = is_real_prompt(m)
        ci = cell_images_of(m) if hasci else None
        if ci:
            for tu, lst in ci.items():
                seen = set()
                for j, p in enumerate(lst):
                    if p.get("crop"):
                        continue
                    fn = p["filename"]
                    if fn in seen:
                        pending[fn] = None
                    elif fn not in pending:
                        pending[fn] = [(tu, j)]
                    elif pending[fn] is not None:
                        pending[fn].append((tu, j))
                    seen.add(fn)
        if real:
            flush()
    flush()
    out = {tu: d for tu, d in result.items()}
    _CR_CACHE[key] = (sig, out)
    if len(_CR_CACHE) > 64:
        _CR_CACHE.pop(next(iter(_CR_CACHE)))
    return out


def cell_image_file(org, fid, sha, ext):
    """Where Claude Science keeps a step figure: orgs/<org>/tool-results/<frame>/images/<sha>.<ext>."""
    if not re.fullmatch(r"[0-9a-f]{64}", sha or "") or not re.fullmatch(r"[a-z0-9]{1,8}", ext or ""):
        return None
    orgs = [org] + [o for o in list_orgs_ids() if o != org]
    for o in orgs:
        base = os.path.join(ORGS_DIR, o, "tool-results")
        for f in ([fid] if fid else []):
            for e in (ext, "png", "jpg", "jpeg", "webp", "gif", "svg"):
                pth = os.path.join(base, f, "images", f"{sha}.{e}")
                if os.path.isfile(pth):
                    return pth
    for o in orgs:
        hits = glob.glob(os.path.join(ORGS_DIR, o, "tool-results", "*", "images", f"{sha}.*"))
        if hits:
            return hits[0]
    return None
_local = threading.local()


# ---------------------------------------------------------------- connection
def list_orgs_ids():
    try:
        return [d for d in sorted(os.listdir(ORGS_DIR)) if os.path.isfile(os.path.join(ORGS_DIR, d, "operon-cli.db"))]
    except OSError:
        return []


def list_orgs():
    out = []
    if not os.path.isdir(ORGS_DIR):
        return out
    for d in sorted(os.listdir(ORGS_DIR)):
        db = os.path.join(ORGS_DIR, d, "operon-cli.db")
        if os.path.isfile(db):
            out.append({"id": d, "mtime": os.path.getmtime(db), "size": os.path.getsize(db)})
    out.sort(key=lambda o: -o["mtime"])
    for o in out:
        try:
            o["projects"] = [r["name"] for r in conn(o["id"]).execute(
                "select name from projects where archived_at is null order by updated_at desc")]
        except Exception:
            o["projects"] = []
    return out


def default_org():
    o = list_orgs()
    return o[0]["id"] if o else None


def conn(org):
    if not org or "/" in org or org.startswith("."):
        raise ValueError("bad org id")
    cache = getattr(_local, "conns", None)
    if cache is None:
        cache = _local.conns = {}
    if org not in cache:
        db = os.path.join(ORGS_DIR, org, "operon-cli.db")
        if not os.path.isfile(db):
            raise ValueError("unknown org")
        c = sqlite3.connect(f"file:{db}?mode=ro", uri=True, check_same_thread=False, timeout=10)
        c.row_factory = sqlite3.Row
        c.execute("pragma query_only=1")
        cache[org] = c
    return cache[org]


def resolve_frame(org, fid):
    c = conn(org)
    if len(fid) >= 36:
        return fid
    rows = c.execute("select id from frames where id like ? limit 2", (fid + "%",)).fetchall()
    if len(rows) != 1:
        raise ValueError(f"session id prefix '{fid}' matches {len(rows)} sessions")
    return rows[0]["id"]


def fmt_ts(ms):
    if not ms:
        return ""
    return datetime.datetime.fromtimestamp(ms / 1000).strftime("%Y-%m-%d %H:%M")


# ------------------------------------------------------------------ queries
def list_projects(org):
    return [dict(r) for r in conn(org).execute(
        "select id, name, description, created_at, updated_at from projects "
        "where archived_at is null order by updated_at desc")]


# Old built-in example sessions that Claude Science leaves out of its counts (hard-coded in its client).
LEGACY_EXAMPLES = {"935dd5bf-cc45-5a32-bcf3-8aa0156ed03c", "7a8adabd-5c48-55e8-bb5b-dd26affa5750",
                   "04d56d33-9344-59ee-bf7f-616725311870", "c626edd8-3e81-5e7c-897e-247426295509",
                   "d3da0234-5a7c-4d1e-a4a8-8967a35666b9", "7ef85912-9080-4ff0-95e8-03e421f8b11a",
                   "a4679995-e067-4a37-a593-8a50acd1d1db", "bd4feaae-21e4-4706-be45-49283555867f"}
TERMINAL = ("completed", "success", "failed", "cancelled")
NEEDS = ("awaiting_user_response", "awaiting_plan_approval")


def parked_ids(c):
    """Running sessions Claude Science shows as "Needs you": a request waits for your approval (the frame's
    output holds pending_input_requests), on the session itself or on one of its subagents."""
    pend = ("coalesce((select json_array_length(case when json_valid(b.body) then b.body end, '$.pending_input_requests') "
            "from frame_blobs b where b.frame_id = {t}.id and b.kind = 'output'), 0) > 0 "
            "or coalesce(json_array_length(case when json_valid({t}.output_data) then {t}.output_data end, "
            "'$.pending_input_requests'), 0) > 0")
    q = ("select f.id from frames f where f.parent_frame_id is null and f.status = 'processing' and ("
         + pend.format(t="f") +
         " or exists (select 1 from frames ch where ch.root_frame_id = f.id and ch.parent_frame_id is not null "
         "and coalesce(ch.is_hidden, 0) = 0 and (ch.status in ('awaiting_user_response', 'awaiting_plan_approval') "
         "or (ch.status = 'processing' and (" + pend.format(t="ch") + ")))))")
    try:
        return {r[0] for r in c.execute(q)}
    except Exception:
        return set()

# ---- This app's own session edits (Pin, Rename…, Move…, Delete). Claude Science's database is never written:
# the edits are kept in the app's folder and laid over what it reads.
_OV_PATH = os.path.join(os.environ.get("CSV_HOME") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "workspace"),
                        ".session_overlay.json")
_OV = {"mt": None, "d": {}}
_OV_KEYS = ("name", "task_summary", "project_id", "starred_at", "deleted")


def _ov_load():
    try:
        mt = os.stat(_OV_PATH).st_mtime_ns
    except OSError:
        _OV.update(mt=None, d={})
        return _OV["d"]
    if _OV["mt"] != mt:
        try:
            with open(_OV_PATH) as f:
                _OV["d"] = json.load(f) or {}
        except Exception:
            _OV["d"] = {}
        _OV["mt"] = mt
    return _OV["d"]


# ---- Requests a session was waiting on that you answered in this app (Allow, Deny, Keep going…), and sessions you
# carried on with here. Kept in the app's folder and laid over Claude Science's status; its database is never written.
_RQ_PATH = os.path.join(os.path.dirname(_OV_PATH), ".requests.json")


def requests_overlay():
    try:
        with open(_RQ_PATH) as f:
            return json.load(f) or {}
    except Exception:
        return {}


def record_request(root, rid=None, decision=None):
    """Note that you answered request `rid` of session `root` here (or just carried on with the session)."""
    d = requests_overlay()
    now = int(time.time() * 1000)
    e = d.setdefault(root, {})
    e["taken_over_at"] = now
    if rid:
        e.setdefault("requests", {})[rid] = {"decision": decision, "at": now}
    tmp = _RQ_PATH + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, indent=1)
    os.replace(tmp, _RQ_PATH)


def _decided(root):
    return set(((requests_overlay().get(root) or {}).get("requests") or {}).keys())


def taken_over(root, updated_at):
    """You answered or carried on with this session here after Claude Science last changed it."""
    t = (requests_overlay().get(root) or {}).get("taken_over_at") or 0
    return bool(t) and t >= (updated_at or 0)


_CSR = {"t": 0.0, "v": False}


def cs_running():
    """Whether the Claude Science app itself is running on this Mac (its lock file names a live claude-science process)."""
    now = time.time()
    if now - _CSR["t"] < 5:
        return _CSR["v"]
    v = False
    try:
        pid = int(json.load(open(os.path.join(ROOT, "operon.lock"))).get("pid") or 0)
        if pid > 0:
            if _WIN:      # os.kill(pid, 0) would send Ctrl+C on Windows
                import subprocess
                out = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/FO", "CSV", "/NH"], capture_output=True, text=True, timeout=5).stdout
            else:
                os.kill(pid, 0)
                import subprocess
                out = subprocess.run(["ps", "-o", "comm=", "-p", str(pid)], capture_output=True, text=True, timeout=5).stdout
            v = "claude-science" in out.lower()
    except Exception:
        v = False
    _CSR.update(t=now, v=v)
    return v


def effective_status(root, status, updated_at, parked=False):
    """What this app shows: Claude Science's status, except that a session you carried on with here, or one left
    "processing" while Claude Science isn't running, has stopped; one still waiting on a request stays "Needs you"."""
    if not status or status in TERMINAL:
        return status or "completed"
    if taken_over(root, updated_at):
        return "stopped"
    if status == "processing":
        if parked:
            return "awaiting_user_response"
        if not cs_running():
            return "stopped"
    return status


def parked_now(org):
    """Sessions still waiting on you: a request you haven't answered here, or a subagent waiting for your reply."""
    c = conn(org)
    out = set()
    for fid in parked_ids(c):
        if pending_requests(org, fid):
            out.add(fid)
            continue
        try:
            if c.execute("select 1 from frames where root_frame_id=? and parent_frame_id is not null and coalesce(is_hidden,0)=0 "
                         "and status in ('awaiting_user_response','awaiting_plan_approval') limit 1", (fid,)).fetchone():
                out.add(fid)
        except Exception:
            pass
    return out


# ---- This app's own file edits (Pin, Hide, Rename…, Delete in the viewer's ⋮ menu). Same rule: kept here, laid over.
_AOV_PATH = os.path.join(os.path.dirname(_OV_PATH), ".artifact_overlay.json")
_AOV = {"mt": None, "d": {}}
_AOV_KEYS = ("pinned", "hidden", "deleted", "name")


def art_overlay(org=None):
    try:
        mt = os.stat(_AOV_PATH).st_mtime_ns
    except OSError:
        _AOV.update(mt=None, d={})
        return _AOV["d"] if org is None else {}
    if _AOV["mt"] != mt:
        try:
            with open(_AOV_PATH) as f:
                _AOV["d"] = json.load(f) or {}
        except Exception:
            _AOV["d"] = {}
        _AOV["mt"] = mt
    return _AOV["d"] if org is None else (_AOV["d"].get(org) or {})


def set_art_overlay(org, aid, changes):
    d = json.loads(json.dumps(art_overlay()))
    o = d.setdefault(org, {}).setdefault(aid, {})
    for k, v in changes.items():
        if k in _AOV_KEYS:
            if v in (None, False, ""):
                o.pop(k, None)
            else:
                o[k] = v
    if not o:
        d[org].pop(aid, None)
    os.makedirs(os.path.dirname(_AOV_PATH), exist_ok=True)
    tmp = _AOV_PATH + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(tmp, _AOV_PATH)
    _AOV.update(mt=None)
    return o


def art_context(org, vid):
    """Where a file first shows up in its session's conversation: (root, frame, idx)."""
    for o in _orgs_first(org):
        try:
            c = conn(o)
            r = c.execute("select a.id, a.root_frame_id from artifact_versions v join artifacts a on a.id=v.artifact_id "
                          "where v.id=?", (vid,)).fetchone()
            if not r:
                continue
            aid, root = r[0], r[1]
            if not root:
                return None
            vids = [x[0] for x in c.execute("select id from artifact_versions where artifact_id=?", (aid,))]
            frames = [root] + [x[0] for x in c.execute(
                "with recursive t(id) as (select ? union all select f.id from frames f join t on f.parent_frame_id=t.id) "
                "select id from t where id<>?", (root, root))]
            for needle in [vid] + [v for v in vids if v != vid] + [aid]:
                for fid in frames:
                    m = c.execute("select idx from frame_messages where frame_id=? and instr(msg_json, ?)>0 order by idx limit 1",
                                  (fid, needle)).fetchone()
                    if m:
                        return {"org": o, "root": root, "frame": fid, "idx": m[0]}
            return {"org": o, "root": root, "frame": root, "idx": None}
        except Exception:
            continue
    return None


def overlay(org):
    return _ov_load().get(org) or {}


def set_overlay(org, fid, changes):
    d = json.loads(json.dumps(_ov_load()))
    o = d.setdefault(org, {}).setdefault(fid, {})
    for k, v in changes.items():
        if k in _OV_KEYS:
            o[k] = v
    if not o.get("deleted"):
        o.pop("deleted", None)
    os.makedirs(os.path.dirname(_OV_PATH), exist_ok=True)
    tmp = _OV_PATH + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(tmp, _OV_PATH)
    _OV.update(mt=None)
    return o


def apply_overlay(org, rows, key="id", keep_deleted=False):
    """Lay this app's edits over session rows; sessions deleted in this app drop out (or, with keep_deleted,
    stay marked as deleted and hidden)."""
    ov = overlay(org)
    if not ov:
        return rows
    out = []
    for r in rows:
        o = ov.get(r.get(key))
        if not o:
            out.append(r)
            continue
        if o.get("deleted") and not keep_deleted:
            continue
        r = dict(r)
        if o.get("deleted"):
            r["deleted"] = True
            r["is_hidden"] = 1
        for k in ("name", "task_summary", "project_id", "starred_at"):
            if k in o:
                r[k] = o[k]
        out.append(r)
    return out


def _iso(ms):
    if not ms:
        return ""
    return datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.") + "%03dZ" % (ms % 1000)


def home(org):
    """Everything the Claude Science dashboard shows, computed the way its client does."""
    c = conn(org)
    rows = [dict(r) for r in c.execute(
        "select f.id, f.name, f.task_summary, f.status, f.status_description, f.project_id, f.created_at, "
        "f.updated_at, f.completed_at, f.starred_at, f.model from frames f where f.parent_frame_id is null "
        "and coalesce(f.is_hidden,0)=0 and coalesce(f.conversation_type,'')!='uploads'")]
    rows = apply_overlay(org, [r for r in rows if r["id"] not in LEGACY_EXAMPLES])
    parked = parked_now(org)
    seen = {r[0]: r[1] for r in c.execute("select root_frame_id, seen_token from session_seen_marks")}
    projs = {r["id"]: dict(r) for r in c.execute(
        "select id, name, description, updated_at, archived_at from projects")}
    now = int(datetime.datetime.now().timestamp() * 1000)
    out_p = {}
    for pid, p in projs.items():
        if p.get("archived_at"):
            continue
        out_p[pid] = {"id": pid, "name": p["name"], "description": p["description"], "sessions": 0,
                      "waiting": 0, "running": 0, "last_active": p["updated_at"] or 0,
                      "example": pid == "proj_example", "_sess": 0, "_user": 0}
    # Claude Science's "last active": your latest message in the project; without one, the newest session
    asked = {r[0]: r[1] or 0 for r in c.execute("select frame_id, max(created_at) from queued_user_messages group by frame_id")}
    try:
        for fid, t in c.execute("select id, last_user_message_at from frames where parent_frame_id is null and last_user_message_at is not null"):
            asked[fid] = max(asked.get(fid, 0), t or 0)
    except Exception:
        pass
    now_zone, recent = [], []
    for r in rows:
        pr = out_p.get(r["project_id"])
        if pr is not None:
            pr["sessions"] += 1
            pr["_sess"] = max(pr["_sess"], r["updated_at"] or 0)
            pr["_user"] = max(pr["_user"], asked.get(r["id"], 0))
        st = effective_status(r["id"], r["status"] or "completed", r["updated_at"], r["id"] in parked)
        pname = (projs.get(r["project_id"]) or {}).get("name") or "Untitled project"
        item = {"id": r["id"], "name": r["name"] or "Untitled", "project_id": r["project_id"], "project_name": pname,
                "status": st, "status_line": r["status_description"] or r["task_summary"] or "",
                "updated_at": r["updated_at"], "completed_at": r["completed_at"]}
        if st in NEEDS:
            if pr is not None:
                pr["waiting"] += 1
            item["kind"] = "needs_input"; item["plan"] = st == "awaiting_plan_approval"
            item["approval"] = r["status"] == "processing"
            now_zone.append(item)
        elif st == "processing":
            if pr is not None:
                pr["running"] += 1
            item["kind"] = "running"; now_zone.append(item)
        elif st == "stopped":
            item["finished_at"] = r["updated_at"]
            recent.append(item)
        elif st in TERMINAL:
            tok = _iso(r["completed_at"] or r["updated_at"])
            if st != "cancelled" and r["completed_at"] and now - r["completed_at"] <= 7 * 864e5 and (seen.get(r["id"]) or "") < tok:
                item["kind"] = "unseen_completed"; now_zone.append(item)
            else:
                item["finished_at"] = r["completed_at"] or r["updated_at"]
                recent.append(item)
    order = {"needs_input": 0, "running": 1, "unseen_completed": 2}
    now_zone.sort(key=lambda x: (order[x["kind"]], -(x["updated_at"] or 0)))
    recent.sort(key=lambda x: -(x["finished_at"] or 0))
    for pr in out_p.values():
        pr["last_active"] = pr.pop("_user") or pr.pop("_sess", 0) or pr["last_active"]
        pr.pop("_sess", None)
    projects = sorted(out_p.values(), key=lambda x: -x["last_active"])
    return {"projects": projects, "now": now_zone, "recent": recent[:10],
            "waiting": sum(1 for x in now_zone if x["kind"] == "needs_input"),
            "running": sum(1 for x in now_zone if x["kind"] == "running")}


def cs_port():
    """The port Claude Science's own window is served on (its lock file says; 8765 by default)."""
    try:
        return int(json.load(open(os.path.join(ROOT, "operon.lock"))).get("port") or 8765)
    except Exception:
        return 8765


def pending_requests(org, root, answered=False):
    """Requests a session was left waiting on (a command to allow, a usage checkpoint, a question…), minus the ones
    you already answered in this app unless `answered`. Read only."""
    c = conn(org)
    out = []
    try:
        ids = [root] + [r[0] for r in c.execute(
            "select id from frames where root_frame_id=? and parent_frame_id is not null and status='processing' "
            "and coalesce(is_hidden,0)=0", (root,))]
        for fid in ids:
            r = c.execute("select body from frame_blobs where frame_id=? and kind='output'", (fid,)).fetchone()
            body = r[0] if r else None
            if not body:
                r = c.execute("select output_data from frames where id=?", (fid,)).fetchone()
                body = r[0] if r else None
            try:
                d = json.loads(body) if body else {}
            except Exception:
                d = {}
            for q in (d.get("pending_input_requests") or []) if isinstance(d, dict) else []:
                if not isinstance(q, dict):
                    continue
                if not answered and q.get("requestId") in _decided(root):
                    continue
                item = {k: q.get(k) for k in ("kind", "tool", "environment", "auto_mode_reason", "createdAt", "frameId", "requestId",
                                              "claim", "resets_at", "boundary", "summary", "provider", "label", "description",
                                              "message", "host", "path", "url", "skill_name", "model_label",
                                              "auto_mode_check_failed", "working_dir", "working_dir_unresolved", "venv_pip", "shared_env")}
                item["code"] = str(q.get("code") or q.get("command") or "")[:20000]
                qs = q.get("questions")
                if isinstance(qs, list) and qs and isinstance(qs[0], dict):
                    q0 = qs[0]
                    item["question"] = {"header": q0.get("header"), "question": q0.get("question") or q0.get("text"),
                                        "options": [o if isinstance(o, str) else (o.get("label") or o.get("value") or "")
                                                    for o in (q0.get("options") or []) if o][:12],
                                        "multi": bool(q0.get("multiSelect") or q0.get("multi_select"))}
                item["subagent"] = fid != root
                out.append(item)
    except Exception:
        pass
    return out


def _mark_parked(org, rows):
    """List rows with the status this app shows (see effective_status): a session waiting for your approval is
    "Needs you", as Claude Science lists it; one you carried on with here, or left running when Claude Science quit, has stopped."""
    live = [r for r in rows if r.get("status") and r.get("status") not in TERMINAL and not str(r.get("id", "")).startswith("L-")]
    if not live:
        return rows
    parked = parked_now(org) if any(r.get("status") == "processing" for r in live) else set()
    for r in live:
        st = effective_status(r["id"], r["status"], r.get("updated_at"), r["id"] in parked)
        if st == "awaiting_user_response" and r["status"] == "processing":
            r["approval"] = True
        r["status"] = st
    return rows


def list_sessions(org, project=None, q=None, limit=100, offset=0, hidden=False):
    sql = ("select f.id, f.name, f.task_summary, f.project_id, p.name as project_name, f.status, "
           "f.model, f.total_cost, f.created_at, f.updated_at, f.completed_at, f.starred_at, f.is_hidden, "
           "f.status_description "
           "from frames f left join projects p on p.id = f.project_id "
           "where f.parent_frame_id is null")
    if not hidden:
        sql += " and coalesce(f.is_hidden,0)=0 and coalesce(f.conversation_type,'')!='uploads'"
    args = []
    if project:
        sql += " and (f.project_id = ? or p.name = ?)"
        args += [project, project]
    if q:
        sql += " and (f.name like ? or f.task_summary like ? or f.id like ?)"
        args += [f"%{q}%", f"%{q}%", f"{q}%"]
    base = sql
    sql += " order by f.updated_at desc limit ? offset ?"
    args += [limit, offset]
    rows = [dict(r) for r in conn(org).execute(sql, args)]
    ov = overlay(org)
    if not ov:
        return _mark_parked(org, rows)
    ql = (q or "").lower()
    have = {r["id"] for r in rows}
    extra = [i for i, o in ov.items() if i not in have and (hidden or not o.get("deleted")) and (
        (project and o.get("project_id")) or (ql and ql in ((o.get("name") or "") + " " + (o.get("task_summary") or "")).lower()))]
    if extra:
        head = base.split(" where ")[0] + " where f.parent_frame_id is null"
        if not hidden:
            head += " and coalesce(f.is_hidden,0)=0 and coalesce(f.conversation_type,'')!='uploads'"
        rows += [dict(r) for r in conn(org).execute(
            head + " and f.id in (%s)" % ",".join("?" * len(extra)), extra)]
    rows = _mark_parked(org, apply_overlay(org, rows, keep_deleted=hidden))
    pn = {p["id"]: p["name"] for p in list_projects(org)}
    for r in rows:
        if (ov.get(r["id"]) or {}).get("project_id"):
            r["project_name"] = pn.get(r["project_id"])
    if project:
        rows = [r for r in rows if r["project_id"] == project or r.get("project_name") == project]
    if ql:
        rows = [r for r in rows if ql in ((r["name"] or "") + " " + (r["task_summary"] or "")).lower() or r["id"].startswith(q)]
    rows.sort(key=lambda r: -(r["updated_at"] or 0))
    return rows


def session_meta(org, fid):
    fid = resolve_frame(org, fid)
    c = conn(org)
    r = c.execute(
        "select f.id, f.name, f.task_summary, f.agent_name, f.delegate_name, f.project_id, "
        "p.name as project_name, f.status, f.model, f.effort, f.total_cost, f.input_tokens, "
        "f.output_tokens, f.created_at, f.updated_at, f.parent_frame_id, f.root_frame_id "
        "from frames f left join projects p on p.id=f.project_id where f.id=?", (fid,)).fetchone()
    if not r:
        raise ValueError("session not found")
    meta = dict(r)
    root = meta["root_frame_id"] or meta["id"]
    o = overlay(org).get(root) or {}
    if o:
        for k in ("name", "task_summary", "starred_at") if root == meta["id"] else ():
            if k in o:
                meta[k] = o[k]
        if o.get("project_id"):
            meta["project_id"] = o["project_id"]
            meta["project_name"] = next((p["name"] for p in list_projects(org) if p["id"] == o["project_id"]), meta["project_name"])
        meta["deleted"] = bool(o.get("deleted"))
    if "starred_at" not in meta:
        meta["starred_at"] = (c.execute("select starred_at from frames where id=?", (root,)).fetchone() or [None])[0]
        if "starred_at" in o:
            meta["starred_at"] = o["starred_at"]
    cs_status = meta.get("status")
    if cs_status == "processing":
        meta["pending"] = pending_requests(org, root)
    meta["cs_status"] = cs_status
    meta["status"] = effective_status(root, cs_status, meta.get("updated_at"), bool(meta.get("pending")))
    if meta["status"] == "stopped":
        meta["pending"] = []
    meta["message_count"] = c.execute(
        "select count(*) from frame_messages where frame_id=?", (fid,)).fetchone()[0]
    meta["children"] = [dict(x) for x in c.execute(
        "select f.id, f.agent_name, f.delegate_name, f.name, f.status, f.created_at, f.completed_at, f.parent_frame_id, f.is_hidden, "
        "(select count(*) from frame_messages m where m.frame_id=f.id) as message_count "
        "from frames f where f.root_frame_id=? and f.id<>? order by f.created_at", (root, root))]
    meta["artifacts"] = session_artifacts(org, root)
    # Claude Science shows the model/effort the last message was sent with (queued_user_messages.control)
    meta["last_control"] = None
    try:
        q = c.execute("select payload from queued_user_messages where frame_id=? order by seq desc limit 1", (root,)).fetchone()
        if q:
            ctl = (json.loads(q[0]) or {}).get("control") or {}
            meta["last_control"] = {"model": ctl.get("model"), "effort": ctl.get("effort")}
    except Exception:
        pass
    return meta


def session_artifacts(org, root):
    out, seen = [], set()
    for o in _orgs_first(org):
        try:
            rows = conn(o).execute(
                "select a.id, a.filename, a.is_user_upload, a.created_at, v.id as version_id, v.version_number, "
                "v.content_type, v.size_bytes, v.storage_path "
                "from artifacts a left join artifact_versions v on v.id=a.latest_version_id "
                "where a.root_frame_id=? and a.is_ephemeral=0 order by a.created_at", (root,)).fetchall()
        except Exception:
            continue
        for x in rows:
            if x["id"] in seen:
                continue
            seen.add(x["id"])
            d = dict(x)
            if o != org:
                d["from_org"] = o
            out.append(d)
    out.sort(key=lambda d: d["created_at"] or 0)
    return out


def latest_versions(org, vids):
    """For each file version id, the newest version of the same file (a tab left on an old version reopens on the
    newest, as Claude Science's tabs follow the file). Ids that aren't file versions map to themselves."""
    out = {}
    want = [v for v in vids if re.match(r"^[\w-]{8,64}$", str(v or ""))][:400]
    for o in _orgs_first(org):
        left = [v for v in want if v not in out]
        if not left:
            break
        try:
            c = conn(o)
            q = ("select v.id, coalesce(a.latest_version_id, (select v2.id from artifact_versions v2 where v2.artifact_id=a.id "
                 "order by v2.version_number desc limit 1)) from artifact_versions v join artifacts a on a.id=v.artifact_id "
                 "where v.id in (%s)" % ",".join("?" * len(left)))
            for vid, latest in c.execute(q, left):
                out[vid] = latest or vid
        except Exception:
            pass
    return {v: out.get(v, v) for v in want}


def _orgs_first(org):
    """The given org, then the user's other Claude Science accounts (sessions copied between
    accounts, e.g. by the Team-plan migration, often left their files in the old account)."""
    return [org] + [o["id"] for o in list_orgs() if o["id"] != org]


def _resolve_storage(org, storage_path):
    if not storage_path:
        return None
    if storage_path.startswith("~") or storage_path.startswith("/"):
        p = os.path.realpath(os.path.expanduser(storage_path))      # file referenced in place on this Mac
        return p if os.path.isfile(p) else None
    base = os.path.realpath(os.path.join(ORGS_DIR, org, "artifacts"))
    p = os.path.realpath(os.path.join(base, storage_path))
    if not p.startswith(base + os.sep):
        return None
    return p if os.path.isfile(p) else None


def remap_path(p):
    """A path inside one account's folder that is missing there: try the same place in the other accounts."""
    rp = os.path.realpath(os.path.expanduser(p))
    if os.path.exists(rp):
        return rp
    base = os.path.realpath(ORGS_DIR) + os.sep
    if rp.startswith(base):
        rest = rp[len(base):].split(os.sep, 1)
        if len(rest) == 2:
            for o in list_orgs():
                q = os.path.join(base, o["id"], rest[1])
                if os.path.exists(q):
                    return q
    return rp


def resolve_version(org, any_id, name=None, root=None):
    """Whatever a link points at → (org, version id) of a version that exists.
    Claude Science links by version id or artifact id; old versions get pruned and some
    'latest' version rows were never written, so fall back to the newest existing version of
    the same file, or the file with the same name in that session."""
    newest = "select id from artifact_versions where artifact_id=? order by version_number desc limit 1"
    for o in _orgs_first(org):
        try:
            c = conn(o)
            if c.execute("select 1 from artifact_versions where id=?", (any_id,)).fetchone():
                return o, any_id
            r = c.execute("select id from artifacts where id=? or latest_version_id=? limit 1", (any_id, any_id)).fetchone()
            if r:
                # like Claude Science: the file's current version, else its newest kept version
                v = c.execute("select v.id from artifacts a join artifact_versions v on v.id=a.latest_version_id where a.id=?", (r[0],)).fetchone() \
                    or c.execute("select id from artifact_versions where artifact_id=? and coalesce(is_intermediate,0)=0 order by version_number desc limit 1", (r[0],)).fetchone() \
                    or c.execute(newest, (r[0],)).fetchone()
                if v:
                    return o, v[0]
        except Exception:
            continue
    if name and root:
        name = name.strip().strip("`*").strip()
        for o in _orgs_first(org):
            try:
                c = conn(o)
                r = c.execute("select id from artifacts where filename=? and root_frame_id=? order by created_at desc limit 1", (name, root)).fetchone()
                if r:
                    v = c.execute(newest, (r[0],)).fetchone()
                    if v:
                        return o, v[0]
            except Exception:
                continue
    return None, None


def artifact_path(org, version_id, name=None, root=None):
    _o, _v = resolve_version(org, version_id, name, root)
    if _v:
        version_id = _v
    for o in _orgs_first(org):
        try:
            r = conn(o).execute(
                "select v.storage_path, v.content_type, a.filename from artifact_versions v "
                "join artifacts a on a.id=v.artifact_id where v.id=?", (version_id,)).fetchone()
        except Exception:
            continue
        if not r:
            continue
        p = _resolve_storage(o, r["storage_path"])
        if p:
            return {"path": p, "content_type": r["content_type"], "filename": r["filename"], "org": o}
    return None


# ----------------------------------------------------------------- messages
def _flatten(c):
    if c is None:
        return ""
    if isinstance(c, str):
        return c
    if isinstance(c, list):
        parts = []
        for b in c:
            if isinstance(b, dict):
                if b.get("type") == "text":
                    parts.append(b.get("text", ""))
                elif b.get("type") == "image":
                    parts.append("[图片]")
                else:
                    parts.append(json.dumps(b, ensure_ascii=False))
            else:
                parts.append(str(b))
        return "\n".join(parts)
    return json.dumps(c, ensure_ascii=False)


# ---- Claude Science's reading of a tool result (zi, n6e, dZ/mj, m2, t6e, E4, ofn/afn): what a step shows on
# its right, whether it failed, and what a wait for background work brought back.
_JS_WS = " \t\n\r\x0b\x0c\xa0                　﻿"
_UHE = re.compile(r"^[\s+|]*(?:Exception Group )?Traceback \(most recent call last\):")
_HHE = re.compile(r"^[\w.]*(?:Error|Exception|Interrupt|SystemExit|Group)\b(?::|$)", re.ASCII)
_U7 = re.compile(r"^Exception ignored (?:in|on|while)\b", re.ASCII)
_ANSI = re.compile(r"\x1b\[[0-9;]*m")
_NET_BLOCK = re.compile(r"blocked by the (?:allowlist|network denylist|sandbox network allowlist)|target port is not allowed|"
                        r"resolved to a private or reserved IP|resolves no DNS")
_GIT_RO = re.compile(r"the git folder \(\.git\) of every repository inside a folder the user granted is read-only")


def _jtrim(t):
    return t.strip(_JS_WS)


def _zi(c):
    if isinstance(c, str):
        return c
    if isinstance(c, list):
        return "\n".join(x if isinstance(x, str) else ((x.get("text") if isinstance(x, dict) else None) or "") for x in c)
    try:
        return json.dumps(c, indent=2, ensure_ascii=False)
    except Exception:
        return str(c)


def _jnum(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def _jround(x):
    import math
    return int(math.floor(x + 0.5))


def _fmt_num(v):
    try:
        f = float(v)
        return str(int(f)) if f.is_integer() else repr(f)
    except Exception:
        return str(v)


def _cf(n, word):
    return f"{n:,} {word}{'' if n == 1 else 's'}"


def err_text(e):
    """n6e(): the one line Claude Science shows for a failure (the exception line of a traceback, at most 64 chars)."""
    t = _jtrim(e or "")
    if t.startswith("{"):
        try:
            g = json.loads(t)
            ok = True
        except Exception:
            ok = False
        if ok:
            if not isinstance(g, dict):
                return None
            if isinstance(g.get("error"), str):
                t = g["error"]
            elif isinstance(g.get("message"), str):
                t = g["message"]
            elif isinstance(g.get("stderr"), str) and g["stderr"]:
                t = g["stderr"]
            elif isinstance(g.get("error_code"), str):
                t = g["error_code"]
            else:
                return None
    n = t.split("\n")
    r = [i for i, ln in enumerate(n) if _UHE.search(ln)]

    def ignored_before(g):
        for v in range(g - 1, -1, -1):
            y = _jtrim(n[v])
            if y:
                return bool(_U7.search(y))
        return False
    o = [g for g in r if not ignored_before(g)]
    i = next((k for k, ln in enumerate(n) if _U7.search(_jtrim(ln))), -1)
    lead = n[:i] if (not o and i > 0) else None
    c = any(_jtrim(g) for g in lead) if lead is not None else False
    u = o[-1] if o else (-1 if c else (r[-1] if r else -1))
    d = next((ln for ln in n if _jtrim(ln)), None)
    strip = lambda g: re.sub(r"^[\s+|]+", "", _ANSI.sub("", g))
    h = None
    if c and u == -1 and lead is not None:
        g = [strip(v) for v in lead]
        h = next((v for v in reversed(g) if _HHE.search(v)), None)
        if h is None:
            h = next((v for v in g if _jtrim(v)), None)
    elif u >= 0 or re.match(r"^\s*File \"", d or ""):
        gi = next((b for b, y in enumerate(n) if b > u and (_UHE.search(y) or _U7.search(_jtrim(y)))), -1)
        v = [strip(y) for y in n[u + 1:(len(n) if gi == -1 else gi)]]
        h = next((y for y in reversed(v) if _HHE.search(y)), None)
        if h is None:
            h = next((y for y in reversed(v) if _jtrim(y) and not re.fullmatch(r"-+", _jtrim(y))), None)
    else:
        h = d
    if not h:
        return None
    h = _ANSI.sub("", h)
    h = re.sub(r"^Error:\s*", "", h, flags=re.I)
    h = re.sub(r"^Exception:\s*", "", h, flags=re.I)
    h = re.sub(r"^\[?ERROR\b\]?:?\s*", "", h, flags=re.I | re.ASCII)
    h = _jtrim(h)
    return h[:63] + "…" if len(h) > 64 else h


def _run_of(text):
    """dZ(): a code cell's result {stdout, stderr, exit_code, artifacts, system_hint}, or None."""
    try:
        t = json.loads(text)
    except Exception:
        return None
    if not isinstance(t, dict) or "exit_code" not in t:
        return None
    xa = lambda v: v if isinstance(v, str) else ("" if v is None else json.dumps(v, ensure_ascii=False))
    ec = t.get("exit_code")
    if _jnum(ec) and ec == ec and ec not in (float("inf"), float("-inf")):
        code = ec
    else:
        code = 1
        if isinstance(ec, str) and _jtrim(ec):
            try:
                f = float(_jtrim(ec))
                if f == f and f not in (float("inf"), float("-inf")):
                    code = f
            except Exception:
                pass
    arts = t.get("artifacts")
    return {"stdout": xa(t.get("stdout")), "stderr": xa(t.get("stderr")), "exit_code": code,
            "artifacts": [a for a in arts if isinstance(a, dict)] if isinstance(arts, list) else None,
            "hint": t.get("system_hint") if isinstance(t.get("system_hint"), str) else None}


def _run_outcome(e):
    """mj(): [text, failed] for a code cell's result."""
    if e["exit_code"] != 0:
        h = e["hint"]
        if h and _NET_BLOCK.search(h):
            return ["Network access blocked", True]
        if h and _GIT_RO.search(h):
            return ["Git can't write here: .git is read-only in the sandbox", True]
        t = err_text(e["stderr"]) if e["stderr"] else None
        return [t if t is not None else f"exit {_fmt_num(e['exit_code'])}", True]
    if e["artifacts"]:
        return [_cf(len(e["artifacts"]), "artifact"), False]
    t = _jtrim(e["stdout"] or "")
    if not t:
        return [None, False]
    lines = t.split("\n")
    if len(lines) == 1 and len(lines[0]) <= 64:
        return [_jtrim(lines[0]), False]
    return [f"{_cf(len(lines), 'line')} of output", False]


def _is_err_obj(o):
    """m2(): {"error": "…"} with no stdout/stderr."""
    return isinstance(o, dict) and isinstance(o.get("error"), str) and len(o["error"]) > 0 and "stdout" not in o and "stderr" not in o


def _wall_of_output(e):
    if not isinstance(e, str):
        return None
    try:
        t = json.loads(e)
    except Exception:
        return None
    r = t.get("resources") if isinstance(t, dict) else None
    if not isinstance(r, str):
        return None
    m = re.search(r"wall (\d+(?:\.\d+)?)s", r)
    return _jround(float(m.group(1))) if m else None


def _delegation_of(t):
    if not isinstance(t, dict) or not isinstance(t.get("sender_frame_id"), str) or t.get("status") != "completed":
        return None
    b = t.get("_completion_bullets")
    return {"kind": "delegation", "sender": t["sender_frame_id"],
            "bullets": [x for x in b if isinstance(x, str)] if isinstance(b, list) else [],
            "wall": t.get("wall_s") if _jnum(t.get("wall_s")) else None}


def wait_completions(text):
    """ofn(): what one wait_for_notification result brought back, in Claude Science's order."""
    try:
        y = json.loads(text)
    except Exception:
        return []
    if not isinstance(y, dict):
        return []
    out, seen, unnamed = [], set(), 0
    for C in y.get("notifications") or []:
        if not isinstance(C, dict):
            return []
        nt = C.get("notification_type")
        P = C.get("payload") if isinstance(C.get("payload"), dict) else {}
        S = lambda k: P.get(k) if isinstance(P.get(k), str) else None
        if nt == "completion":
            if P.get("status") != "completed" or not isinstance(C.get("sender_frame_id"), str):
                continue
            b = P.get("_completion_bullets")
            out.append({"kind": "delegation", "sender": C["sender_frame_id"],
                        "bullets": [x for x in b if isinstance(x, str)] if isinstance(b, list) else [],
                        "wall": P.get("wall_s") if _jnum(P.get("wall_s")) else None})
        elif nt == "cell_result":
            got = 0
            if isinstance(P.get("collected"), list):
                for R in P["collected"]:
                    d = _delegation_of(R)
                    if d:
                        out.append(d)
                        got += 1
            st = S("status") or ""
            if S("exec_id") is not None:
                seen.add(P["exec_id"])
            else:
                unnamed += 1
            if got == 0 or st != "completed":
                out.append({"kind": "cell", "exec": S("exec_id"), "tool": S("tool_id"), "status": st,
                            "wall": _wall_of_output(P.get("output"))})
        elif nt == "child_message":
            snd = S("sender_frame_id") if S("sender_frame_id") is not None else C.get("sender_frame_id")
            if not isinstance(snd, str) or not isinstance(P.get("text"), str):
                continue
            nm = S("name") if S("name") is not None else (P.get("agent_name") if P.get("agent_name") is not None else "agent")
            out.append({"kind": "childMessage", "sender": snd, "childName": nm, "text": P["text"],
                        "msgKind": "question" if P.get("kind") == "question" else "info"})
        elif nt == "compute_done":
            if S("job_id") is None:
                continue
            E = P.get("output_files") if P.get("output_files") is not None else P.get("featured_files")
            files = [x for x in E if isinstance(x, str)] if isinstance(E, list) else []
            job = {"kind": "compute", "jobId": P["job_id"],
                   "intent": P["intent"] if isinstance(P.get("intent"), str) and _jtrim(P["intent"]) else None,
                   "status": S("status") or "", "exitCode": P.get("exit_code") if _jnum(P.get("exit_code")) else None,
                   "errorKind": S("error_kind"), "featuredFiles": files,
                   "featuredFileCount": P["featured_file_count"] if _jnum(P.get("featured_file_count")) else
                   (P["output_file_count"] if _jnum(P.get("output_file_count")) else len(files)),
                   "outputFileCount": P["output_file_count"] if _jnum(P.get("output_file_count")) else 0,
                   "leftOnRemoteCount": P["left_on_remote_count"] if _jnum(P.get("left_on_remote_count")) else 0,
                   "provider": S("provider"), "wallSeconds": P.get("job_wall_s") if _jnum(P.get("job_wall_s")) else None}
            if _jnum(P.get("changed_input_count")):
                job["changedInputCount"] = P["changed_input_count"]
            out.append(job)
    k = y.get("cells_completed")
    if isinstance(k, list) and k:
        n = len([e for e in k if isinstance(e, str) and e not in seen]) - unnamed
        if n > 0:
            out.append({"kind": "cells", "count": n})
    return out


def collected_completions(text):
    """afn(): subagents that finished while a tool ran (a result carrying "_collected")."""
    try:
        t = json.loads(text)
    except Exception:
        return []
    out = []
    for r in (t.get("_collected") or []) if isinstance(t, dict) else []:
        d = _delegation_of(r)
        if d:
            out.append(d)
    return out


def result_reading(c, is_error):
    """Everything the page needs to draw a result as Claude Science does, read from the whole content."""
    z = _zi(c)
    n = z.lstrip(_JS_WS)
    info = {}
    if isinstance(c, list):
        info["na"] = sum(1 for x in c if isinstance(x, dict))          # web_search: its result objects
        if any(isinstance(x, dict) and x.get("type") == "tool_reference" for x in c):
            info["trn"] = sum(1 for x in c if isinstance(x, dict) and isinstance(x.get("tool_name"), str))
    if isinstance(c, dict) and isinstance(c.get("tool_references"), list):
        info["trn"] = sum(1 for x in c["tool_references"] if isinstance(x, dict) and isinstance(x.get("tool_name"), str))
    if n[:1] in "[{":
        try:
            jj = json.loads(z)
            if isinstance(jj, list):
                info["ja"] = info["jaa"] = info["jas"] = len(jj)
            elif isinstance(jj, dict):
                if isinstance(jj.get("artifacts"), list):
                    info["jaa"] = len(jj["artifacts"])
                for k in ("artifacts", "saved", "results"):
                    if isinstance(jj.get(k), list):
                        info["jas"] = len(jj[k]); break
                if isinstance(jj.get("status"), str):
                    info["jst"] = 1
        except Exception:
            pass
    if "<skill-metadata " in z or len(z) >= 1024:
        info.pop("jst", None)
    if n.startswith("{"):
        try:
            j = json.loads(n)
        except Exception:
            j = None
        if isinstance(j, dict) and j.get("status") == "running":
            info["bg"] = True                                    # E4: started in the background
        if _is_err_obj(j):
            info["m2"] = True
        run = _run_of(n)
        if run is not None:
            t, failed = _run_outcome(run)
            info["mj"] = {"t": t, "e": failed}
        if n.startswith('{"error"'):                              # t6e: [code tools, other tools]
            if j is None:
                info["ej"] = [True, True]
            else:
                info["ej"] = [_is_err_obj(j), isinstance(j, dict) and bool(j.get("error")) and "stdout" not in j and "stderr" not in j]
    if is_error or info.get("m2") or info.get("ej") or (info.get("mj") or {}).get("e"):
        info["et"] = err_text(z)
    if isinstance(c, str):
        if '"notifications"' in c or '"cells_completed"' in c:
            w = wait_completions(c)
            info["wait"] = w
        if '"_collected":[' in c:
            info["collected"] = collected_completions(c)
    return info


def peer_note(m):
    """Yx()/PU(): a message a subagent (or the side chat) sent into this conversation."""
    n = m.get("_from_agent")
    who = None
    if isinstance(n, dict) and isinstance(n.get("sender_frame_id"), str) and isinstance(n.get("sender_name"), str) and n.get("kind") in ("info", "question"):
        who = {"sender": n["sender_frame_id"], "name": n["sender_name"], "kind": n["kind"], "aside": n.get("fromAside") is True}
    elif m.get("_from_aside") is True:
        who = {"sender": "", "name": "side-chat", "kind": "info", "aside": True}
    if not who:
        return None
    c = m.get("content")
    t = c if isinstance(c, str) else "".join((b.get("text") or "") if isinstance(b, dict) and b.get("type") == "text" else "" for b in c) if isinstance(c, list) else ""
    who["text"] = re.sub(r"^\[From [^\]]{1,80}\]\s?", "", t)
    if who["aside"]:
        who["sender"], who["name"] = "", "Side chat"
    return who


def _cut(s, n):
    if n and len(s) > n:
        return s[:n], True
    return s, False


def _img_src(b):
    src = b.get("source") or {}
    return src


def _lp(t, n=200):
    t = str(t)
    return t if len(t) <= n else t[:n - 1] + "…"


def _customize_label(a):
    t, d = str(a.get("target") or ""), str(a.get("detail") or "")
    return {"agent_create": f"Created specialist {t}", "agent_update": f"Updated specialist {t}",
            "agent_delete": f"Deleted specialist {t}", "agent_switch": f"Switched to specialist {t}",
            "skill_publish": f"Published skill {t}", "skill_edit": f"Edited {t}/{d}",
            "skill_delete": f"Deleted skill {t}",
            "agent_attach_skill": f"Attached skill {d} to specialist {t}",
            "agent_detach_skill": f"Detached skill {d} from specialist {t}",
            "agent_attach_connector": f"Attached connector {d} to specialist {t}",
            "agent_detach_connector": f"Detached connector {d} from specialist {t}"}.get(
        a.get("method"), f"{a.get('method')} {t}")


def system_notice(m):
    """Claude Science's system_notice items (one line in the conversation, between turns), or None."""
    if m.get("_compact_boundary"):
        cut = m.get("_compact_kind") == "cut"
        return {"label": "Earlier messages set aside" if cut else "Conversation history summarized",
                "detail": ("Part of this conversation was left out to fit the model's context window. The full transcript is archived."
                           if cut else "Earlier messages were condensed into a summary for the agent. The full transcript is archived.")}
    if m.get("role") != "user" or m.get("_task_boundary") or m.get("_rolling_summary"):
        return None
    if m.get("_plan_discarded"):
        n = {"label": "Plan discarded"}
        if isinstance(m.get("_plan_discarded_artifact_id"), str):
            n["artifactId"] = m["_plan_discarded_artifact_id"]
        return n
    a = m.get("_customize_audit")
    if a:
        n = {"glyph": "✎", "label": _customize_label(a) if isinstance(a, dict) and isinstance(a.get("target"), str)
             else "Skill or specialist changed"}
        d = isinstance(a, dict) and a.get("diff")
        if isinstance(d, dict) and isinstance(d.get("before"), str) and isinstance(d.get("after"), str):
            n["diff"] = {"before": d["before"][:200000], "after": d["after"][:200000], "truncated": bool(d.get("truncated"))}
        return n
    w = m.get("_working_dir_refused")
    if w:
        n = {"glyph": "⊘", "label": "Cell not run: its working folder could not be resolved"}
        if isinstance(w, dict) and isinstance(w.get("path"), str):
            n["agentText"] = {"label": "the folder the agent asked for:", "text": _lp(w["path"])}
        return n
    k = m.get("_kept_beside") or m.get("_share_told")
    if k and isinstance(k, dict):
        more = k.get("more")
        sfx = f" (and {more} more {'file' if more == 1 else 'files'} like it)" if isinstance(more, int) and more > 0 else ""
        pl = lambda v, w: f"{int(v or 0)} {w}{'' if v == 1 else 's'}"
        pu = k.get("pulled") if isinstance(k.get("pulled"), dict) else None
        if pu and pu.get("half"):
            lab, al = "A pull of Claude's into a folder you shared may have stopped halfway: run git status there to see which files changed", "in:"
        elif pu:
            cnt = {w: int((pu.get(w) or {}).get("count") or 0) for w in ("added", "changed", "deleted")}
            lab = (f"Claude pulled {pl(pu.get('commits'), 'commit')} into a folder you shared: {pl(cnt['added'], 'file')} added, "
                   f"{cnt['changed']} changed, {cnt['deleted']} deleted"
                   + (f"; {pl(pu.get('differs'), 'file')} changed both on GitHub and by Claude" if pu.get("differs") else ""))
            al = "in:"
        elif k.get("skill") is True or k.get("skillReplaced") is True:
            lab = (f"A SKILL file was {'saved' if k.get('skill') is True else 'replaced'} without asking: "
                   "that is allowed in its repo for this project (Settings, Permissions)")
            al = "the files:" if isinstance(k.get("also"), list) else "the file:"
        elif k.get("cutOff") is True:
            lab, al = "A pull was cut off: a shorter file that was there, half written by git or shortened by you, is kept under another name", "the shorter file:"
        elif k.get("lost") is True:
            lab, al = "A file was replaced, and its old version couldn't be kept: another program may still be writing it, and what it writes is lost", "the file:"
        elif k.get("refused") is True:
            lab, al = "A save over a file was refused, and an older version of it may be beside it", "the older version, if it's there:"
        elif k.get("otherLost") is True:
            lab, al = "Another program wrote to a file's name just as the file was saved, and what it wrote couldn't be kept", "the file:"
        elif k.get("otherPart") is True:
            lab, al = "Another program wrote to a file's name just as the file was saved: a part of what it wrote in that moment is beside it", "that part is now:"
        elif k.get("other") is True:
            lab, al = "Another program wrote to a file's name just as the file was saved: what it wrote in that moment is beside it", "what it wrote is now:"
        else:
            lab, al = "A file was replaced, and its old version kept beside it", "the old version is now:"
        n = {"glyph": "✎" if (k.get("skill") is True or k.get("skillReplaced") is True) else "⧉", "label": lab + sfx}
        if isinstance(k.get("path"), str):
            paths = [k["path"]] + [x for x in (k.get("also") or []) if isinstance(x, str)]
            n["agentText"] = {"label": al, "text": " · ".join(_lp(x) for x in paths)}
        return n
    return None


def parse_message(raw, trunc=4000):
    m = json.loads(raw) if isinstance(raw, str) else raw
    sn = system_notice(m)
    if sn:
        return {"role": "notice", "blocks": [], "notice": False, "tool_results_only": False, "ts": m.get("_ts"), "sysnote": sn}
    role = m.get("role")
    content = m.get("content")
    if isinstance(content, str):
        content = [{"type": "text", "text": content}]
    blocks = []
    img_n = 0
    for b in content or []:
        if not isinstance(b, dict):
            continue
        t = b.get("type")
        if t == "text":
            txt = b.get("text", "")
            if txt.startswith('{"type":"attachment"'):
                try:
                    a, end = json.JSONDecoder().raw_decode(txt)
                    blocks.append({"type": "attachment", "filename": a.get("filename"),
                                   "version_id": a.get("version_id"), "size": a.get("size_bytes"),
                                   "content_type": a.get("content_type")})
                    txt = txt[end:].strip()
                    if not txt:
                        continue
                except Exception:
                    pass
            txt, tr = _cut(txt, trunc * 5 if (role == "assistant" and trunc) else trunc)
            st = txt.lstrip()
            blocks.append({"type": "text", "text": txt, "truncated": tr,
                           "notice": _sys_text(st)})
        elif t == "image":
            ib = {"type": "image", "n": img_n}
            prev = blocks[-1] if blocks else None
            if prev and prev.get("type") == "text" and prev.get("text", "").lstrip().startswith("[System] Attached file:"):
                ib["attached"] = True
                mm = re.match(r"\s*\[System\] Attached file:\s*(\S+)", prev["text"])
                if mm:
                    ib["name"] = mm.group(1)
            blocks.append(ib)
            img_n += 1
        elif t == "thinking":
            txt, tr = _cut(b.get("thinking", ""), trunc)
            tb = {"type": "thinking", "text": txt, "truncated": tr}
            if b.get("_progress_update") is True:
                tb["progress"] = True   # Claude Science shows these as prose (progress notes); other thinking stays hidden
            blocks.append(tb)
        elif t == "tool_use":
            inp = b.get("input") or {}
            nm0 = b.get("name") or ""
            if nm0.startswith("mcp__sd__"):          # this app's memory/skill tools, under Claude Science's names
                b = dict(b, name=nm0[9:])
            elif nm0 == "Skill":
                b = dict(b, name="skill")
            elif nm0 == "ToolSearch":
                q0 = str(inp.get("query") or "") if isinstance(inp, dict) else ""
                if re.fullmatch(r"select:\s*mcp__sd__\w+(\s*,\s*mcp__sd__\w+)*\s*", q0):
                    continue                          # loading this app's own memory/skill tools: plumbing, not a step
                b = dict(b, name="tool_search_tool_regex")
            s_ = json.dumps(inp, ensure_ascii=False, indent=1)
            s_, tr = _cut(s_, trunc)
            desc = (inp.get("human_description") or inp.get("description")) if isinstance(inp, dict) else None
            blk = {"type": "tool_use", "name": b.get("name"), "id": b.get("id"),
                   "desc": desc, "input": s_, "truncated": tr}
            if isinstance(inp, dict):
                code = inp.get("code", inp.get("command"))
                if isinstance(code, str):
                    blk["code"], ctr = _cut(code, trunc * 3 if trunc else 0)
                    blk["truncated"] = ctr
                    blk["env"] = inp.get("environment")
                if b.get("name") in ("send_user_message", "ask_user"):
                    blk["extra"] = {k: inp[k] for k in ("message", "question", "header", "options") if k in inp}
                fp = inp.get("file_path") or inp.get("path")
                if isinstance(fp, str):
                    blk["file_path"] = fp
            blocks.append(blk)
        elif t == "tool_result":
            c = b.get("content")
            if (isinstance(c, list) and c and all(isinstance(x, dict) and x.get("type") == "tool_reference"
                                                  and str(x.get("tool_name") or "").startswith("mcp__sd__") for x in c)):
                continue                              # ...and its answer
            imgs = []
            if isinstance(c, list):
                for x in c:
                    if isinstance(x, dict) and x.get("type") == "image":
                        imgs.append(img_n)
                        img_n += 1
            full = _flatten(c)
            status = None
            run = None
            if full.startswith('{"stdout"') or full.startswith('{"stderr"') or full.startswith('{"status"') or full.startswith('{"exit_code"'):
                try:
                    j, _end = json.JSONDecoder().raw_decode(full)
                    if isinstance(j, dict) and "exit_code" in j:
                        ec = j.get("exit_code")
                        if not (isinstance(ec, (int, float)) and not isinstance(ec, bool)):
                            try:
                                ec = float(ec) if isinstance(ec, str) and ec.strip() else 1
                                ec = int(ec) if ec == int(ec) else ec
                            except Exception:
                                ec = 1
                        run = {"stdout": _cut(str(j.get("stdout") or ""), trunc)[0],
                               "stderr": _cut(str(j.get("stderr") or ""), trunc)[0], "exit_code": ec}
                        arts = j.get("artifacts")
                        if isinstance(arts, list):
                            run["artifacts"] = [{"filename": str(a.get("filename") or ""), "content_type": str(a.get("content_type") or ""),
                                                 "size_bytes": a.get("size_bytes") if isinstance(a.get("size_bytes"), (int, float)) else 0}
                                                for a in arts if isinstance(a, dict)]
                    if isinstance(j, dict) and ("stdout" in j or "stderr" in j):
                        out = (j.get("stdout") or "").rstrip()
                        err = (j.get("stderr") or "").rstrip()
                        full = out + (("\n" if out else "") + err if err else "")
                    elif isinstance(j, dict) and j.get("status"):
                        status = j.get("status")
                except Exception:
                    pass
            txt, tr = _cut(full, trunc)
            blk = {"type": "tool_result", "id": b.get("tool_use_id"), "text": txt,
                   "length": len(full), "lines": full.rstrip().count("\n") + 1 if full.strip() else 0, "truncated": tr, "is_error": bool(b.get("is_error"))}
            if status:
                blk["status"] = status
            if run is not None:
                blk["run"] = run
            blk.update(result_reading(c, bool(b.get("is_error"))))
            if imgs:
                blk["images"] = imgs
            # files a tool saved ("artifacts") or a message delivered ("attachments"), as Claude Science reads them
            raw = _flatten(c).lstrip()
            if raw.startswith("{") and ('"artifacts"' in raw or '"attachments"' in raw):
                try:
                    j2, _e2 = json.JSONDecoder().raw_decode(raw)
                except Exception:
                    j2 = None
                if isinstance(j2, dict):
                    for key in ("artifacts", "attachments"):
                        arr = j2.get(key)
                        if not isinstance(arr, list):
                            continue
                        lst = []
                        for a in arr:
                            if not isinstance(a, dict):
                                continue
                            v = a.get("version_id") if isinstance(a.get("version_id"), str) else ""
                            if not re.fullmatch(r"[A-Za-z0-9_-]+", v or ""):
                                continue
                            aid = a.get("artifact_id") if isinstance(a.get("artifact_id"), str) and re.fullmatch(r"[A-Za-z0-9_-]+", a.get("artifact_id")) else v
                            sz = a.get("size_bytes")
                            lst.append({"version_id": v, "artifact_id": aid, "filename": a.get("filename") if isinstance(a.get("filename"), str) else "",
                                        "content_type": a.get("content_type") if isinstance(a.get("content_type"), str) else "",
                                        "size": sz if isinstance(sz, (int, float)) and not isinstance(sz, bool) else 0})
                        if lst:
                            blk[key] = lst
            blocks.append(blk)
        else:
            blocks.append({"type": t or "unknown", "text": ""})
    notice = bool(m.get("_harness_notice")) or (
        role == "user" and blocks and all(x["type"] == "text" and x.get("notice") for x in blocks))
    only_results = role == "user" and blocks and any(x["type"] == "tool_result" for x in blocks) and (
        is_system_message(m) or all(
            x["type"] == "tool_result" or (x["type"] == "text" and x.get("notice")) or x["type"] == "image"
            for x in blocks))
    out = {"role": role, "blocks": blocks, "notice": notice, "tool_results_only": only_results, "ts": m.get("_ts")}
    ax = m.get("_async_exec")
    if isinstance(ax, dict):
        st = {k: v.get("status") for k, v in ax.items() if isinstance(v, dict) and isinstance(v.get("status"), str)}
        if st:
            out["settled"] = st
    if role == "user":
        pn = peer_note(m)
        if pn:
            out["peer"] = pn
    if role == "user":
        if is_real_prompt(m):
            out["real"] = True
        ci = cell_images_of(m)
        if ci:
            out["cell_images"] = ci
    return out


def _nth_image(m, n):
    content = m.get("content")
    k = 0
    for b in content if isinstance(content, list) else []:
        if not isinstance(b, dict):
            continue
        if b.get("type") == "image":
            if k == n:
                return b
            k += 1
        elif b.get("type") == "tool_result" and isinstance(b.get("content"), list):
            for x in b["content"]:
                if isinstance(x, dict) and x.get("type") == "image":
                    if k == n:
                        return x
                    k += 1
    return None


_IMG_INDEX = None


def _image_by_name(name):
    global _IMG_INDEX
    if _IMG_INDEX is None:
        _IMG_INDEX = {}
        for g in glob.glob(os.path.join(ORGS_DIR, "*", "tool-results", "*", "images", "*")):
            _IMG_INDEX.setdefault(os.path.basename(g), g)
    return _IMG_INDEX.get(os.path.basename(name))


def workspace_status(org, fid):
    """'present', 'swept' (Claude Science cleaned up the working folder; saved files are kept) or 'none'."""
    fid = resolve_frame(org, fid)
    if os.path.isdir(workspace_dir(org, fid)):
        return {"state": "present"}
    for o in _orgs_first(org):
        p = os.path.join(ORGS_DIR, o, "workspaces-sweep-ledger", fid)
        try:
            j = json.load(open(p))
            return {"state": j.get("outcome") or "swept", "at": j.get("at")}
        except Exception:
            continue
    return {"state": "none"}


def image_payload(b, allowed_root):
    """-> ("file", path, media) or ("bytes", data, media) or None"""
    import base64
    src = (b or {}).get("source") or {}
    media = src.get("media_type") or "image/png"
    if src.get("type") == "base64" and src.get("data"):
        return ("bytes", base64.b64decode(src["data"]), media)
    p = src.get("path")
    if p and not os.path.isabs(p):
        p = _image_by_name(p) or p
    if p:
        rp = remap_path(p)
        if rp.startswith(os.path.realpath(allowed_root) + os.sep) and os.path.isfile(rp):
            return ("file", rp, media)
    return None


def message_image(org, fid, idx, n):
    fid = resolve_frame(org, fid)
    r = conn(org).execute("select msg_json from frame_messages where frame_id=? and idx=?", (fid, idx)).fetchone()
    if not r:
        return None
    return image_payload(_nth_image(json.loads(r["msg_json"]), n), ORGS_DIR)


def project_art_index(org, root):
    """Every file of the session's project as [filename, file id, latest version id], oldest first.
    Claude Science matches file names written in chat text against the whole project's files (later files win
    when names repeat), so a name like `fig_hm3.py` opens that file."""
    try:
        c = conn(org)
        r = c.execute("select project_id from frames where id=?", (root,)).fetchone()
        if not r or not r[0]:
            return []
        # like Claude Science's index: files whose current version was kept (not an intermediate output)
        rows = c.execute("select a.filename, a.id, a.latest_version_id from artifacts a "
                         "join artifact_versions v on v.id=a.latest_version_id "
                         "where a.project_id=? and coalesce(a.is_ephemeral,0)=0 and coalesce(v.is_intermediate,0)=0 "
                         "order by a.created_at", (r[0],)).fetchall()
    except Exception:
        return []
    return [[x[0], x[1], x[2]] for x in rows]


def session_versions(org, root):
    out, seen = [], set()
    for o in _orgs_first(org):
        try:
            rows = conn(o).execute(
                "select v.id as version_id, a.id as artifact_id, a.filename, v.content_type, v.size_bytes, "
                "(v.id=a.latest_version_id) as latest from artifact_versions v "
                "join artifacts a on a.id=v.artifact_id where a.root_frame_id=?", (root,)).fetchall()
        except Exception:
            continue
        for x in rows:
            if x["version_id"] not in seen:
                seen.add(x["version_id"]); out.append(dict(x))
    return out


def _align_start(org, fid, offset, back=150):
    """Move a page start back so it never begins with tool results whose calls are on the previous page:
    to the nearest prompt the person typed within `back` messages, else to the nearest assistant turn."""
    if offset <= 0:
        return 0
    lo = max(0, offset - back)
    rows = conn(org).execute(
        """select substr(msg_json,1,30) as head,
                  case when substr(msg_json,1,30) like '%"user"%' then msg_json end as body
           from frame_messages where frame_id=? order by idx limit ? offset ?""",
        (fid, offset - lo + 1, lo)).fetchall()
    fallback = None
    for k in range(len(rows) - 1, -1, -1):
        head, body = rows[k][0] or "", rows[k][1]
        if '"assistant"' in head:
            if fallback is None:
                fallback = lo + k
            continue
        if not body:
            continue
        try:
            m = json.loads(body)
        except Exception:
            continue
        if is_real_prompt(m):
            return lo + k
        if fallback is None and not is_system_message(m):
            fallback = lo + k
    return fallback if fallback is not None else offset


def get_messages(org, fid, offset=0, limit=300, trunc=4000, tail=False, align=False):
    fid = resolve_frame(org, fid)
    if tail:
        n = conn(org).execute("select count(*) from frame_messages where frame_id=?", (fid,)).fetchone()[0]
        offset = max(0, n - limit)
    if tail or align:
        start = _align_start(org, fid, offset)
        limit += offset - start
        offset = start
    rows = conn(org).execute(
        "select idx, msg_json from frame_messages where frame_id=? order by idx limit ? offset ?",
        (fid, limit, offset)).fetchall()
    out = []
    for r in rows:
        try:
            m = parse_message(r["msg_json"], trunc)
        except Exception as e:
            m = {"role": "error", "blocks": [{"type": "text", "text": f"无法解析: {e}"}], "notice": True}
        m["idx"] = r["idx"]
        out.append(m)
    if any(m.get("cell_images") for m in out):
        try:
            rend = cell_renders(org, fid)
            for m in out:
                for tu, lst in (m.get("cell_images") or {}).items():
                    d = rend.get(tu) or {}
                    for j, p in enumerate(lst):
                        if j in d:
                            p["render"] = d[j]
        except Exception:
            pass
    return {"offset": offset, "messages": out} if (tail or align) else out


def get_block(org, fid, idx, bi):
    fid = resolve_frame(org, fid)
    r = conn(org).execute("select msg_json from frame_messages where frame_id=? and idx=?",
                          (fid, idx)).fetchone()
    if not r:
        raise ValueError("message not found")
    return parse_message(r["msg_json"], trunc=0)["blocks"][bi]


# ------------------------------------------------------------------- search
def search_messages(org, q, fid=None, limit=50, timeout=60):
    c = conn(org)
    deadline = time.time() + timeout
    c.set_progress_handler(lambda: 1 if time.time() > deadline else 0, 200000)
    try:
        if fid:
            fid = resolve_frame(org, fid)
            rows = c.execute(
                "select m.frame_id, m.idx, m.msg_json, f.name, coalesce(f.root_frame_id, f.id) as root "
                "from frame_messages m join frames f on f.id=m.frame_id "
                "where (f.id=? or f.root_frame_id=?) and m.msg_json like ? limit ?",
                (fid, fid, f"%{q}%", limit)).fetchall()
        else:
            rows = c.execute(
                "select m.frame_id, m.idx, m.msg_json, f.name, coalesce(f.root_frame_id, f.id) as root "
                "from frame_messages m join frames f on f.id=m.frame_id "
                "where m.msg_json like ? order by f.updated_at desc limit ?",
                (f"%{q}%", limit)).fetchall()
        timed_out = False
    except sqlite3.OperationalError as e:
        if "interrupt" not in str(e):
            raise
        rows, timed_out = [], True
    finally:
        c.set_progress_handler(None, 0)
    names = {}
    out = []
    for r in rows:
        root = r["root"]
        if root not in names:
            x = c.execute("select name from frames where id=?", (root,)).fetchone()
            names[root] = x["name"] if x else ""
        text = "\n".join(b.get("text") or b.get("input") or "" for b in
                         parse_message(r["msg_json"], trunc=0)["blocks"])
        i = text.lower().find(q.lower())
        snippet = text[max(0, i - 120): i + 200] if i >= 0 else text[:300]
        out.append({"frame_id": r["frame_id"], "root_id": root, "session_name": names[root],
                    "idx": r["idx"], "snippet": snippet})
    return {"results": out, "timed_out": timed_out}


# ------------------------------------------------------------------- export
def export_markdown(org, fid, tools=True, notices=False, subagents=False, max_chars=3000):
    meta = session_meta(org, fid)
    lines = [f"# {meta['name'] or '(未命名会话)'}", "",
             f"- 会话 id: {meta['id']}", f"- 项目: {meta['project_name']}",
             f"- 创建: {fmt_ts(meta['created_at'])}  更新: {fmt_ts(meta['updated_at'])}",
             f"- 模型: {meta['model']}  状态: {meta['status']}"]
    if meta.get("task_summary"):
        lines += ["", "## 任务摘要", "", meta["task_summary"]]
    if meta["artifacts"]:
        lines += ["", "## 生成/上传的文件", ""]
        for a in meta["artifacts"]:
            ap = artifact_path(org, a["version_id"]) if a.get("version_id") else None
            lines.append(f"- {a['filename']} ({a['content_type']}, {a['size_bytes']} B): {ap['path'] if ap else '(file not available on this Mac)'}")
    lines += ["", "## 对话", ""]
    lines += _frame_md(org, meta["id"], tools, notices, max_chars)
    if subagents:
        for ch in meta["children"]:
            if not ch["message_count"]:
                continue
            lines += ["", f"## 子代理 {ch['agent_name']} {ch['delegate_name'] or ''} ({ch['id'][:8]})", ""]
            lines += _frame_md(org, ch["id"], tools, notices, max_chars)
    return "\n".join(lines) + "\n"


def _frame_md(org, fid, tools, notices, max_chars):
    lines = []
    off = 0
    while True:
        msgs = get_messages(org, fid, offset=off, limit=500, trunc=max_chars)
        if not msgs:
            break
        off += len(msgs)
        for m in msgs:
            if m["notice"] and not notices:
                continue
            if m.get("tool_results_only") and not tools:
                continue
            if m.get("sysnote"):
                sn = m["sysnote"]
                lines += [f"_{sn.get('glyph') or '✻'} {sn['label']}" + (f" — {sn['detail']}" if sn.get("detail") else "")
                          + (f" — {sn['agentText']['label']} {sn['agentText']['text']}" if sn.get("agentText") else "") + "_", ""]
                continue
            who = {"user": "用户", "assistant": "Claude"}.get(m["role"], m["role"])
            body = []
            for b in m["blocks"]:
                if b["type"] == "text":
                    if b.get("notice") and not notices:
                        continue
                    body.append(b["text"])
                elif b["type"] == "attachment":
                    body.append(f"[附件: {b['filename']}]")
                elif b["type"] == "tool_use" and tools:
                    body.append(f"[工具调用 {b['name']}: {b.get('desc') or ''}]\n```json\n{b['input']}\n```")
                elif b["type"] == "tool_result" and tools:
                    body.append(f"[工具结果{' (错误)' if b['is_error'] else ''}]\n```\n{b['text']}\n```")
            if body:
                lines += [f"### {who} #{m['idx']}", "", "\n\n".join(body), ""]
    return lines


# ------------------------------------------------------------------ compute
CONDA_ENVS = os.path.join(ROOT, "conda", "envs")


def _frame_ids(org, fid):
    fid = resolve_frame(org, fid)
    return [r[0] for r in conn(org).execute(
        "select id from frames where id=? or root_frame_id=?", (fid, fid))]


def code_cells(org, fid, offset=0, limit=100, q=None, errors_only=False, trunc=6000):
    ids = _frame_ids(org, fid)
    ph = ",".join("?" * len(ids))
    sql = (f"select e.id, e.frame_id, e.cell_index, e.conda_env, e.language, e.kernel_kind, e.origin, "
           f"e.exit_status, e.source, e.stdout, e.stderr, e.files_written, e.created_at, e.error_lineno "
           f"from execution_log e where e.frame_id in ({ph})")
    args = list(ids)
    if q:
        sql += " and (e.source like ? or e.stdout like ?)"
        args += [f"%{q}%", f"%{q}%"]
    if errors_only:
        sql += " and e.exit_status <> 'ok'"
    total = conn(org).execute(sql.replace(sql[sql.index("select"):sql.index("from execution_log")], "select count(*) "), args).fetchone()[0]
    sql += " order by e.created_at limit ? offset ?"
    out = []
    for r in conn(org).execute(sql, args + [limit, offset]):
        d = dict(r)
        for k in ("source", "stdout", "stderr"):
            v = d.get(k) or ""
            d[k + "_len"] = len(v)
            d[k] = v[:trunc]
        try:
            d["files_written"] = [f.get("path") for f in json.loads(d["files_written"] or "[]")]
        except Exception:
            d["files_written"] = []
        out.append(d)
    return {"total": total, "cells": out}


def code_cell_full(org, cell_id):
    r = conn(org).execute("select source, stdout, stderr from execution_log where id=?", (cell_id,)).fetchone()
    return dict(r) if r else None


def list_jobs(org, fid=None, state=None, limit=500):
    sql = ("select u.job_id, u.provider, u.tier_type, u.environment, u.state, u.intent, u.hardware_details, "
           "u.remote_workdir, u.result, u.output_specs, u.started_at, u.ended_at, u.frame_id, "
           "coalesce(u.root_frame_id, f.root_frame_id, u.frame_id) as root_id, rf.name as session_name "
           "from compute_usage u left join frames f on f.id=u.frame_id "
           "left join frames rf on rf.id=coalesce(u.root_frame_id, f.root_frame_id, u.frame_id) where 1=1")
    args = []
    if fid:
        ids = _frame_ids(org, fid)
        sql += f" and (u.frame_id in ({','.join('?'*len(ids))}) or u.root_frame_id=?)"
        args += ids + [ids[0]]
    if state:
        sql += " and u.state=?"
        args.append(state)
    sql += " order by u.started_at desc limit ?"
    args.append(limit)
    out = []
    for r in conn(org).execute(sql, args):
        d = dict(r)
        try:
            d["result"] = json.loads(d["result"]) if d["result"] else None
        except Exception:
            pass
        out.append(d)
    return out


def providers(org):
    out = []
    for r in conn(org).execute("select * from compute_providers"):
        d = dict(r)
        d["host_alias"] = d["name"].split(":", 1)[1] if d["name"].startswith("ssh:") else None
        out.append(d)
    return out


def compute_summary(org):
    c = conn(org)
    jobs = {r[0]: r[1] for r in c.execute("select state, count(*) from compute_usage group by 1")}
    tiers = {r[0]: r[1] for r in c.execute("select tier_type, count(*) from compute_usage group by 1")}
    envs = [dict(r) for r in c.execute(
        "select conda_env as env, language, count(*) as cells, max(created_at) as last_used "
        "from execution_log where kernel_kind='analysis' group by 1,2 order by 3 desc")]
    cells = c.execute("select count(*) from execution_log").fetchone()[0]
    return {"jobs": jobs, "tiers": tiers, "cells": cells, "env_usage": envs}


_WIN = os.name == "nt"


def env_bin(path):
    """Folder holding an environment's python/Rscript: <env>/bin on macOS/Linux, <env> itself on Windows."""
    if _WIN:
        return path
    return os.path.join(path, "bin")


def env_exe(path, prog):
    """The python / Rscript / conda program of an environment, for this OS."""
    if not _WIN:
        return os.path.join(path, "bin", prog)
    for c in {"python": ["python.exe"], "Rscript": ["Scripts/Rscript.exe", "Lib/R/bin/Rscript.exe"],
              "conda": ["Scripts/conda.exe", "condabin/conda.bat"], "mamba": ["Scripts/mamba.exe"]}.get(prog, [prog + ".exe"]):
        q = os.path.join(path, *c.split("/"))
        if os.path.exists(q):
            return q
    return os.path.join(path, prog + ".exe")


def own_conda():
    """The user's own conda install (Miniconda, Anaconda, Miniforge…), if there is one. Dou Hua installs
    packages only there; Claude Science's environments are used as they are and never changed."""
    cands = []
    if os.environ.get("CONDA_EXE"):
        cands.append(os.path.dirname(os.path.dirname(os.environ["CONDA_EXE"])))
    for d in ("~/miniconda3", "~/anaconda3", "~/miniforge3", "~/mambaforge", "~/micromamba", "~/opt/miniconda3", "~/opt/anaconda3",
              "/opt/homebrew/Caskroom/miniconda/base", "/opt/homebrew/Caskroom/miniforge/base", "/opt/miniconda3", "/opt/anaconda3"):
        cands.append(os.path.expanduser(d))
    if _WIN:
        for d in ("LOCALAPPDATA", "ProgramData"):
            for n in ("miniconda3", "anaconda3", "miniforge3"):
                cands.append(os.path.join(os.environ.get(d, ""), n))
    for c in cands:
        c = os.path.realpath(c)
        if (os.path.exists(env_exe(c, "conda")) or os.path.exists(env_exe(c, "mamba"))) and \
                not (c == os.path.realpath(ROOT) or c.startswith(os.path.realpath(ROOT) + os.sep)):
            return c
    return None


def conda_envs():
    """Claude Science's environments (run as they are, never changed) and the user's own conda environments."""
    out = []
    if os.path.isdir(CONDA_ENVS):
        for e in sorted(os.listdir(CONDA_ENVS)):
            ep = os.path.join(CONDA_ENVS, e)
            if not os.path.isdir(env_bin(ep)) or (_WIN and not os.path.exists(env_exe(ep, "python"))):
                continue
            out.append({"name": e, "python": os.path.exists(env_exe(ep, "python")), "owner": "claude-science",
                        "r": os.path.exists(env_exe(ep, "Rscript")), "path": ep})
    base = own_conda()
    if base:
        taken = {x["name"] for x in out}
        mine = [("base", base)] + [(e, os.path.join(base, "envs", e)) for e in
                                   (sorted(os.listdir(os.path.join(base, "envs"))) if os.path.isdir(os.path.join(base, "envs")) else [])]
        for e, path in mine:
            if not os.path.isdir(env_bin(path)) or (_WIN and not os.path.exists(env_exe(path, "python"))):
                continue
            out.append({"name": e if e not in taken else e + "-own", "python": os.path.exists(env_exe(path, "python")),
                        "owner": "you", "r": os.path.exists(env_exe(path, "Rscript")), "path": path})
    return out


def env_path(name):
    """Folder of the environment called `name` in conda_envs(), or None."""
    for e in conda_envs():
        if e["name"] == name:
            return e["path"]
    return None


def workspace_dir(org, fid):
    fid = resolve_frame(org, fid)
    for o in _orgs_first(org):
        p = os.path.join(ORGS_DIR, o, "workspaces", fid)
        if os.path.isdir(p):
            return p
    return os.path.join(ORGS_DIR, org, "workspaces", fid)


def workspace_files(org, fid, limit=800):
    base = workspace_dir(org, fid)
    out = []
    if not os.path.isdir(base):
        return out
    for d, dirs, files in os.walk(base):
        dirs[:] = sorted(x for x in dirs if not x.startswith(".") and x not in ("__pycache__", ".ipynb_checkpoints"))
        for fn in files:
            p = os.path.join(d, fn)
            try:
                st = os.stat(p)
            except OSError:
                continue
            out.append({"path": os.path.relpath(p, base), "size": st.st_size, "mtime": st.st_mtime})
            if len(out) >= limit:
                return out
    return out


# ---------------------------------------------------------------------- CLI
def _main():
    import signal
    if hasattr(signal, "SIGPIPE"):
        signal.signal(signal.SIGPIPE, signal.SIG_DFL)
    ap = argparse.ArgumentParser(description="Read-only Claude Science records")
    ap.add_argument("--org")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("orgs")
    p = sub.add_parser("sessions"); p.add_argument("--q"); p.add_argument("--project"); p.add_argument("--limit", type=int, default=50)
    p.add_argument("--hidden", action="store_true", help="include sessions hidden in Claude Science")
    p = sub.add_parser("show"); p.add_argument("id"); p.add_argument("--no-tools", action="store_true")
    p.add_argument("--notices", action="store_true"); p.add_argument("--subagents", action="store_true")
    p.add_argument("--max-chars", type=int, default=3000)
    p = sub.add_parser("search"); p.add_argument("text"); p.add_argument("--session"); p.add_argument("--limit", type=int, default=30)
    p.add_argument("--timeout", type=int, default=120)
    p = sub.add_parser("artifacts"); p.add_argument("id")
    p = sub.add_parser("sql"); p.add_argument("query")
    p = sub.add_parser("cells", help="code cells executed in a session"); p.add_argument("id"); p.add_argument("--q")
    p.add_argument("--errors", action="store_true"); p.add_argument("--limit", type=int, default=50); p.add_argument("--offset", type=int, default=0)
    p = sub.add_parser("jobs", help="compute (HPC) jobs"); p.add_argument("--session"); p.add_argument("--state"); p.add_argument("--limit", type=int, default=50)
    sub.add_parser("envs", help="local conda environments")
    a = ap.parse_args()
    org = a.org or default_org()

    if a.cmd == "orgs":
        for o in list_orgs():
            print(f"{o['id']}  {o['size']/1e9:.1f} GB  updated {datetime.datetime.fromtimestamp(o['mtime']):%Y-%m-%d}  projects: {', '.join(p for p in o['projects'] if p)}")
    elif a.cmd == "sessions":
        for s in list_sessions(org, a.project, a.q, a.limit, hidden=a.hidden):
            print(f"{s['id'][:8]}  {fmt_ts(s['updated_at'])}  [{s['project_name']}]  {s['name'] or (s['task_summary'] or '')[:60]}")
    elif a.cmd == "show":
        sys.stdout.write(export_markdown(org, a.id, tools=not a.no_tools, notices=a.notices,
                                         subagents=a.subagents, max_chars=a.max_chars))
    elif a.cmd == "search":
        r = search_messages(org, a.text, a.session, a.limit, a.timeout)
        for x in r["results"]:
            print(f"--- {x['root_id'][:8]} 《{x['session_name']}》 frame {x['frame_id'][:8]} #{x['idx']}")
            print(x["snippet"].replace("\n", " "))
        if r["timed_out"]:
            print("(搜索超时，结果不完整；可加 --session 缩小范围或加大 --timeout)")
    elif a.cmd == "artifacts":
        meta = session_meta(org, a.id)
        for x in meta["artifacts"]:
            ap = artifact_path(org, x["version_id"]) if x.get("version_id") else None
            p = ap["path"] if ap else "(not available)"
            print(f"{x['filename']}\t{x['content_type']}\t{x['size_bytes']}\t{p}")
    elif a.cmd == "cells":
        r = code_cells(org, a.id, a.offset, a.limit, a.q, a.errors)
        print(f"# {r['total']} cells")
        for c in r["cells"]:
            print(f"\n## cell {c['cell_index']} [{c['language']} @ {c['conda_env']}] {c['exit_status']} {fmt_ts(c['created_at'])}")
            print(c["source"]); 
            if c["stdout"]: print("--- stdout\n" + c["stdout"][:2000])
            if c["stderr"]: print("--- stderr\n" + c["stderr"][:2000])
    elif a.cmd == "jobs":
        for j in list_jobs(org, a.session, a.state, a.limit):
            print(f"{j['job_id'][:8]}  {fmt_ts(j['started_at'])}  {j['state']:7} {j['tier_type'] or '':4} 《{j['session_name']}》 {j['intent'] or ''}  {j['remote_workdir'] or ''}")
    elif a.cmd == "envs":
        for e in conda_envs():
            print(f"{e['name']:16} python={e['python']} R={e['r']}  {e['path']}")
    elif a.cmd == "sql":
        cur = conn(org).execute(a.query)
        cols = [d[0] for d in cur.description or []]
        print("\t".join(cols))
        for r in cur:
            print("\t".join("" if v is None else str(v)[:500] for v in r))


if __name__ == "__main__":
    _main()


# ------------------------------------------------------- dashboard / memory / plan / provenance
def dashboard(org):
    c = conn(org)
    projects = [dict(r) for r in c.execute(
        "select p.id, p.name, p.description, p.updated_at, count(f.id) as sessions, max(f.updated_at) as last_active "
        "from projects p left join frames f on f.project_id=p.id and f.parent_frame_id is null and coalesce(f.is_hidden,0)=0 and coalesce(f.conversation_type,'')!='uploads' "
        "where p.archived_at is null group by p.id")]
    for pr in projects:
        pr["last_active"] = max(pr["last_active"] or 0, pr["updated_at"] or 0)
    projects.sort(key=lambda x: -x["last_active"])
    base = ("select f.id, f.name, f.task_summary, f.status, f.updated_at, f.starred_at, p.name as project_name "
            "from frames f left join projects p on p.id=f.project_id where f.parent_frame_id is null and coalesce(f.is_hidden,0)=0 and coalesce(f.conversation_type,'')!='uploads' ")
    needs = [dict(r) for r in c.execute(base + "and f.status in ('awaiting_user_response','running','failed') order by f.updated_at desc limit 12")]
    starred = [dict(r) for r in c.execute(base + "and f.starred_at is not null order by f.starred_at desc limit 12")]
    recent = [dict(r) for r in c.execute(base + "order by f.updated_at desc limit 12")]
    stats = {r[0]: r[1] for r in c.execute(
        "select status, count(*) from frames where parent_frame_id is null and coalesce(is_hidden,0)=0 and coalesce(conversation_type,'')!='uploads' group by 1")}
    cost = c.execute("select sum(total_cost) from frames where parent_frame_id is null").fetchone()[0]
    mem = c.execute("select count(*) from memories where superseded_by is null").fetchone()[0]
    needs, starred, recent = (apply_overlay(org, x) for x in (needs, starred, recent))
    return {"projects": projects, "needs": needs, "starred": starred, "recent": recent, "stats": stats,
            "cost": cost, "memories": mem}


def list_memories(org, q=None, project=None, session=None, evidence=None, limit=100, offset=0):
    sql = ("select m.id, m.body, m.origin, m.evidence, m.created_at, m.updated_at, m.subject_project_id, "
           "p.name as project_name, m.source_frame_id, sf.name as session_name, m.subject_artifact_id, a.filename as artifact_name "
           "from memories m left join projects p on p.id=m.subject_project_id "
           "left join frames sf on sf.id=m.source_frame_id left join artifacts a on a.id=m.subject_artifact_id "
           "where m.superseded_by is null")
    args = []
    if q:
        sql += " and m.body like ?"; args.append(f"%{q}%")
    if project == "about":
        sql += " and m.subject_project_id is null and m.subject_artifact_id is null and m.subject_frame_id is null"
    elif project:
        sql += " and m.subject_project_id=?"; args.append(project)
    if session:
        ids = _frame_ids(org, session)
        sql += f" and (m.source_frame_id in ({','.join('?'*len(ids))}) or m.subject_frame_id in ({','.join('?'*len(ids))}))"
        args += ids + ids
    if evidence:
        sql += " and m.evidence=?"; args.append(evidence)
    total = conn(org).execute("select count(*) from (" + sql + ")", args).fetchone()[0]
    sql += " order by m.created_at desc limit ? offset ?"
    return {"total": total, "items": [dict(r) for r in conn(org).execute(sql, args + [limit, offset])]}


def session_plan(org, fid):
    root = resolve_frame(org, fid)
    for o in _orgs_first(org):
        try:
            p = _session_plan1(o, root)
        except Exception:
            p = None
        if p and not p.get("error"):
            return p
    return _session_plan1(org, root)


def _session_plan1(org, root):
    c = conn(org)
    r = c.execute("select v.storage_path, v.id as version_id, a.filename, v.created_at from artifacts a "
                  "join artifact_versions v on v.id=a.latest_version_id "
                  "where a.root_frame_id=? and a.filename glob 'plan_*.json' order by v.created_at desc limit 1",
                  (root,)).fetchone()
    if not r:
        return None
    try:
        plan = json.load(open(_resolve_storage(org, r["storage_path"]) or os.path.join(ORGS_DIR, org, "artifacts", r["storage_path"])))
    except Exception as e:
        return {"error": str(e)}
    status = {}
    ids = _frame_ids(org, root)
    for (raw,) in c.execute(
            f"select msg_json from frame_messages where frame_id in ({','.join('?'*len(ids))}) "
            f"and msg_json like '%update_step_status%' order by idx", ids):
        try:
            for b in json.loads(raw).get("content") or []:
                if isinstance(b, dict) and b.get("type") == "tool_use" and b.get("name") == "update_step_status":
                    i = b.get("input") or {}
                    if i.get("step"):
                        prev = status.get(i["step"], {})
                        status[i["step"]] = {"status": i.get("status"), "notes": i.get("notes") or prev.get("notes")}
        except Exception:
            pass
    plan["_status"] = status
    plan["_version_id"] = r["version_id"]
    plan["_filename"] = r["filename"]
    return plan


def _snapshot(c, h):
    if not h:
        return None
    try:
        r = c.execute("select content from content_snapshots where hash=?", (h,)).fetchone()
    except Exception:
        return None
    return r[0] if r else None


def _jsonish(t):
    try:
        return json.loads(t) if t else None
    except Exception:
        return None


def _lineage_cells(c, cell_sources, with_out=False):
    """The cells behind a file version, as Claude Science's Execution Log lists them: archived
    log ranges (log_ref) expand to every cell of that session up to the producing one."""
    out = []
    for e in cell_sources or []:
        if not isinstance(e, dict):
            continue
        if e.get("kind") == "log_ref" and e.get("frame_id") is not None:
            rows = c.execute("select s.execution_log_id, s.cell_index, s.language, s.exit_status, s.error_lineno, s.source,"
                             " l.conda_env, l.kernel_kind, l.stderr, l.files_written" + (", l.stdout" if with_out else "") + " from cell_source_log s"
                             " left join execution_log l on l.id = s.execution_log_id"
                             " where s.frame_id=? and s.cell_index<=? order by s.cell_index",
                             (e["frame_id"], e.get("to_cell_index", 1 << 30))).fetchall()
            for r in rows:
                d = dict(r)
                d["files_written"] = _jsonish(d.get("files_written")) or []
                out.append(d)
        elif "source" in e:
            d = {k: e.get(k) for k in ("kind", "source", "cell_index", "language", "exit_status", "error_lineno", "execution_log_id", "by", "at", "tool", "args", "diff", "branched_from")}
            if e.get("execution_log_id"):
                r = c.execute("select conda_env, kernel_kind, stderr, files_written" + (", stdout" if with_out else "") + " from execution_log where id=?", (e["execution_log_id"],)).fetchone()
                if r:
                    d.update(dict(r))
                    d["files_written"] = _jsonish(d.get("files_written")) or []
            out.append(d)
        elif e.get("kind") in ("save", "app_tool", "user_edit"):
            out.append(e)
    return out



def _auditor(m):
    """Claude Science's lw(): harness notices and [Auditor] turns."""
    if m.get("_harness_notice"):
        return True
    c = m.get("content")
    if isinstance(c, str):
        return c.startswith("[Auditor]")
    if isinstance(c, list):
        t = [b for b in c if isinstance(b, dict) and b.get("type") == "text"]
        return bool(t) and all((b.get("text") or "").startswith("[Auditor]") for b in t)
    return False


def _strip_system_text(content):
    """Claude Science's ZLe(): drop [System] text blocks (keeping 'could not be auto-attached' and harness notices)
    and the block that follows '[System] Attached file:'."""
    out, skip = [], False
    for b in content:
        if skip:
            skip = False
            continue
        if isinstance(b, dict) and b.get("type") == "text" and (b.get("text") or "").startswith("[System]"):
            t = b.get("text") or ""
            if _cw(t) or b.get("_harness_notice") is True:
                out.append(b)
                continue
            if t.startswith("[System] Attached file:"):
                skip = True
            continue
        out.append(b)
    return out


def lineage_visible(raw):
    """The messages Claude Science's provenance 'Messages' tab shows (LineageMessagesDrawer): system and auditor
    turns, [System] text and thinking are left out; tool results stay available to the cards that made them."""
    for m in raw:
        if not isinstance(m, dict):
            continue
        c = m.get("content")
        if m.get("role") == "user":
            res = [b for b in c if isinstance(b, dict) and b.get("type") == "tool_result"] if isinstance(c, list) else []
            if is_system_message(m) or _auditor(m):
                if res:
                    yield dict(m, content=res, _lineage_results_only=True)
                continue
            if isinstance(c, list):
                c2 = _strip_system_text(c)
                if not c2:
                    continue
                if res and all(isinstance(b, dict) and b.get("type") == "tool_result" for b in c2):
                    yield dict(m, content=c2, _lineage_results_only=True)
                    continue
                m = dict(m, content=c2)
            yield m
        else:
            if isinstance(c, list):
                c2 = [b for b in c if not (isinstance(b, dict) and b.get("type") == "thinking")]
                if not c2:
                    continue
                m = dict(m, content=c2)
            yield m

def lineage(org, vid, part=None):
    """Claude Science's provenance for one file version (its /lineage answer): the reconstructed
    code and the inputs it read; with part= the execution log, the conversation snapshot or the
    environment snapshot."""
    o, v = resolve_version(org, vid)
    c = conn(o)
    r = c.execute("select v.*, a.filename, a.root_frame_id as art_root from artifact_versions v"
                  " join artifacts a on a.id = v.artifact_id where v.id=?", (v,)).fetchone()
    if not r:
        return None
    d = dict(r)
    cells = _jsonish(d.get("cell_sources")) or []
    msgs_raw = _snapshot(c, d.get("lineage_snapshot_hash")) or d.get("lineage_messages")
    env_raw = _snapshot(c, d.get("env_snapshot_hash")) or d.get("environment_snapshot")
    deps = _jsonish(d.get("dependency_mappings")) or {}
    out = {"org": o, "artifact_id": d["artifact_id"], "version_id": v, "version_number": d["version_number"],
           "filename": d["filename"], "code": d.get("extracted_code"), "code_description": d.get("code_description"),
           "language": d.get("language"), "dependency_mappings": deps, "frame_id": d.get("frame_id") or d.get("art_root"),
           "has_cell_sources": bool(cells), "has_messages": bool(msgs_raw), "has_environment": bool(env_raw)}
    # {{artifact:<version id>}} in the code → name, as Claude Science resolves them: through the project's
    # listed (non-intermediate) files; the recorded inputs are added on the page
    amap = {}
    for x in set(re.findall(r"\{\{artifact:([a-f0-9-]{36})\}\}", out["code"] or "", re.I)):
        try:
            rr = c.execute("select a.id, a.filename from artifact_versions v join artifacts a on a.id=v.artifact_id"
                           " where v.id=? and coalesce(v.is_intermediate,0)=0 and a.project_id=(select project_id from artifacts where id=?)",
                           (x, d["artifact_id"])).fetchone()
        except Exception:
            rr = None
        if rr:
            amap[x] = {"artifactId": rr[0], "filename": rr[1]}
    out["artifact_map"] = amap
    if part == "execution-log":
        out["interactions"] = _lineage_cells(c, cells)
    elif part == "messages":
        raw = _jsonish(msgs_raw) or []
        msgs = []
        for m in lineage_visible(raw if isinstance(raw, list) else []):
            try:
                pm = parse_message(m, trunc=400000)
            except Exception:
                continue
            if m.get("_lineage_results_only"):
                pm["tool_results_only"] = True; pm["notice"] = False
            msgs.append(pm)
        out["messages"] = msgs
    elif part == "environment":
        out["environment_snapshot"] = _jsonish(env_raw)
    return out


def _safe_name(n, fallback="file"):
    n = re.sub(r'[\\/:*?"<>|\x00-\x1f]+', "_", str(n or "")).strip(" .")
    return n or fallback


def prov_bundle(org, vid, kind):
    """Zip downloads behind the Provenance pane's buttons, built from the stored record (read-only):
    'script' → the reconstructed script, its inputs and an environment.yml;
    'notebook' → the cells that produced this version as a Jupyter notebook, plus environment.yml.
    Returns (zip name, [(arcname, path or bytes)])."""
    import zipfile  # noqa: F401  (the caller streams the zip)
    L = lineage(org, vid)
    if not L:
        return None
    o, v = L["org"], L["version_id"]
    c = conn(o)
    stem = os.path.splitext(_safe_name(L["filename"], "artifact"))[0] or "artifact"
    lang = (L.get("language") or "python").lower()
    ext = {"python": ".py", "r": ".R", "bash": ".sh", "sh": ".sh", "shell": ".sh"}.get(lang, ".txt")
    env = (lineage(org, vid, "environment") or {}).get("environment_snapshot") or {}
    files = []
    if env.get("packages"):
        conda = [p for p in env["packages"] if p.get("channel") != "pip"]
        pip = [p for p in env["packages"] if p.get("channel") == "pip"]
        y = [f"name: {env.get('environment_name') or stem}", "channels:", "  - conda-forge", "dependencies:"]
        if env.get("python_version"):
            y.append(f"  - python={env['python_version']}")
        y += [f"  - {p['name']}={p['version']}" for p in conda if p.get("name") and p.get("name") != "python"]
        if pip:
            y.append("  - pip")
            y.append("  - pip:")
            y += [f"      - {p['name']}=={p['version']}" for p in pip if p.get("name")]
        files.append(("environment.yml", ("\n".join(y) + "\n").encode()))
    if kind == "script":
        code = L.get("code") or ""
        names = {}
        for i in (L.get("dependency_mappings") or {}).get("inputs") or []:
            if not isinstance(i, dict) or not i.get("version_id"):
                continue
            ap = artifact_path(o, i["version_id"])
            if ap and os.path.isfile(ap.get("path") or ""):
                fn = _safe_name(i.get("filename") or ap.get("filename"), i["version_id"][:8])
                if os.path.getsize(ap["path"]) <= 500 * 1024 * 1024 and f"inputs/{fn}" not in [f[0] for f in files]:
                    files.append((f"inputs/{fn}", ap["path"]))
                names[i["version_id"]] = f"inputs/{fn}"
        code = re.sub(r"\{\{artifact:([a-f0-9-]{36})\}\}", lambda m: names.get(m.group(1), "artifact-" + m.group(1)[:8]), code, flags=re.I)
        files.insert(0, (stem + ext, code.encode()))
        files.append(("README.txt", ("Reconstructed by Claude from the recorded run that made " + L["filename"] + " (version " + str(L["version_number"]) + ").\n"
                                     "A model may have rewritten this code; it runs outside any sandbox, with your full access. Read it before running it.\n").encode()))
        return stem + "_script.zip", files
    cells = _lineage_cells(c, json.loads(c.execute("select cell_sources from artifact_versions where id=?", (v,)).fetchone()[0] or "[]"), with_out=True)
    nb_cells = []
    for x in cells:
        src = x.get("source")
        if not isinstance(src, str):
            continue
        lg = (x.get("language") or "python").lower()
        if lg in ("bash", "sh", "shell"):
            src = "%%bash\n" + src
        elif lg == "r":
            src = "%%R\n" + src
        outs = []
        if x.get("stdout"):
            outs.append({"output_type": "stream", "name": "stdout", "text": str(x["stdout"]).splitlines(True)})
        if x.get("stderr"):
            outs.append({"output_type": "stream", "name": "stderr", "text": str(x["stderr"]).splitlines(True)})
        nb_cells.append({"cell_type": "code", "execution_count": None, "metadata": {"cell_index": x.get("cell_index")},
                         "outputs": outs, "source": src.splitlines(True)})
    nb = {"nbformat": 4, "nbformat_minor": 5, "metadata": {"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"}},
          "cells": nb_cells}
    files.insert(0, (stem + ".ipynb", json.dumps(nb, ensure_ascii=False, indent=1).encode()))
    return stem + "_notebook.zip", files


def version_checks(org, vid):
    """The reviewer's checks on one file version (Claude Science's Review tab)."""
    o, v = resolve_version(org, vid)
    try:
        rows = conn(o).execute("select id, claim, verdict, severity, evidence, rebuttal, reviewer_idx, reviewer_model,"
                               " reviewer_frame_id, reviewer_kind, source_ref, resolution, status, created_at"
                               " from verification_checks where artifact_version_id=?", (v,)).fetchall()
    except Exception:
        return []
    out = []
    for r in rows:
        d = dict(r)
        d["source_ref"] = _jsonish(d.get("source_ref")) or {}
        d["resolution"] = _jsonish(d.get("resolution"))
        out.append(d)
    return out


def project_name_index(org, project, names):
    """Claude Science's document file map (listProjectArtifactIndex): a `name` in a markdown document shows as a file
    chip when its last path part names a file of the project (exactly, or ignoring case). Returns {name: [id, vid]}."""
    out = {}
    names = [n for n in (names or []) if isinstance(n, str) and 0 < len(n) <= 300][:400]
    if not project or not names:
        return out
    def base(n):
        b = n.split("/")[-1].split("?")[0] or n
        try:
            from urllib.parse import unquote
            b = unquote(b)
        except Exception:
            pass
        return b
    want = {}
    for n in names:
        for k in (n, base(n), n[2:] if n.startswith("./") else n[1:] if n.startswith("/") else n):
            want.setdefault(k, n); want.setdefault(k.lower(), n)
    keys = list(want)
    try:
        c = conn(org)
        found = {}
        for i in range(0, len(keys), 300):
            chunk = keys[i:i + 300]
            q = ",".join("?" * len(chunk))
            for r in c.execute(
                    f"select id, filename, latest_version_id from artifacts where project_id=? and latest_version_id is not null "
                    f"and coalesce(is_ephemeral,0)=0 and (filename in ({q}) or lower(filename) in ({q})) order by created_at desc",
                    [project] + chunk + chunk):
                for k in (r["filename"], r["filename"].lower()):
                    if k in want and want[k] not in found:
                        found[want[k]] = [r["id"], r["latest_version_id"]]
        out = found
    except Exception:
        return {}
    return out


def artifact_info(org, vid, name=None, root=None):
    _o, _v = resolve_version(org, vid, name, root)
    if _v:
        vid = _v
    for o in _orgs_first(org):
        try:
            d = _artifact_info1(o, vid)
        except Exception:
            d = None
        if d:
            if o != org:
                d["from_org"] = o
            return d
    return None


def _artifact_info1(org, vid):
    c = conn(org)
    v = c.execute("select v.*, a.filename, a.root_frame_id, a.is_user_upload, a.project_id, f.name as session_name "
                  "from artifact_versions v join artifacts a on a.id=v.artifact_id "
                  "left join frames f on f.id=a.root_frame_id where v.id=?", (vid,)).fetchone()
    if not v:
        return None
    d = {k: v[k] for k in ("id", "artifact_id", "version_number", "content_type", "size_bytes", "created_at",
                           "language", "filename", "root_frame_id", "session_name", "is_user_upload",
                           "code_description", "extracted_code", "producing_cell_id", "project_id")}
    d["versions"] = [dict(x) for x in c.execute(
        "select id, version_number, created_at, size_bytes from artifact_versions where artifact_id=? "
        "and (coalesce(is_intermediate,0)=0 or id=?) order by version_number desc", (v["artifact_id"], v["id"]))]
    # Claude Science's version stepper walks every version, drafts included (listArtifactVersions)
    d["all_versions"] = [dict(x) for x in c.execute(
        "select id, version_number, created_at, size_bytes, parent_version_id, coalesce(is_intermediate,0) as is_intermediate "
        "from artifact_versions where artifact_id=? order by version_number desc", (v["artifact_id"],))]
    cur = c.execute("select latest_version_id from artifacts where id=?", (v["artifact_id"],)).fetchone()
    d["current_vid"] = cur[0] if cur else None
    sp = v["storage_path"] or ""
    if sp.startswith("~") or sp.startswith("/"):
        d["ref_host_path"] = os.path.expanduser(sp)      # a file Claude Science reads in place from your own folders
    cell = None
    if v["producing_cell_id"]:
        e = None
        for o in _orgs_first(org):           # cells of copied sessions may have stayed in the other account
            try:
                e = conn(o).execute("select id, frame_id, cell_index, conda_env, language, exit_status, source, stdout, stderr, created_at "
                                    "from execution_log where id=?", (v["producing_cell_id"],)).fetchone()
                if not e:
                    r2 = conn(o).execute("select execution_log_id as id, frame_id, cell_index, language, exit_status, source "
                                         "from cell_source_log where execution_log_id=?", (v["producing_cell_id"],)).fetchone()
                    if r2:
                        e = dict(r2); e.update(conda_env="", stdout="", stderr="", created_at=None)
            except Exception:
                e = None
            if e:
                break
        if e:
            cell = dict(e)
            for k in ("source", "stdout", "stderr"):
                cell[k] = (cell[k] or "")[:20000]
    d["cell"] = cell
    return d


def recent_artifacts(org, q=None, ftype=None, limit=120, offset=0):
    sql = ("select v.id as version_id, a.filename, v.content_type, v.size_bytes, v.created_at, a.is_user_upload, "
           "a.root_frame_id, f.name as session_name, p.name as project_name "
           "from artifacts a join artifact_versions v on v.id=a.latest_version_id "
           "left join frames f on f.id=a.root_frame_id left join projects p on p.id=f.project_id "
           "where coalesce(f.is_hidden,0)=0 and coalesce(f.conversation_type,'')!='uploads' and a.filename not glob 'plan_*.json'")
    args = []
    if q:
        sql += " and a.filename like ?"; args.append(f"%{q}%")
    if ftype == "img":
        sql += " and (v.content_type like 'image/%' or a.filename like '%.pdf')"
    elif ftype == "table":
        sql += " and (a.filename like '%.csv' or a.filename like '%.tsv' or a.filename like '%.xlsx' or a.filename like '%.parquet' or a.filename like '%.h5ad')"
    elif ftype == "doc":
        sql += " and (a.filename like '%.md' or a.filename like '%.docx' or a.filename like '%.html' or a.filename like '%.txt' or a.filename like '%.pptx')"
    elif ftype == "code":
        sql += " and (a.filename like '%.py' or a.filename like '%.r' or a.filename like '%.R' or a.filename like '%.sh' or a.filename like '%.ipynb')"
    elif ftype == "upload":
        sql += " and a.is_user_upload=1"
    sql += " order by v.created_at desc limit ? offset ?"
    return [dict(r) for r in conn(org).execute(sql, args + [limit, offset])]


def memory_categories(org):
    c = conn(org)
    about = c.execute("select count(*) from memories where superseded_by is null and subject_project_id is null "
                      "and subject_artifact_id is null and subject_frame_id is null").fetchone()[0]
    projs = [dict(r) for r in c.execute(
        "select m.subject_project_id as id, p.name, count(*) as n from memories m left join projects p on p.id=m.subject_project_id "
        "where m.superseded_by is null and m.subject_project_id is not null group by 1 order by 3 desc")]
    return {"about": about, "projects": projs}


def sys_stats():
    import shutil
    du = shutil.disk_usage(os.path.expanduser("~"))
    try:
        import psutil
        vm = psutil.virtual_memory()
        busy = sum(psutil.cpu_percent(interval=0.2, percpu=True)) / 100
        return {"mem_total": vm.total, "mem_used": vm.total - vm.available, "cores": psutil.cpu_count(),
                "busy": round(busy, 1), "disk_free": du.free, "disk_total": du.total, "kernels": []}
    except ImportError:
        import sdplat
        total, used = sdplat.mem_total()
        cores = os.cpu_count() or 1
        return {"mem_total": total, "mem_used": used, "cores": cores, "busy": sdplat.load_avg(cores),
                "disk_free": du.free, "disk_total": du.total, "kernels": []}


_GOAL_RE = __import__("re").compile(r"^goal_(?:[a-z0-9-]{1,24}_)?[a-f0-9]{8}_[a-f0-9]{8}\.html$")


def _pal_hidden(fn, inter, prio):
    """Artifacts Claude Science keeps out of its palette and counts (plans, goal pages, intermediates)."""
    fn = fn or ""
    return (bool(inter) or fn == "plan.json" or (fn.startswith("plan_") and fn.endswith(".json"))
            or bool(_GOAL_RE.match(fn)) or prio == "user_hidden")


def palette(org, project=None):
    """What the ⌘K palette lists, chosen the way Claude Science's palette chooses it.

    Every project contributes its 100 newest visible artifacts (by first creation); that batch
    is also what the dashboard's "N artifacts" counts use. With a project, that project's
    artifacts are listed in full instead, and its counts cover all of them."""
    c = conn(org)
    h = home(org)
    projs = [{"id": p["id"], "name": p["name"] or "Untitled project", "last_active": p["last_active"],
              "example": p["example"], "description": (p.get("description") or "")[:512]} for p in h["projects"]]
    pname = {p["id"]: p["name"] for p in projs}
    sess = [dict(r) for r in c.execute(
        "select id, name, task_summary, project_id, created_at, updated_at from frames "
        "where parent_frame_id is null and coalesce(is_hidden,0)=0 and coalesce(conversation_type,'')!='uploads'")]
    sess = apply_overlay(org, [s for s in sess if s["id"] not in LEGACY_EXAMPLES])
    titles = {s["id"]: (s["name"] or s["task_summary"] or "Untitled session") for s in sess}
    asql = ("select a.id, a.filename, a.project_id, a.root_frame_id, a.priority, v.id as version_id, "
            "v.content_type, v.created_at, coalesce(v.is_intermediate,0) as inter "
            "from artifacts a join artifact_versions v on v.id=a.latest_version_id where a.project_id=? "
            "order by a.created_at desc")
    arts, counts = [], {}
    for pid in [p["id"] for p in projs]:
        rows = [r for r in c.execute(asql, (pid,)) if not _pal_hidden(r["filename"], r["inter"], r["priority"])]
        full = pid == project
        if not full:
            rows = rows[:100]
        for r in rows:
            counts[r["root_frame_id"]] = counts.get(r["root_frame_id"], 0) + 1
        rows.sort(key=lambda r: -(r["created_at"] or 0))
        for r in (rows if full else rows[:2000]):
            arts.append({"id": r["id"], "version_id": r["version_id"], "filename": r["filename"],
                         "content_type": r["content_type"] or "", "created_at": r["created_at"],
                         "root": r["root_frame_id"], "session": titles.get(r["root_frame_id"]) or "",
                         "project_id": pid, "project": pname.get(pid) or "Untitled project"})
    out_s = [{"id": s["id"], "title": titles[s["id"]], "project_id": s["project_id"],
              "project": pname.get(s["project_id"]) or "Other project",
              "updated_at": s["updated_at"] or s["created_at"], "count": counts.get(s["id"], 0),
              "summary": s.get("task_summary") or ""} for s in sess]
    out_s.sort(key=lambda s: -(s["updated_at"] or 0))
    arts.sort(key=lambda a: -(a["created_at"] or 0))
    return {"projects": projs, "sessions": out_s, "artifacts": arts,
            "project": {"id": project, "name": pname.get(project) or "Untitled project",
                        # Claude Science shows the "Searching in" chip only for a project that has a name
                        "named": any(p["id"] == project and p.get("name") for p in h["projects"])} if project else None}


def notebook_records(org, root, limit=500):
    """What Claude Science's kernel notebook loads: the session's first `limit` executed cells (all agents), oldest first."""
    ids = _frame_ids(org, root)
    root = resolve_frame(org, root)
    ph = ",".join("?" * len(ids))
    c = conn(org)
    total = c.execute(f"select count(*) from execution_log where frame_id in ({ph})", ids).fetchone()[0]
    rows = c.execute(
        f"""select e.id, e.frame_id, e.cell_index, e.kernel_id, e.kernel_kind, e.conda_env, e.language, e.origin, e.exit_status,
                   e.error_lineno, e.source, e.stdout, e.stderr, e.files_written, e.created_at, f.agent_name, f.delegate_name
            from execution_log e left join frames f on f.id = e.frame_id
            where e.frame_id in ({ph}) order by e.created_at, e.rowid limit ?""", ids + [limit]).fetchall()
    out = []
    for r in rows:
        d = dict(r)
        for k, n in (("source", 200000), ("stdout", 20000), ("stderr", 20000)):
            v = d.get(k) or ""
            d[k] = v[:n]
        try:
            d["files_written"] = [{"path": f["path"], "preview_sha256": f.get("preview_sha256") if re.fullmatch(r"[0-9a-f]{64}", str(f.get("preview_sha256") or "")) else None,
                                   "preview_content_type": f.get("preview_content_type") or None}
                                  for f in json.loads(d["files_written"] or "[]") if isinstance(f, dict) and isinstance(f.get("path"), str) and f.get("path")]
        except Exception:
            d["files_written"] = []
        d["is_root"] = d["frame_id"] == root
        out.append(d)
    return {"root": root, "total": total, "limit": limit, "truncated": total > limit, "records": out}
