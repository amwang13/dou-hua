"""Local memory store linked to Claude Science's memories.

Claude Science's own memories (~/.claude-science/.../operon-cli.db) are read-only. New memories made in
this app live in WS/memories.db with the same shape (body '【title】…', project, source session, evidence).
When a new memory replaces an old Claude Science memory, the link is recorded here (cs_override), so the
old one stops being shown or loaded, without touching Claude Science's database.

CLI (for Claude):  python3 tools/mem.py search "words" [--project ID] [--session ID] [--limit 20]
                   python3 tools/mem.py add "【title】content" --scope project|user|session [--evidence stated]
                   python3 tools/mem.py replace OLD_ID "【title】new content"
                   python3 tools/mem.py show ID
"""
import json
import os
import re
import secrets
import sqlite3
import subprocess
import sys
import threading
import time

APP = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, APP)
import cs  # noqa: E402

WS = os.environ.get("CSV_HOME") or os.path.join(APP, "workspace")
DB = os.path.join(WS, "memories.db")
_lock = threading.Lock()
LAST = {}          # key -> {"at", "added": [...], "replaced": n, "error"}


def db():
    c = sqlite3.connect(DB, timeout=10)
    c.row_factory = sqlite3.Row
    c.executescript("""
    create table if not exists mem(id text primary key, org text, body text not null, scope text not null default 'project',
        project_id text, session_key text, evidence text not null default 'observed', origin text not null default 'extractor',
        supersedes text, superseded_by text, created_at integer not null, updated_at integer not null);
    create table if not exists cs_override(org text, cs_id text, superseded_by text, hidden integer default 0, at integer,
        primary key(org, cs_id));
    create index if not exists mem_proj on mem(org, project_id);
    create index if not exists mem_sess on mem(session_key);
    """)
    return c


def _now():
    return int(time.time() * 1000)


def _overrides(org):
    return {r["cs_id"]: dict(r) for r in db().execute("select * from cs_override where org=?", (org,))}


def _proj_names(org):
    try:
        return {r[0]: r[1] for r in cs.conn(org).execute("select id, name from projects")}
    except Exception:
        return {}


def _local_rows(org, q=None, project=None, session=None, evidence=None):
    sql = "select * from mem where org=? and superseded_by is null"
    a = [org]
    if q:
        for w in q.split():
            sql += " and body like ?"; a.append(f"%{w}%")
    if project == "about":
        sql += " and scope='user'"
    elif project == "__local":
        sql += " and scope!='user' and project_id is null"
    elif project:
        sql += " and project_id=?"; a.append(project)
    if session:
        sql += " and session_key=?"; a.append(session)
    if evidence:
        sql += " and evidence=?"; a.append(evidence)
    rows = [dict(r) for r in db().execute(sql + " order by created_at desc", a)]
    names = _proj_names(org)
    ls = {}
    try:
        import features
        ls = {x["id"]: x.get("name") for x in features.local_sessions()}
    except Exception:
        pass
    sess_names = {}
    for r in rows:
        r["source"] = "local"
        r["subject_project_id"] = r["project_id"]
        r["project_name"] = names.get(r["project_id"]) if r["project_id"] else None
        r["source_frame_id"] = r["session_key"]
        sk = r["session_key"] or ""
        if sk.startswith("L-"):
            r["session_name"] = ls.get(sk)
        elif sk:
            if sk not in sess_names:
                try:
                    sess_names[sk] = cs.conn(org).execute("select name from frames where id=?", (sk,)).fetchone()[0]
                except Exception:
                    sess_names[sk] = None
            r["session_name"] = sess_names[sk]
        r["replaces"] = [x for x in (r.get("supersedes") or "").split(",") if x]
    return rows


def list_memories(org, q=None, project=None, session=None, evidence=None, limit=100, offset=0):
    """Claude Science memories (minus those replaced/hidden here) merged with local ones, newest first."""
    local = _local_rows(org, q, project, session, evidence)
    ov = _overrides(org)
    csr = {"total": 0, "items": []}
    if org and cs.list_orgs():
        try:
            if (session and session.startswith("L-")) or project == "__local":
                csr = {"total": 0, "items": []}
            else:
                csr = cs.list_memories(org, q, project, session, evidence, limit + offset + len(ov), 0)
        except Exception:
            pass
    items = []
    for m in csr["items"]:
        if m["id"] in ov:
            continue
        m["source"] = "claude-science"
        items.append(m)
    hidden_here = sum(1 for m in csr["items"] if m["id"] in ov)
    allm = sorted(local + items, key=lambda m: -(m.get("created_at") or 0))
    return {"total": max(0, csr["total"] - hidden_here) + len(local), "local": len(local),
            "items": allm[offset:offset + limit]}


def categories(org):
    base = cs.memory_categories(org) if org and cs.list_orgs() else {"about": 0, "projects": []}
    c = db()
    ov = [r["cs_id"] for r in c.execute("select cs_id from cs_override where org=?", (org,))]
    if ov and org:
        try:
            cc = cs.conn(org)
            for pid, n in cc.execute(f"select coalesce(subject_project_id,'about'), count(*) from memories where superseded_by is null and id in ({','.join('?'*len(ov))}) group by 1", ov):
                if pid == "about":
                    base["about"] -= n
                for p in base["projects"]:
                    if p["id"] == pid:
                        p["n"] -= n
        except Exception:
            pass
    base["about"] += c.execute("select count(*) from mem where org=? and superseded_by is null and scope='user'", (org,)).fetchone()[0]
    names = _proj_names(org)
    for pid, n in c.execute("select project_id, count(*) from mem where org=? and superseded_by is null and scope!='user' and project_id is not null group by 1", (org,)):
        p = next((x for x in base["projects"] if x["id"] == pid), None)
        if p:
            p["n"] += n
        else:
            base["projects"].append({"id": pid, "name": names.get(pid), "n": n})
    ns = c.execute("select count(*) from mem where org=? and superseded_by is null and scope!='user' and project_id is null", (org,)).fetchone()[0]
    if ns:
        base["projects"].append({"id": "__local", "name": "New sessions (no project)", "n": ns})
    return base


def add(org, body, scope="project", project_id=None, session_key=None, evidence="observed", origin="extractor", replaces=()):
    body = (body or "").strip()
    if not body:
        raise ValueError("empty memory")
    if scope not in ("user", "project", "session"):
        scope = "project"
    if evidence not in ("stated", "observed", "inferred"):
        evidence = "observed"
    mid = "lmem_" + secrets.token_hex(6)
    now = _now()
    with _lock:
        c = db()
        c.execute("insert into mem(id, org, body, scope, project_id, session_key, evidence, origin, supersedes, created_at, updated_at) values (?,?,?,?,?,?,?,?,?,?,?)",
                  (mid, org, body, scope, None if scope == "user" else project_id, session_key, evidence, origin, ",".join(replaces), now, now))
        for old in replaces:
            if old.startswith("lmem_"):
                c.execute("update mem set superseded_by=?, updated_at=? where id=? and superseded_by is null", (mid, now, old))
            elif old:
                c.execute("insert or replace into cs_override(org, cs_id, superseded_by, hidden, at) values (?,?,?,0,?)", (org, old, mid, now))
        c.commit()
    return mid


def edit(mid, body):
    with _lock:
        c = db(); c.execute("update mem set body=?, updated_at=?, origin='user' where id=?", (body.strip(), _now(), mid)); c.commit()


def delete(org, mid, restore=True):
    """Local memory: delete it. Claude Science memory: hide it in this app (its database is never changed).
    restore=False (the Memory screen's Delete): what the note replaced stays gone too, as in Claude Science."""
    with _lock:
        c = db()
        if mid.startswith("lmem_"):
            row = c.execute("select supersedes from mem where id=?", (mid,)).fetchone()
            c.execute("delete from mem where id=?", (mid,))
            if not restore:
                for old in ((row["supersedes"] if row else "") or "").split(","):
                    if old.startswith("lmem_"):
                        c.execute("delete from mem where id=? and superseded_by=?", (old, mid))
                    elif old:
                        c.execute("update cs_override set superseded_by=null, hidden=1, at=? where org=? and cs_id=? and superseded_by=?",
                                  (_now(), org, old, mid))
                c.commit()
                return
            # what it replaced comes back
            for old in ((row["supersedes"] if row else "") or "").split(","):
                if old.startswith("lmem_"):
                    c.execute("update mem set superseded_by=null where id=? and superseded_by=?", (old, mid))
                elif old:
                    c.execute("delete from cs_override where org=? and cs_id=? and superseded_by=?", (org, old, mid))
        else:
            c.execute("insert or replace into cs_override(org, cs_id, superseded_by, hidden, at) values (?,?,null,1,?)", (org, mid, _now()))
        c.commit()


def get(org, mid):
    if mid.startswith("lmem_"):
        r = db().execute("select * from mem where id=?", (mid,)).fetchone()
        return dict(r) if r else None
    r = cs.conn(org).execute("select id, body, evidence, subject_project_id, source_frame_id, created_at from memories where id=?", (mid,)).fetchone()
    return dict(r) if r else None


# ---------------------------------------------------------------- the Memory screen (laid out as Claude Science's)
# Entities as Claude Science names them: profile, project:<id>, session:<frame id>, artifact:<id>, category:<id>.
# Claude Science's rows are read in place; edits become a local note that replaces the old one (cs_override).
MAX_CATS = 10
_migrated = set()


def _db2():
    c = db()
    if DB not in _migrated:
        c.executescript("""
        create table if not exists cat(id text not null, org text not null, name text, guidance text, auto_recall integer default 1,
            deleted integer default 0, created_at integer, updated_at integer, primary key(org, id));
        """)
        cols = {r[1] for r in c.execute("pragma table_info(mem)")}
        for col in ("category_id", "artifact_id"):
            if col not in cols:
                c.execute(f"alter table mem add column {col} text")
        c.commit()
        _migrated.add(DB)
    return c


def _cs_ok(org):
    try:
        return bool(org and cs.list_orgs())
    except Exception:
        return False


def mem_categories(org):
    """Claude Science's categories (read in place, overlaid by edits made here) plus ones made here."""
    c = _db2()
    loc = {r["id"]: dict(r) for r in c.execute("select * from cat where org=?", (org,))}
    out = {}
    if _cs_ok(org):
        try:
            for r in cs.conn(org).execute("select id, name, guidance, auto_recall, created_at from memory_categories"):
                d = {"id": r["id"], "name": r["name"], "guidance": r["guidance"] or "", "auto_recall": bool(r["auto_recall"]),
                     "created_at": r["created_at"], "source": "claude-science"}
                o = loc.get(r["id"])
                if o:
                    if o["deleted"]:
                        continue
                    d.update(name=o["name"] or d["name"], guidance=o["guidance"] if o["guidance"] is not None else d["guidance"],
                             auto_recall=bool(o["auto_recall"]))
                out[r["id"]] = d
        except Exception:
            pass
    for i, o in loc.items():
        if i in out or o["deleted"] or not i.startswith("lcat_"):
            continue
        out[i] = {"id": i, "name": o["name"], "guidance": o["guidance"] or "", "auto_recall": bool(o["auto_recall"]),
                  "created_at": o["created_at"], "source": "local"}
    return sorted(out.values(), key=lambda d: d["created_at"] or 0)


def _all_rows(org):
    """Every live note, Claude Science's and this app's, as (id, body, origin, source, updated, created, pid, fid, aid, cat)."""
    ov = _overrides(org)
    cats = {x["id"] for x in mem_categories(org)}
    rows = []
    if _cs_ok(org):
        try:
            for r in cs.conn(org).execute(
                    "select id, body, origin, updated_at, created_at, subject_project_id, subject_frame_id, subject_artifact_id, "
                    "category_id from memories where superseded_by is null"):
                if r["id"] in ov:
                    continue
                rows.append({"i": len(rows), "id": r["id"], "body": r["body"], "origin": r["origin"] or "", "source": "claude-science",
                             "updated_at": r["updated_at"] or r["created_at"] or 0, "created_at": r["created_at"] or 0,
                             "pid": r["subject_project_id"], "fid": r["subject_frame_id"], "aid": r["subject_artifact_id"],
                             "cat": r["category_id"] if r["category_id"] in cats else None})
        except Exception:
            pass
    for r in _db2().execute("select * from mem where org=? and superseded_by is null", (org,)):
        sc = r["scope"]
        rows.append({"i": len(rows), "id": r["id"], "body": r["body"], "origin": r["origin"] or "", "source": "local",
                     "updated_at": r["updated_at"] or 0, "created_at": r["created_at"] or 0,
                     "pid": None if sc == "user" else r["project_id"], "fid": r["session_key"] if sc == "session" else None,
                     "aid": r["artifact_id"] if sc == "project" else None,
                     "cat": r["category_id"] if r["category_id"] in cats else None, "_proj": r["project_id"]})
    return rows


def _entity(r):
    if r["fid"]:
        return "session:" + r["fid"]
    if r["aid"]:
        return "artifact:" + r["aid"]
    if r["pid"]:
        return "project:" + r["pid"]
    return "profile"


def _labels(org):
    names, frames, arts = {}, {}, {}
    if _cs_ok(org):
        try:
            c = cs.conn(org)
            names = {r[0]: r[1] for r in c.execute("select id, name from projects")}
            frames = {r[0]: (r[1], r[2]) for r in c.execute("select id, name, project_id from frames where parent_frame_id is null")}
            arts = {r[0]: (r[1], r[2]) for r in c.execute("select id, filename, project_id from artifacts")}
        except Exception:
            pass
    try:
        import features
        for s in features.local_sessions():
            frames[s["id"]] = (s.get("name"), s.get("project_id"))
    except Exception:
        pass
    return names, frames, arts


def tree(org):
    """What Claude Science's Memory sidebar lists: About you, categories, and projects (newest first) with the
    conversations and files that have notes of their own."""
    rows = _all_rows(org)
    names, frames, arts = _labels(org)
    cats = mem_categories(org)
    ccount = {}
    profile, total_user = 0, 0
    projs = {}

    def P(pid):
        if pid not in projs:
            projs[pid] = {"pid": pid, "label": names.get(pid) or ("project:" + pid), "count": 0, "newest": 0,
                          "sessions": {}, "artifacts": {}}
        return projs[pid]

    for r in rows:
        total_user += 1
        if r["cat"]:
            ccount[r["cat"]] = ccount.get(r["cat"], 0) + 1
        if r["fid"]:
            nm, pid = frames.get(r["fid"], (None, r.get("_proj")))
            pid = pid or r.get("_proj") or "__none"
            p = P(pid); s = p["sessions"].setdefault(r["fid"], {"frame_id": r["fid"], "label": nm or "Conversation", "row_count": 0, "newest": 0})
            s["row_count"] += 1; s["newest"] = max(s["newest"], r["updated_at"])
        elif r["aid"]:
            fn, pid = arts.get(r["aid"], (None, r["pid"]))
            pid = r["pid"] or pid
            if not pid:
                continue
            p = P(pid); a = p["artifacts"].setdefault(r["aid"], {"aid": r["aid"], "label": fn or "Artifact", "row_count": 0})
            a["row_count"] += 1
        elif r["pid"]:
            p = P(r["pid"]); p["count"] += 1; p["newest"] = max(p["newest"], r["updated_at"])
        elif not r["cat"]:
            profile += 1
    out = []
    for p in projs.values():
        ss = sorted(p["sessions"].values(), key=lambda s: -s["newest"])
        newest = max([p["newest"]] + [s["newest"] for s in ss[:1]])
        if p["pid"] == "__none":
            p["label"] = "Other conversations"
        out.append({"pid": p["pid"], "label": p["label"], "count": p["count"], "newest": newest,
                    "sessions": ss, "artifacts": sorted(p["artifacts"].values(), key=lambda a: a["label"].lower())})
    out.sort(key=lambda p: -p["newest"])
    for c in cats:
        c["row_count"] = ccount.get(c["id"], 0)
    return {"profile": profile, "categories": cats, "projects": out, "total": total_user, "max_categories": MAX_CATS}


def entity_rows(org, entity, limit=400, offset=0):
    rows = _all_rows(org)
    if entity.startswith("category:"):
        k = entity[9:]; sel = [r for r in rows if r["cat"] == k]
    elif entity == "profile":
        sel = [r for r in rows if _entity(r) == "profile" and not r["cat"]]
    else:
        sel = [r for r in rows if _entity(r) == entity]
    sel.sort(key=lambda r: (-r["updated_at"], -r["i"]))
    return {"total": len(sel), "items": [_pub(r) for r in sel[offset:offset + limit]]}


def _pub(r):
    return {k: r[k] for k in ("id", "body", "origin", "source", "updated_at", "created_at", "cat")} | {"entity": _entity(r)}


def search_rows(org, q, limit=200):
    toks = [t.lower() for t in q.split() if t]
    if not toks:
        return []
    names, frames, arts = _labels(org)
    cats = {c["id"]: c["name"] for c in mem_categories(org)}
    hits = [r for r in _all_rows(org) if all(t in (r["body"] or "").lower() for t in toks)]
    # as Claude Science orders them: About you, projects (sidebar order), files, conversations;
    # inside each, more matches first, then the newest
    porder = {p["pid"]: i for i, p in enumerate(tree(org)["projects"])}

    def grp(r):
        if r["fid"]:
            return (3, 0)
        if r["aid"]:
            return (2, 0)
        if r["pid"]:
            return (1, porder.get(r["pid"], 999))
        return (0, 0)
    hits.sort(key=lambda r: (grp(r), -sum((r["body"] or "").lower().count(t) for t in toks), -r["i"]))
    out = []
    for r in hits[:limit]:
        d = _pub(r); e = d["entity"]
        if r["cat"]:
            d["badge"] = cats.get(r["cat"]); d["nav"] = "category:" + r["cat"]
        elif e == "profile":
            d["badge"] = "About you"; d["nav"] = "profile"
        elif e.startswith("project:"):
            d["badge"] = names.get(r["pid"]) or e; d["nav"] = e
        elif e.startswith("session:"):
            nm, pid = frames.get(r["fid"], (None, r.get("_proj"))); d["badge"] = nm or "Conversation"; d["nav"] = e; d["pid"] = pid or r.get("_proj")
        else:
            fn, pid = arts.get(r["aid"], (None, r["pid"])); d["badge"] = fn or "Artifact"; d["nav"] = e; d["pid"] = r["pid"] or pid
        out.append(d)
    return out


def add_entity(org, body, entity="profile", category=None):
    """A note written by the person on the Memory screen (origin 'user')."""
    body = (body or "").strip()
    if not body:
        raise ValueError("empty memory")
    scope, pid, aid = "user", None, None
    if entity.startswith("project:"):
        scope, pid = "project", entity[8:]
    elif entity.startswith("artifact:"):
        scope, aid = "project", entity[9:]
        _n, _f, arts = _labels(org); pid = (arts.get(aid) or (None, None))[1]
    mid = add(org, body, scope, pid, None, "stated", "user")
    with _lock:
        c = _db2(); c.execute("update mem set category_id=?, artifact_id=? where id=?", (category, aid, mid)); c.commit()
    return mid


def edit_any(org, mid, body):
    """Local note: edit it. Claude Science note: a local note with the new text replaces it (its database is never changed)."""
    body = (body or "").strip()
    if not body:
        raise ValueError("empty memory")
    if mid.startswith("lmem_"):
        edit(mid, body); return mid
    r = cs.conn(org).execute("select subject_project_id p, subject_frame_id f, subject_artifact_id a, category_id k, evidence "
                             "from memories where id=?", (mid,)).fetchone()
    if not r:
        raise ValueError("no such memory")
    scope = "session" if r["f"] else "project" if (r["p"] or r["a"]) else "user"
    new = add(org, body, scope, r["p"], r["f"], r["evidence"] or "stated", "user", [mid])
    with _lock:
        c = _db2(); c.execute("update mem set category_id=?, artifact_id=? where id=?", (r["k"], r["a"], new)); c.commit()
    return new


def clear_all(org):
    """Every note is gone from this app: its own are deleted, Claude Science's are hidden here (never changed there)."""
    ids = [r["id"] for r in _all_rows(org) if r["source"] == "claude-science"]
    now = _now()
    with _lock:
        c = _db2()
        c.execute("delete from mem where org=?", (org,))
        c.executemany("insert or replace into cs_override(org, cs_id, superseded_by, hidden, at) values (?,?,null,1,?)",
                      [(org, i, now) for i in ids])
        c.commit()
    return len(ids)


def save_category(org, name, guidance, auto_recall=True, cid=None):
    name, guidance = (name or "").strip(), (guidance or "").strip()
    if not name or not guidance:
        raise ValueError("A category needs a name and guidance")
    cats = mem_categories(org)
    if any(c["name"].lower() == name.lower() and c["id"] != cid for c in cats):
        raise ValueError(f"There is already a category called '{name}'")
    now = _now()
    with _lock:
        c = _db2()
        if not cid:
            if len(cats) >= MAX_CATS:
                raise ValueError(f"You can have at most {MAX_CATS} categories")
            cid = "lcat_" + secrets.token_hex(5)
            c.execute("insert into cat(id, org, name, guidance, auto_recall, deleted, created_at, updated_at) values (?,?,?,?,?,0,?,?)",
                      (cid, org, name, guidance, 1 if auto_recall else 0, now, now))
        else:
            c.execute("insert into cat(id, org, name, guidance, auto_recall, deleted, created_at, updated_at) values (?,?,?,?,?,0,?,?) "
                      "on conflict(org, id) do update set name=excluded.name, guidance=excluded.guidance, "
                      "auto_recall=excluded.auto_recall, updated_at=excluded.updated_at",
                      (cid, org, name, guidance, 1 if auto_recall else 0, now, now))
        c.commit()
    return cid


def set_auto_recall(org, cid, on):
    c0 = next((c for c in mem_categories(org) if c["id"] == cid), None)
    if c0:
        save_category(org, c0["name"], c0["guidance"] or c0["name"], on, cid)


def delete_category(org, cid, delete_notes=False):
    now = _now()
    notes = [r for r in _all_rows(org) if r["cat"] == cid]
    with _lock:
        c = _db2()
        c.execute("insert into cat(id, org, deleted, created_at, updated_at) values (?,?,1,?,?) "
                  "on conflict(org, id) do update set deleted=1, updated_at=excluded.updated_at", (cid, org, now, now))
        if delete_notes:
            c.execute("delete from mem where org=? and category_id=?", (org, cid))
            c.executemany("insert or replace into cs_override(org, cs_id, superseded_by, hidden, at) values (?,?,null,1,?)",
                          [(org, r["id"], now) for r in notes if r["source"] == "claude-science"])
        else:
            c.execute("update mem set category_id=null where org=? and category_id=?", (org, cid))
        c.commit()


# ---------------------------------------------------------------- loading into a conversation
def _clip(s, n=700):
    s = re.sub(r"\s+", " ", s or "").strip()
    return s if len(s) <= n else s[:n] + "…"


def context_block(org, key, project_id, budget=48000):
    """Memories to load when a session is (re)opened: about you, this session, then this project."""
    seen, parts, used = set(), [], 0

    def section(title, items, cap):
        nonlocal used
        lines = []
        for m in items:
            if m["id"] in seen or len(lines) >= cap:
                continue
            line = f"- [{m['id']}] ({m.get('evidence', '')}) {_clip(m['body'])}"
            if used + len(line) > budget:
                break
            seen.add(m["id"]); lines.append(line); used += len(line) + 1
        if lines:
            parts.append(f"### {title}\n" + "\n".join(lines))
        return len(lines)

    n_about = section("About the user", list_memories(org, project="about", limit=60)["items"], 60)
    n_sess = section("From this session", list_memories(org, session=key, limit=120)["items"], 120) if key else 0
    n_proj = 0
    if project_id:
        n_proj = section("From this project (most recent)", list_memories(org, project=project_id, limit=80)["items"], 80)
    try:  # categories set to auto-recall are loaded too, as Claude Science does
        for ct in mem_categories(org):
            if ct["auto_recall"]:
                n_proj += section(f"Category: {ct['name']} — {_clip(ct['guidance'], 200)}",
                                  entity_rows(org, "category:" + ct["id"], 40)["items"], 40)
    except Exception:
        pass
    try:
        cl = [f"- {c['name']}: {_clip(c['guidance'], 200)}" for c in mem_categories(org)]
        if cl:
            parts.append("### Memory categories (file a note in one with write_memory append[].category)\n" + "\n".join(cl))
    except Exception:
        pass
    if not parts:
        return "", 0
    head = ("## Memory (memories from earlier conversations; ids in brackets)\n"
            "These are already loaded — use them. Find more with the search_memory tool, or list a whole set with read_memory "
            "(entity user, project or session). Save what later conversations should know with write_memory: findings and numbers, "
            "decisions and why, where data and results live, methods that worked or failed, and anything the user asks you to "
            "remember (scope user for the person, project for this project, session for this conversation only). When a new "
            "finding updates a memory, replace it by id; delete one that turned out wrong.\n")
    return head + "\n\n".join(parts), n_about + n_sess + n_proj


# ---------------------------------------------------------------- automatic extraction after a turn
EXTRACT_PROMPT = """You maintain a research assistant's long-term memory. Read the conversation turn below and decide what is worth remembering for future sessions.

Remember only durable, specific facts that will matter later: findings and numbers, decisions and their reasons, where data/results live (paths, accession IDs, job IDs), parameters and methods that worked or failed, and the user's stated preferences or instructions. Do not save small talk, transient status, or things already in the existing memories unless the turn changes them.

Each memory: one self-contained statement in the conversation's language, formatted "【short title】content" (≤ 500 characters). Scope: "user" (about the person, applies everywhere), "project" (about this project's science/data), or "session" (only this conversation). Evidence: "stated" (the user said it), "observed" (seen in data/outputs), "inferred" (your conclusion).
If a new memory updates or contradicts an existing one, list that existing id in "replaces".

Existing memories (may be replaced):
{existing}

Conversation turn:
<turn>
{turn}
</turn>

Answer with JSON only: {{"memories": [{{"body": "…", "scope": "project", "evidence": "observed", "replaces": []}}]}} — an empty list if nothing is worth keeping."""


def _turn_text(transcript_events, prompt, maxc=24000):
    out = [f"USER: {prompt}"]
    for ev in transcript_events:
        if ev.get("type") == "assistant":
            for c in (ev.get("message") or {}).get("content") or []:
                if c.get("type") == "text" and c.get("text", "").strip():
                    out.append("ASSISTANT: " + c["text"].strip())
                elif c.get("type") == "tool_use":
                    inp = c.get("input") or {}
                    out.append("TOOL " + c.get("name", "") + ": " + _clip(json.dumps(inp, ensure_ascii=False), 400))
        elif ev.get("type") == "user":
            for c in (ev.get("message") or {}).get("content") or [] if isinstance((ev.get("message") or {}).get("content"), list) else []:
                if c.get("type") == "tool_result":
                    cc = c.get("content")
                    txt = cc if isinstance(cc, str) else " ".join(x.get("text", "") for x in (cc or []) if isinstance(x, dict))
                    out.append("RESULT: " + _clip(txt, 600))
    s = "\n".join(out)
    if len(s) > maxc:
        s = s[:4000] + "\n…\n" + s[-(maxc - 4000):]
    return s


def extract(org, key, project_id, prompt, events, claude_exe, model="claude-sonnet-5-5"):
    """Run in a background thread after a turn finishes."""
    st = {"at": _now(), "added": [], "replaced": 0, "running": True}
    LAST[key] = st
    try:
        turn = _turn_text(events, prompt)
        ex = list_memories(org, session=key, limit=60)["items"]
        if project_id:
            ex += [m for m in list_memories(org, project=project_id, limit=40)["items"] if m["id"] not in {e["id"] for e in ex}]
        ex += list_memories(org, project="about", limit=20)["items"]
        existing = "\n".join(f"[{m['id']}] {_clip(m['body'], 300)}" for m in ex) or "(none)"
        wd = os.path.join(WS, ".memx")
        os.makedirs(wd, exist_ok=True)
        r = subprocess.run([claude_exe, "-p", "--model", model, "--output-format", "json", "--max-turns", "1",
                            "--disallowedTools", "Bash,Edit,Write,Read,Glob,Grep,WebFetch,WebSearch,Task,NotebookEdit"],
                           input=EXTRACT_PROMPT.format(existing=existing, turn=turn), capture_output=True, text=True,
                           timeout=300, cwd=wd)
        res = json.loads(r.stdout or "{}").get("result") or ""
        m = re.search(r"\{.*\}", res, re.S)
        mems = (json.loads(m.group(0)) if m else {}).get("memories") or []
        valid = {e["id"] for e in ex}
        for x in mems[:12]:
            body = str(x.get("body") or "").strip()
            if not body:
                continue
            rep = [i for i in (x.get("replaces") or []) if i in valid]
            mid = add(org, body[:1200], x.get("scope", "project"), project_id, key, x.get("evidence", "observed"), "extractor", rep)
            st["added"].append({"id": mid, "body": body[:200]})
            st["replaced"] += len(rep)
    except Exception as e:
        st["error"] = str(e)[:300]
    st["running"] = False
    st["done_at"] = _now()


def extract_async(*a, **kw):
    threading.Thread(target=extract, args=a, kwargs=kw, daemon=True).start()


# ---------------------------------------------------------------- CLI for Claude
def _main():
    import argparse
    ap = argparse.ArgumentParser(prog="mem.py")
    sp = ap.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("search"); s.add_argument("q", nargs="?", default=""); s.add_argument("--project"); s.add_argument("--session"); s.add_argument("--limit", type=int, default=20)
    s = sp.add_parser("add"); s.add_argument("body"); s.add_argument("--scope", default="project"); s.add_argument("--evidence", default="stated"); s.add_argument("--project"); s.add_argument("--session")
    s = sp.add_parser("replace"); s.add_argument("old"); s.add_argument("body"); s.add_argument("--evidence", default="observed")
    s = sp.add_parser("show"); s.add_argument("id")
    a = ap.parse_args()
    org = os.environ.get("CSV_ORG") or cs.default_org()
    sess = getattr(a, "session", None) or os.environ.get("CSV_SESSION") or None
    proj = getattr(a, "project", None) or os.environ.get("CSV_PROJECT") or None
    if a.cmd == "search":
        r = list_memories(org, a.q or None, a.project, a.session, None, a.limit)
        print(f"{r['total']} matching (showing {len(r['items'])})")
        for m in r["items"]:
            print(f"[{m['id']}] {m.get('project_name') or ''} {m.get('session_name') or ''} ({m.get('evidence')}) {_clip(m['body'], 900)}")
    elif a.cmd == "add":
        print("saved", add(org, a.body, a.scope, proj, sess, a.evidence, "agent"))
    elif a.cmd == "replace":
        old = get(org, a.old)
        if not old:
            sys.exit("no such memory")
        scope = old.get("scope") or ("project" if old.get("subject_project_id") else "user")
        print("saved", add(org, a.body, scope, old.get("project_id") or old.get("subject_project_id") or proj, sess, a.evidence, "agent", [a.old]))
    elif a.cmd == "show":
        print(json.dumps(get(org, a.id), ensure_ascii=False, indent=1))


if __name__ == "__main__":
    _main()
