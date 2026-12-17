"""Background Claude Code runs, local sessions, skills and compute stats for the local app."""
import json
import os
import re
import shlex
import shutil
import subprocess
import sdplat as P
import sys
import tempfile
import threading
import time
import zipfile

import cs

APP = os.path.dirname(os.path.abspath(__file__))
WS = os.environ.get("CSV_HOME") or os.path.join(APP, "workspace")
SKILLS_DIR = os.path.join(WS, ".claude", "skills")
LOCAL = os.path.join(WS, ".local_sessions.json")
SKSTATE = os.path.join(WS, ".skills_state.json")
_lock = threading.Lock()


# ------------------------------------------------------------------ background runs
class Run:
    def __init__(self, rid, key, proc, title):
        self.rid, self.key, self.proc, self.title = rid, key, proc, title
        self.events, self.done, self.started = [], False, time.time()
        self.cond = threading.Condition()

    def push(self, ev):
        with self.cond:
            self.events.append(ev)
            self.cond.notify_all()

    def finish(self):
        with self.cond:
            self.done = True
            self.cond.notify_all()

    def follow(self, start=0):
        i = start
        while True:
            with self.cond:
                while i >= len(self.events) and not self.done:
                    self.cond.wait(15)
                    if i >= len(self.events) and not self.done:
                        yield None          # keep-alive tick
                chunk = self.events[i:]
                done = self.done
            for ev in chunk:
                yield ev
            i += len(chunk)
            if done and i >= len(self.events):
                return


RUNS = {}


def active_run(key):
    for r in RUNS.values():
        if r.key == key and not r.done:
            return r
    return None


def start_run(rid, key, proc, title, on_event):
    run = Run(rid, key, proc, title)
    RUNS[rid] = run

    def pump():
        try:
            for line in proc.stdout:
                if not line.strip():
                    continue
                try:
                    ev = json.loads(line)
                except Exception:
                    continue
                for out in on_event(ev):
                    run.push(out)
            proc.wait()
            if getattr(run, "stopped", False):
                run.push({"type": "stopped"})     # stopped on purpose (Stop, or a message sent while it worked): not an error
            elif proc.returncode and proc.returncode > 0:
                run.push({"type": "error", "text": (proc.stderr.read() or "")[-3000:] or f"exit {proc.returncode}"})
        except Exception as e:
            run.push({"type": "error", "text": f"{type(e).__name__}: {e}"})
        finally:
            run.push({"type": "done"})
            run.finish()
            # forget old finished runs
            for k in [k for k, r in RUNS.items() if r.done and time.time() - r.started > 3600]:
                RUNS.pop(k, None)

    threading.Thread(target=pump, daemon=True).start()
    return run


def stop_run(rid):
    r = RUNS.get(rid)
    if not r or r.done:
        return False
    r.stopped = True
    try:
        if P.IS_WIN:
            P.kill_tree(r.proc.pid)      # Claude Code and the commands it started
        else:
            r.proc.terminate()
    except Exception:
        pass
    return True


def proc_tree_stats():
    """Memory / CPU of every active Claude Code run and its children (the app's 'kernels')."""
    try:
        import psutil
    except ImportError:
        return []
    out = []
    for r in RUNS.values():
        if r.done:
            continue
        rss = cpu = 0.0
        n = 0
        try:
            p = psutil.Process(r.proc.pid)
            ps = [p] + p.children(recursive=True)
            for q in ps:
                try:
                    rss += q.memory_info().rss
                    cpu += q.cpu_percent(interval=None)
                    n += 1
                except Exception:
                    pass
        except Exception:
            continue
        out.append({"rid": r.rid, "key": r.key, "title": r.title, "rss": rss, "cpu": round(cpu / 100, 2),
                    "procs": n, "started": int(r.started * 1000)})
    return out


def cs_kernels():
    """Claude Science's own live kernels: python processes its daemon started in a session workspace (read from ps)."""
    if P.IS_WIN:
        return []
    try:
        txt = subprocess.run(["ps", "-axo", "pid=,ppid=,etime=,pcpu=,rss=,command="], capture_output=True, text=True, timeout=5).stdout
    except Exception:
        return []
    rows = []
    for line in txt.splitlines():
        parts = line.split(None, 5)
        if len(parts) < 6:
            continue
        pid, ppid, et, cpu, rss, cmd = parts
        m = re.search(r"/\.claude-science/orgs/([^/]+)/workspaces/([0-9a-f-]{36})/", cmd)
        if not m or "python" not in cmd:
            continue
        rows.append({"pid": int(pid), "org": m.group(1), "frame": m.group(2), "etime": et, "cpu": float(cpu) / 100,
                     "rss": int(rss) * 1024})
    return rows


# ------------------------------------------------------------------ local sessions
def local_sessions():
    try:
        return json.load(open(LOCAL))
    except Exception:
        return []


def _save_local(ss):
    tmp = LOCAL + ".tmp"
    json.dump(ss, open(tmp, "w"), ensure_ascii=False, indent=1)
    os.replace(tmp, LOCAL)


def local_get(lid):
    for s in local_sessions():
        if s["id"] == lid:
            return s
    return None


def local_upsert(lid, **kw):
    with _lock:
        ss = local_sessions()
        s = next((x for x in ss if x["id"] == lid), None)
        now = int(time.time() * 1000)
        if not s:
            s = {"id": lid, "name": "", "created_at": now, "updated_at": now}
            ss.append(s)
        for k, v in kw.items():
            if v is not None:
                s[k] = v
        s["updated_at"] = now
        _save_local(ss)
        return s


def local_delete(lid):
    with _lock:
        _save_local([s for s in local_sessions() if s["id"] != lid])


# ------------------------------------------------------------------ skills
FEATURED = [("alphafold2", "AlphaFold2"), ("artifact-emulator", "Artifact Emulator"), ("boltz", "Boltz"),
            ("borzoi", "Borzoi"), ("built-in-browser", "Built In Browser"), ("chai1", "Chai-1"),
            ("chrome-browser", "Chrome Browser"), ("computer-use", "Computer Use"), ("deep-research", "Deep Research"),
            ("diffdock", "DiffDock"), ("docs", "Docs"), ("fair-esm2", "ESM-2"), ("esmfold2", "ESMFold2"),
            ("evo2", "Evo 2"), ("google-workspace", "Google Workspace"), ("import-memory", "Import Memory"),
            ("indication-dossier", "Indication Dossier"), ("ligandmpnn", "LigandMPNN"),
            ("literature-review", "Literature Review"), ("morning", "Morning"), ("openfold3", "OpenFold3"),
            ("proteinmpnn", "ProteinMPNN"), ("scgpt", "scGPT"), ("scvi-tools", "scvi-tools"),
            ("solublempnn", "SolubleMPNN")]
# these exist in Claude Code itself (anthropic-skills plugin); not copied
CLAUDE_CODE_NATIVE = {"artifact-emulator", "built-in-browser", "chrome-browser", "computer-use", "deep-research",
                      "docs", "google-workspace", "import-memory", "morning"}
# Claude Science's built-in helpers that are useful in Claude Code too (installed, not listed)
HELPERS = ["figure-style", "figure-composer", "paper-narrative", "pdf-explore", "skill-creator"]


# Dou Hua keeps its own copy of every Claude Science skill (KEEP_SKILLS/runtime and KEEP_SKILLS/org/<org>),
# refreshed while Claude Science's folders exist and used once they are gone.
KEEP_SKILLS = os.path.join(WS, ".skill_library")


def _org_skill_dir(org):
    d = os.path.join(cs.ORGS_DIR, org, "skills") if org else None
    if d and os.path.isdir(d):
        return d
    k = os.path.join(KEEP_SKILLS, "org", org) if org else None
    return k if k and os.path.isdir(k) else None


def _runtime_skill_dirs():
    out = [d for d in sorted(__import__("glob").glob(os.path.join(cs.ROOT, "runtime", "*", "skills")), reverse=True) if os.path.isdir(d)]
    if not out and os.path.isdir(os.path.join(KEEP_SKILLS, "runtime")):
        out = [os.path.join(KEEP_SKILLS, "runtime")]
    return out


def _cs_skill_dirs(org):
    """org skills dir first (has personal skills), then the runtime's bundled skills; Dou Hua's own copies
    of each when Claude Science's are gone."""
    out = []
    if org and _org_skill_dir(org):
        out.append(_org_skill_dir(org))
    out += _runtime_skill_dirs()
    return out


def keep_skills(org):
    """Copy Claude Science's skills into Dou Hua's own library (new or changed ones only)."""
    pairs = []
    if org and os.path.isdir(os.path.join(cs.ORGS_DIR, org, "skills")):
        pairs.append((os.path.join(cs.ORGS_DIR, org, "skills"), os.path.join(KEEP_SKILLS, "org", org)))
    rt = [d for d in sorted(__import__("glob").glob(os.path.join(cs.ROOT, "runtime", "*", "skills")), reverse=True) if os.path.isdir(d)]
    if rt:
        pairs.append((rt[0], os.path.join(KEEP_SKILLS, "runtime")))
    for src_dir, dst_dir in pairs:
        try:
            os.makedirs(dst_dir, exist_ok=True)
            for n in os.listdir(src_dir):
                src = os.path.join(src_dir, n)
                sk = os.path.join(src, "SKILL.md")
                if not os.path.isfile(sk):
                    continue
                dst = os.path.join(dst_dir, n)
                dk = os.path.join(dst, "SKILL.md")
                if os.path.isfile(dk) and os.path.getmtime(dk) >= os.path.getmtime(sk):
                    continue
                tmp = dst + ".part"
                shutil.rmtree(tmp, ignore_errors=True)
                shutil.copytree(src, tmp, symlinks=False, ignore=shutil.ignore_patterns("node_modules", "__pycache__", ".git"))
                shutil.rmtree(dst, ignore_errors=True)
                os.replace(tmp, dst)
        except Exception as e:
            print("keeping skills:", e, file=sys.stderr)


def _src(org, name):
    for d in _cs_skill_dirs(org):
        p = os.path.join(d, name)
        if os.path.isfile(os.path.join(p, "SKILL.md")):
            return p
    return None


def _front(path):
    try:
        txt = open(path, encoding="utf-8", errors="replace").read()
    except Exception:
        return {}, ""
    fm = {}
    body = txt
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", txt, re.S)
    if m:
        body = m.group(2)
        cur = None
        for line in m.group(1).splitlines():
            k = re.match(r"^([A-Za-z_-]+):\s*(.*)$", line)
            if k:
                cur = k.group(1)
                fm[cur] = k.group(2).strip().strip('"').strip("'")
            elif cur and line.startswith((" ", "\t")):
                fm[cur] = (fm[cur] + " " + line.strip()).strip()
        for k2 in list(fm):
            fm[k2] = re.sub(r"^[>|][-+]?\s*", "", fm[k2])
    return fm, body


def skill_state():
    try:
        return json.load(open(SKSTATE))
    except Exception:
        return {}


def _plugin_has(name):
    base = os.path.expanduser("~/.claude/plugins")
    for d, dirs, files in os.walk(base):
        if os.path.basename(d) == name and "SKILL.md" in files:
            return True
        if d.count(os.sep) - base.count(os.sep) > 7:
            dirs[:] = []
    return False


def list_skills(org):
    st = skill_state()
    out = []
    keep_skills(org)
    for slug, disp in FEATURED:
        src = _src(org, slug)
        fm, _ = _front(os.path.join(src, "SKILL.md")) if src else ({}, "")
        if not src and slug not in CLAUDE_CODE_NATIVE:
            continue
        out.append({"name": slug, "display": disp, "group": "featured", "description": fm.get("description", ""),
                    "enabled": st.get(slug, True), "native": slug in CLAUDE_CODE_NATIVE, "available": bool(src) or slug in CLAUDE_CODE_NATIVE,
                    "mtime": os.path.getmtime(src) if src else None})
    org_dir = _org_skill_dir(org)
    featured = {s for s, _ in FEATURED} | set(HELPERS) | {"compute-env-setup", "customize", "managed-model-endpoints",
                                                          "product-self-knowledge", "remote-compute-modal",
                                                          "remote-compute-ssh", "self-awareness", "using-model-endpoint"}
    runtime = set()
    for d in _cs_skill_dirs(None):
        runtime |= set(os.listdir(d))
    if org_dir and os.path.isdir(org_dir):
        for n in sorted(os.listdir(org_dir)):
            p = os.path.join(org_dir, n, "SKILL.md")
            if n in featured or n in runtime or not os.path.isfile(p):
                continue
            fm, body = _front(p)
            out.append({"name": n, "display": n.replace("-", " ").title(), "group": "personal",
                        "description": fm.get("description", ""), "enabled": st.get(n, True),
                        "draft": bool(fm.get("draft")) or "draft" in (fm.get("status", "").lower()),
                        "plugin": _plugin_has(n), "available": True, "mtime": os.path.getmtime(p)})
    if os.path.isdir(SKILLS_DIR):
        known = {s["name"] for s in out} | set(HELPERS)
        for n in sorted(os.listdir(SKILLS_DIR)):
            p = os.path.join(SKILLS_DIR, n, "SKILL.md")
            if n in known or not os.path.isfile(p):
                continue
            fm, _ = _front(p)
            meta = {}
            try:
                meta = json.load(open(os.path.join(SKILLS_DIR, n, ".csv-origin.json")))
            except Exception:
                pass
            out.append({"name": n, "display": n.replace("-", " ").title(), "group": meta.get("group", "personal"),
                        "description": fm.get("description", ""), "enabled": st.get(n, True), "local": True,
                        "source": meta.get("source"), "available": True, "mtime": os.path.getmtime(p)})
    return out


def skill_detail(org, name):
    if not re.fullmatch(r"[\w.-]+", name):
        return None
    for base in ([os.path.join(SKILLS_DIR, name)] + ([_src(org, name)] if _src(org, name) else [])):
        p = os.path.join(base, "SKILL.md")
        if os.path.isfile(p):
            fm, body = _front(p)
            files = []
            for d, _, fs in os.walk(base):
                for f in fs:
                    if not f.startswith("."):
                        files.append(os.path.relpath(os.path.join(d, f), base))
            return {"name": name, "description": fm.get("description", ""), "body": body, "files": sorted(files)[:200],
                    "path": base, "editable": base.startswith(SKILLS_DIR) and not os.path.exists(os.path.join(base, ".csv-copied")),
                    "mtime": os.path.getmtime(p)}
    return None


def _copy_skill(src, name):
    dst = os.path.join(SKILLS_DIR, name)
    if os.path.exists(dst):
        shutil.rmtree(dst)
    shutil.copytree(src, dst, symlinks=False, ignore=shutil.ignore_patterns("node_modules", "__pycache__", ".git"))
    open(os.path.join(dst, ".csv-copied"), "w").write(src)
    for d, _, fs in os.walk(dst):              # copies are plain user files, never read-only links
        for f in fs:
            try:
                os.chmod(os.path.join(d, f), 0o644)
            except Exception:
                pass


def sync_skills(org):
    """Make workspace/.claude/skills match the enabled Claude Science skills (copies, never links)."""
    os.makedirs(SKILLS_DIR, exist_ok=True)
    st = skill_state()
    want = {}
    for s in list_skills(org):
        if s.get("local") or s.get("native") or s.get("plugin"):
            continue
        if st.get(s["name"], True):
            src = _src(org, s["name"])
            if src:
                want[s["name"]] = src
    for h in HELPERS:
        src = _src(org, h)
        if src:
            want[h] = src
    for n in os.listdir(SKILLS_DIR):
        p = os.path.join(SKILLS_DIR, n)
        if os.path.exists(os.path.join(p, ".csv-copied")) and n not in want:
            shutil.rmtree(p, ignore_errors=True)
    for n, src in want.items():
        dst = os.path.join(SKILLS_DIR, n)
        if not os.path.exists(os.path.join(dst, "SKILL.md")) or os.path.getmtime(os.path.join(src, "SKILL.md")) > os.path.getmtime(os.path.join(dst, "SKILL.md")):
            _copy_skill(src, n)
    # disabled user skills are parked outside the skills dir
    parked = os.path.join(WS, ".claude", "skills-off")
    os.makedirs(parked, exist_ok=True)
    for n in os.listdir(SKILLS_DIR):
        p = os.path.join(SKILLS_DIR, n)
        if os.path.isdir(p) and not os.path.exists(os.path.join(p, ".csv-copied")) and st.get(n, True) is False:
            shutil.move(p, os.path.join(parked, n))
    for n in os.listdir(parked):
        if st.get(n, True) is not False and not os.path.exists(os.path.join(SKILLS_DIR, n)):
            shutil.move(os.path.join(parked, n), os.path.join(SKILLS_DIR, n))


def set_skill(org, name, on):
    st = skill_state()
    st[name] = bool(on)
    json.dump(st, open(SKSTATE, "w"))
    sync_skills(org)


def _slug(s):
    return re.sub(r"[^a-z0-9-]+", "-", s.lower()).strip("-")[:60] or "skill"


def save_skill(name, description, body, source=None, group="personal"):
    n = _slug(name)
    d = os.path.join(SKILLS_DIR, n)
    os.makedirs(d, exist_ok=True)
    desc = " ".join((description or "").split())
    with open(os.path.join(d, "SKILL.md"), "w") as f:
        f.write(f"---\nname: {n}\ndescription: {json.dumps(desc, ensure_ascii=False)}\n---\n\n{body.strip()}\n")
    json.dump({"group": group, "source": source}, open(os.path.join(d, ".csv-origin.json"), "w"))
    return n


def _install_tree(root, source, group):
    found = []
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in (".git", "node_modules")]
        if "SKILL.md" in files:
            fm, _ = _front(os.path.join(d, "SKILL.md"))
            n = _slug(fm.get("name") or os.path.basename(d))
            dst = os.path.join(SKILLS_DIR, n)
            if os.path.exists(dst):
                shutil.rmtree(dst)
            shutil.copytree(d, dst, ignore=shutil.ignore_patterns(".git", "node_modules"))
            json.dump({"group": group, "source": source}, open(os.path.join(dst, ".csv-origin.json"), "w"))
            found.append(n)
            dirs[:] = []
    return found


def install_upload(path):
    os.makedirs(SKILLS_DIR, exist_ok=True)
    if path.lower().endswith(".zip"):
        with tempfile.TemporaryDirectory() as t:
            with zipfile.ZipFile(path) as z:
                for m in z.namelist():
                    if m.startswith("/") or ".." in m.split("/"):
                        raise ValueError("unsafe path in zip")
                z.extractall(t)
            return _install_tree(t, os.path.basename(path), "personal")
    fm, body = _front(path)
    return [save_skill(fm.get("name") or os.path.splitext(os.path.basename(path))[0], fm.get("description", ""),
                       body, os.path.basename(path))]


def import_github(repo):
    m = re.fullmatch(r"(?:https?://github\.com/)?([\w.-]+)/([\w.-]+?)(?:\.git)?/?", repo.strip())
    if not m:
        raise ValueError("Give a GitHub repo as owner/name or https://github.com/owner/name")
    url = f"https://github.com/{m.group(1)}/{m.group(2)}.git"
    with tempfile.TemporaryDirectory() as t:
        r = subprocess.run(["git", "clone", "--depth", "1", url, t + "/r"], capture_output=True, text=True, timeout=300)
        if r.returncode:
            raise ValueError(r.stderr.strip()[-400:])
        return _install_tree(t + "/r", f"{m.group(1)}/{m.group(2)}", "imported")


def delete_skill(name):
    p = os.path.join(SKILLS_DIR, _slug(name))
    if os.path.isfile(os.path.join(p, ".csv-origin.json")):
        shutil.rmtree(p)
        return True
    return False


# ------------------------------------------------------------------ compute notes
def provider_notes(org):
    try:
        row = cs.conn(org).execute("select memory_md from compute_providers where family='ssh' or name like 'ssh:%' order by priority limit 1").fetchone()
        return row[0] if row else ""
    except Exception:
        try:
            rows = cs.conn(org).execute("select * from compute_providers").fetchall()
            for r in rows:
                for v in r:
                    if isinstance(v, str) and v.startswith("## Settings"):
                        return v
        except Exception:
            pass
    return ""


PROV = os.path.join(WS, ".providers.json")
UI = os.path.join(WS, ".ui.json")


def ui_get():
    try:
        return json.load(open(UI))
    except Exception:
        return {}


UI_STR = ("default_model", "default_effort", "subagent_model", "reviewer_model", "compute_host", "proxy", "pip_index",
          "contact_email", "use_intent")
UI_BOOL = ("flag_switch", "notif_inapp", "notif_sound", "notif_desktop", "pinned_across", "contact_email_removed")


def ui_set(d):
    cur = ui_get()
    for k, v in d.items():
        if k in UI_STR and (v is None or isinstance(v, str)):
            if v in (None, ""):
                cur.pop(k, None) if k not in ("contact_email",) else cur.__setitem__(k, "")
            else:
                cur[k] = v[:500]
        elif k in UI_BOOL and isinstance(v, bool):
            cur[k] = v
    ebm = d.get("effort_by_model")
    if isinstance(ebm, dict):
        cur["effort_by_model"] = {str(k)[:80]: v for k, v in ebm.items()
                                  if v in ("low", "medium", "high", "xhigh", "max")}
    json.dump(cur, open(UI, "w"))
    return cur


def prov_local():
    try:
        d = json.load(open(PROV))
    except Exception:
        d = {}
    d.setdefault("ssh", []); d.setdefault("hidden", []); d.setdefault("endpoints", []); d.setdefault("modal", {})
    return d


def _prov_save(d):
    tmp = PROV + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, indent=1)
    os.chmod(tmp, 0o600)
    os.replace(tmp, PROV)


def _hostname(alias):
    try:
        r = subprocess.run(["ssh", "-G", alias], capture_output=True, text=True, timeout=5)
        hm = re.search(r"^hostname (\S+)", r.stdout, re.M)
        if hm:
            return hm.group(1)
    except Exception:
        pass
    return alias


def all_hosts(org=None):
    """SSH compute hosts: Claude Science's (read-only) plus ones added in this app."""
    loc = prov_local()
    out = []
    try:
        org = org or cs.default_org()
        rows = cs.conn(org).execute("select name, scratch_root, scheduler, memory_md, max_concurrent_jobs, enabled, scratch_root_source, probed_at from compute_providers where name like 'ssh:%' order by priority").fetchall() if org else []
    except Exception:
        rows = []
    for name, scratch, sched, notes, maxj, enabled, src, probed in rows:
        if enabled == 0 or name in loc["hidden"]:
            continue
        acct = ""
        m = re.search(r"^accounts:\s*([\w.-]+)", notes or "", re.M)
        if m:
            acct = m.group(1)
        out.append({"name": name, "alias": name.split(":", 1)[1], "scratch": scratch or "", "scheduler": sched or "slurm",
                    "account": acct, "max_jobs": maxj or 100, "notes": notes or "", "origin": "claude-science",
                    "scratch_source": src or "", "probed_at": probed})
    for h in loc["ssh"]:
        name = "ssh:" + h["alias"]
        if name in loc["hidden"] or any(x["name"] == name for x in out):
            continue
        out.append({"name": name, "alias": h["alias"], "scratch": h.get("scratch", ""), "scheduler": h.get("scheduler", "slurm"),
                    "account": h.get("account", ""), "max_jobs": h.get("max_jobs", 100), "notes": h.get("notes", ""),
                    "origin": "local", "scratch_source": h.get("scratch_source", "probe"), "probed_at": h.get("probed_at")})
    return out


def cluster_info(org=None, prefer=None):
    """The SSH compute host Claude should use (None if there is none)."""
    hs = all_hosts(org)
    if not hs:
        return None
    prefer = prefer or os.environ.get("CSV_HOST") or ui_get().get("compute_host")
    h = next((x for x in hs if x["alias"] == prefer), hs[0])
    hn = _hostname(h["alias"])
    return {"name": h["name"], "alias": h["alias"], "hostname": hn, "scratch": h["scratch"], "scheduler": h["scheduler"],
            "account": h["account"], "max_jobs": h["max_jobs"],
            "hoffman2": "hoffman2" in hn.lower() or "hoffman2" in h["alias"].lower()}


def ssh_config_hosts():
    hosts = []
    for f in [os.path.expanduser("~/.ssh/config")]:
        try:
            for line in open(f):
                m = re.match(r"\s*Host\s+(.+)", line, re.I)
                if m:
                    hosts += [h for h in m.group(1).split() if not any(c in h for c in "*?!")]
        except Exception:
            pass
    return hosts


def add_host(alias, scratch="", context="", user="", port="", identity=""):
    if not re.fullmatch(r"[\w.@-]+", alias or ""):
        raise ValueError("Use a host name from ~/.ssh/config")
    user, port, identity = (user or "").strip(), str(port or "").strip(), (identity or "").strip()
    if user and not re.fullmatch(r"[a-z_][\w.-]{0,31}", user, re.I):
        raise ValueError("User: letters, digits, _ . - only")
    if port and not (port.isdigit() and 0 < int(port) < 65536):
        raise ValueError("Port must be a number from 1 to 65535")
    if identity and not re.fullmatch(r"[\w./~@+-]+", identity):
        raise ValueError("Identity file: give a plain path such as ~/.ssh/id_ed25519")
    over = (["-o", "User=" + user] if user else []) + (["-p", port] if port else []) + (["-i", os.path.expanduser(identity)] if identity else [])
    cmd = ('echo "HOME=$HOME"; echo "SCRATCH=${SCRATCH:-}"; command -v sbatch >/dev/null && echo SCHED=slurm; command -v qsub >/dev/null && echo SCHED=sge;'
           ' command -v sacctmgr >/dev/null && echo "ACCTS=$(sacctmgr -nP show assoc user=$USER format=account 2>/dev/null | sort -u | tr "\\n" " ")"; true')
    try:
        r = subprocess.run(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=15", *over, alias, "bash -lc " + shlex.quote(cmd)], capture_output=True, text=True, timeout=60)
    except subprocess.TimeoutExpired:
        raise ValueError(f"{alias} did not answer within 60 s")
    if r.returncode:
        raise ValueError((r.stderr or r.stdout).strip()[-300:] or f"ssh {alias} failed")
    kv = dict(l.split("=", 1) for l in r.stdout.splitlines() if "=" in l)
    sched = kv.get("SCHED", "")
    sc = scratch.strip() or kv.get("SCRATCH") or kv.get("HOME", "")
    d = prov_local()
    prev = next((h for h in d["ssh"] if h["alias"] == alias), {})     # adding again keeps what isn't changed
    d["ssh"] = [h for h in d["ssh"] if h["alias"] != alias]
    accts = [x for x in kv.get("ACCTS", "").split() if x]
    ssh_cmd = "ssh " + " ".join(shlex.quote(x) for x in over) + " " + alias if over else ""
    d["ssh"].append({"alias": alias, "scratch": sc, "scheduler": sched or "none", "scratch_source": "manual" if scratch.strip() else "probe",
                     "probed_at": int(time.time() * 1000), "max_jobs": 100, "account": next((x for x in accts if x.startswith("pi_")), accts[0] if accts else ""),
                     "notes": "\n".join(x for x in [(context or "").strip()[:2000] or prev.get("context", ""),
                                                      ("Connect with: " + ssh_cmd) if ssh_cmd else prev.get("ssh_cmd", "") and "Connect with: " + prev["ssh_cmd"],
                                                      ("accounts: " + " ".join(accts)) if accts else ""] if x),
                     "context": (context or "").strip()[:2000] or prev.get("context", ""), "ssh_cmd": ssh_cmd or prev.get("ssh_cmd", "")})
    if "ssh:" + alias in d["hidden"]:
        d["hidden"].remove("ssh:" + alias)
    _prov_save(d)
    return {"alias": alias, "scratch": sc, "scheduler": sched or "none"}


def remove_host(name):
    d = prov_local()
    alias = name.split(":", 1)[-1]
    before = len(d["ssh"])
    d["ssh"] = [h for h in d["ssh"] if h["alias"] != alias]
    if len(d["ssh"]) == before and name not in d["hidden"]:
        d["hidden"].append(name)          # Claude Science's own host: hide it here, never touch its database
    _prov_save(d)


def modal_status(check=False):
    d = prov_local()
    exe = shutil.which("modal") or next((p for p in [os.path.expanduser("~/miniconda3/bin/modal"), "/opt/homebrew/bin/modal"] if os.path.exists(p)), None)
    tok = os.path.exists(os.path.expanduser("~/.modal.toml"))
    if not tok:
        try:
            tok = any(c.get("provider") == "modal" for c in _creds_meta())
        except Exception:
            pass
    st = {"cli": exe, "token": tok, "connected": bool(exe and tok)}
    if check:
        d["modal"] = {"connected": st["connected"], "checked_at": int(time.time() * 1000)}
        _prov_save(d)
    else:
        st["connected"] = st["connected"] and d["modal"].get("connected", False)
    return st


def modal_disconnect():
    d = prov_local(); d["modal"] = {"connected": False}; _prov_save(d)


def endpoints(public=True):
    eps = prov_local()["endpoints"]
    return [{k: v for k, v in e.items() if k != "api_key"} | {"has_key": bool(e.get("api_key"))} for e in eps] if public else eps


def add_endpoint(name, url, api_key="", kind="nim"):
    if not re.fullmatch(r"[\w .-]{1,40}", name or ""):
        raise ValueError("Give the endpoint a short name")
    if not re.match(r"^https?://", url or ""):
        raise ValueError("URL must start with http:// or https://")
    d = prov_local()
    d["endpoints"] = [e for e in d["endpoints"] if e["name"] != name]
    d["endpoints"].append({"name": name, "url": url.strip(), "api_key": api_key.strip(), "kind": kind, "added_at": int(time.time() * 1000)})
    _prov_save(d)


def remove_endpoint(name):
    d = prov_local(); d["endpoints"] = [e for e in d["endpoints"] if e["name"] != name]; _prov_save(d)


def endpoint_env():
    env = {}
    for e in endpoints(public=False):
        if e.get("api_key"):
            env["CSV_ENDPOINT_" + re.sub(r"\W", "_", e["name"]).upper() + "_KEY"] = e["api_key"]
    return env


def write_notes(org):
    d = os.path.join(WS, "compute")
    os.makedirs(d, exist_ok=True)
    c = cluster_info(org)
    p = os.path.join(d, f"{(c or {}).get('alias', 'cluster')}-notes.md")
    h = next((x for x in all_hosts(org) if c and x["alias"] == c["alias"]), None)
    txt = (h or {}).get("notes") or ""
    if txt and (not os.path.exists(p) or open(p).read() != txt):
        open(p, "w").write(txt)
    return p


def h2_jobs():
    try:
        return json.load(open(os.path.join(WS, "jobs.json")))
    except Exception:
        return []


# ---------------------------------------------------------------- first-run setup (Claude Code + cluster)
SETUP_DIR = os.path.join(WS, ".setup")
PRESETS = {"hoffman2": {"host": "hoffman2.idre.ucla.edu", "alias": "hoffman2", "label": "UCLA Hoffman2"}}


def claude_status(exe):
    st = {"installed": bool(exe), "path": exe, "loggedIn": False}
    if exe:
        try:
            r = subprocess.run([exe, "auth", "status", "--json"], capture_output=True, text=True, timeout=20)
            j = json.loads(r.stdout or "{}")
            st["loggedIn"] = bool(j.get("loggedIn"))
            st["method"] = j.get("authMethod")
        except Exception as e:
            st["error"] = str(e)[:200]
    return st


def open_terminal(name, script, win_script=None):
    """Run a fixed script in a new Terminal (Mac) or PowerShell (Windows) window: the person types passwords
    there, never into this app."""
    return P.open_terminal(SETUP_DIR, name, script, win_script or "Write-Host 'Not available on Windows.'")


def terminal_install_claude():
    return open_terminal("install-claude", '''echo "Installing Claude Code…"
curl -fsSL https://claude.ai/install.sh | bash
echo
echo "Now sign in with your own Claude account (a browser window opens):"
"$HOME/.local/bin/claude" auth login || claude auth login
echo
echo "Done — go back to Dou Hua."''', '''Write-Host "Installing Claude Code..."
irm https://claude.ai/install.ps1 | iex
Write-Host ""
Write-Host "Now sign in with your own Claude account (a browser window opens):"
$c = Join-Path $env:USERPROFILE ".local\\bin\\claude.exe"
if (Test-Path $c) { & $c auth login } else { claude auth login }
Write-Host ""
Write-Host "Done - go back to Dou Hua."''')


def terminal_login_claude(exe):
    return open_terminal("login-claude", f'''echo "Sign in to Claude Code with your own Claude account (a browser window opens):"
{shlex.quote(exe)} auth login
echo
echo "Done — go back to Dou Hua."''', f'''Write-Host "Sign in to Claude Code with your own Claude account (a browser window opens):"
& "{exe}" auth login
Write-Host ""
Write-Host "Done - go back to Dou Hua."''')


def _ssh_ok(alias, timeout=25):
    try:
        r = subprocess.run(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=15", "-o", "StrictHostKeyChecking=accept-new", alias, "true"],
                           capture_output=True, text=True, timeout=timeout)
        return r.returncode == 0, (r.stderr or "").strip()[-300:]
    except subprocess.TimeoutExpired:
        return False, "timed out"


def existing_alias_for(host, user):
    for a in ssh_config_hosts():
        try:
            out = subprocess.run(["ssh", "-G", a], capture_output=True, text=True, timeout=5).stdout
        except Exception:
            continue
        hn = re.search(r"^hostname (\S+)", out, re.M)
        us = re.search(r"^user (\S+)", out, re.M)
        if hn and _same_login_host(hn.group(1), host) and (not user or (us and us.group(1) == user)):
            return a
    return None


def _same_login_host(a, b):
    a, b = a.lower(), b.lower()
    if a == b:
        return True
    h2 = ("hoffman2.idre.ucla.edu", "hoffman2.oarc.ucla.edu")
    return a in h2 and b in h2


def cluster_prepare(user, host, alias):
    """Step 1 of connecting a cluster: key + ~/.ssh/config entry. Returns {'alias', 'ready', 'key'}."""
    if not re.fullmatch(r"[a-z_][\w.-]{0,31}", user or "", re.I):
        raise ValueError("Enter your cluster username (letters, digits, _ . -)")
    if not re.fullmatch(r"[\w.-]+\.[a-z]{2,}", host or "", re.I):
        raise ValueError("Enter the login host, e.g. hoffman2.idre.ucla.edu")
    if not re.fullmatch(r"[\w.-]{1,40}", alias or ""):
        raise ValueError("Pick a short name for this connection")
    a = existing_alias_for(host, user)
    sshd = os.path.expanduser("~/.ssh")
    os.makedirs(sshd, mode=0o700, exist_ok=True)
    key = os.path.join(sshd, "id_ed25519")
    if not os.path.exists(key):
        subprocess.run(["ssh-keygen", "-q", "-t", "ed25519", "-N", "", "-C", "science-desk", "-f", key], check=True, timeout=30)
    if not a:
        cfgp = os.path.join(sshd, "config")
        names = set(ssh_config_hosts())
        a = alias
        n = 2
        while a in names:
            a = f"{alias}-{n}"; n += 1
        if os.path.exists(cfgp):
            shutil.copy2(cfgp, cfgp + ".bak-csv")
        block = (f"\n# added by Dou Hua\nHost {a}\n  HostName {host}\n  User {user}\n  IdentityFile ~/.ssh/id_ed25519\n"
                 f"  ServerAliveInterval 30\n  ServerAliveCountMax 5\n")
        with open(cfgp, "a") as f:
            f.write(block)
        os.chmod(cfgp, 0o600)
    ok, _ = _ssh_ok(a)
    return {"alias": a, "ready": ok, "key": key + ".pub"}


def cluster_copy_key(alias):
    if alias not in ssh_config_hosts():
        raise ValueError("unknown host")
    q = shlex.quote(alias)
    return open_terminal("connect-" + re.sub(r"\W", "_", alias), f'''echo "Connecting Dou Hua to {alias}."
echo "Type your cluster PASSWORD when asked (nothing shows while you type), then approve Duo/2-factor if it asks."
echo "This is done once: afterwards the app connects with an SSH key."
echo
ssh-copy-id -o StrictHostKeyChecking=accept-new -i ~/.ssh/id_ed25519.pub {q}
echo
if ssh -o BatchMode=yes -o ConnectTimeout=20 {q} true; then
  echo "✅ Connected. You can close this window and go back to the app."
else
  echo "❌ The key login did not work yet. Check the password and try again from the app."
fi''', f'''Write-Host "Connecting Dou Hua to {alias}."
Write-Host "Type your cluster PASSWORD when asked (nothing shows while you type), then approve Duo/2-factor if it asks."
Write-Host "This is done once: afterwards the app connects with an SSH key."
Write-Host ""
$pub = Join-Path $env:USERPROFILE ".ssh\\id_ed25519.pub"
Get-Content -Raw $pub | ssh -o StrictHostKeyChecking=accept-new {alias} 'umask 077; mkdir -p ~/.ssh; cat >> ~/.ssh/authorized_keys'
Write-Host ""
ssh -o BatchMode=yes -o ConnectTimeout=20 {alias} true
if ($LASTEXITCODE -eq 0) {{ Write-Host "Connected. You can close this window and go back to the app." }}
else {{ Write-Host "The key login did not work yet. Check the password and try again from the app." }}''')


_KD_CACHE = {}


def cs_kernel_details(org, kernels):
    """Per live Claude Science kernel, what Claude Science's Compute pane shows: its session and project, the
    cells run on it, when the last one ended, that cell's source and the step description it was run under."""
    import json as _json
    import time as _time
    import cs as _cs
    out = []
    try:
        c = _cs.conn(org)
    except Exception:
        return out
    for k in kernels:
        if k.get("org") != org:
            continue
        fid = k["frame"]
        kr = c.execute("""select kernel_id, max(created_at), count(*) from execution_log where frame_id=? and kernel_id not like 'bash:%'
                          group by kernel_id order by max(created_at) desc limit 1""", (fid,)).fetchone()
        ck = (k["pid"], fid, kr[1] if kr else None)
        hit = _KD_CACHE.get(ck)
        if hit and _time.time() - hit[0] < 30:
            d = dict(hit[1]); d.update({x: k[x] for x in ("cpu", "rss", "etime")}); out.append(d); continue
        d = dict(k)
        r = c.execute("""select f.name, coalesce(f.root_frame_id, f.id), f.project_id, p.name from frames f
                         left join projects p on p.id = f.project_id where f.id=?""", (fid,)).fetchone()
        d["session"] = (r[0] if r else "") or "Untitled session"
        d["root"] = r[1] if r else fid
        d["project_id"] = r[2] if r else None
        d["project_name"] = (r[3] if r else None) or None
        d["language"], d["execution_count"], d["last_ended"], d["last_source"], d["last_truncated"], d["description"] = "python", 0, None, None, False, ""
        if kr:
            d["kernel_id"] = kr[0]
            last = c.execute("select language, source, created_at from execution_log where kernel_id=? order by created_at desc limit 1", (kr[0],)).fetchone()
            # a kernel runs one setup cell of its own before the first logged one; Claude Science's count includes it
            d["execution_count"] = kr[2] + 1
            if last:
                d["language"] = (last[0] or "python").lower()
                src = last[1] or ""
                d["last_truncated"] = len(src.encode()) > 1024
                d["last_source"] = src.encode()[:1024].decode("utf-8", "ignore") if d["last_truncated"] else src
                d["last_ended"] = last[2]
                head = src[:200]
                for (mj,) in c.execute("select msg_json from frame_messages where frame_id=? order by idx desc limit 400", (fid,)):
                    if head[:60] and head[:60] not in mj and _json.dumps(head[:60])[1:-1] not in mj:
                        continue
                    try:
                        m = _json.loads(mj)
                    except Exception:
                        continue
                    cont = (m.get("message") or m).get("content") if isinstance(m, dict) else None
                    for b in (cont if isinstance(cont, list) else []):
                        inp = b.get("input") if isinstance(b, dict) and b.get("type") == "tool_use" else None
                        if isinstance(inp, dict) and str(inp.get("code") or inp.get("source") or "")[:200] == head:
                            d["description"] = str(inp.get("human_description") or inp.get("description") or "")
                            break
                    if d["description"]:
                        break
        _KD_CACHE[ck] = (_time.time(), d)
        out.append(d)
    return out


# ---------------------------------------------------------------- Customize pages: account, connectors, usage, disk
import glob as _glob
import datetime
import threading as _threading
_ACCT = {"t": 0, "v": None}


def account_info():
    """Claude Code's own sign-in (claude auth status): who runs the analyses in this app."""
    if _ACCT["v"] is not None and time.time() - _ACCT["t"] < 120:
        return _ACCT["v"]
    exe = shutil.which("claude") or os.path.expanduser("~/.local/bin/claude")
    v = {"loggedIn": False}
    try:
        r = subprocess.run([exe, "auth", "status"], capture_output=True, text=True, timeout=15)
        d = json.loads(r.stdout or "{}")
        v = {k: d.get(k) for k in ("loggedIn", "email", "orgName", "orgId", "subscriptionType", "authMethod")}
    except Exception as e:
        v["error"] = str(e)[:200]
    _ACCT.update(t=time.time(), v=v)
    return v


def mcp_list():
    """MCP servers Claude Code has on this Mac (user scope and this app's workspace), without their secrets."""
    out = []
    try:
        d = json.load(open(os.path.expanduser("~/.claude.json")))
    except Exception:
        return out
    def add(servers, scope):
        for name, c in (servers or {}).items():
            if not isinstance(c, dict):
                continue
            typ = c.get("type") or ("http" if c.get("url") else "stdio")
            tgt = c.get("url") or os.path.basename(str(c.get("command") or ""))
            out.append({"name": name, "scope": scope, "type": typ, "target": str(tgt)[:120]})
    add(d.get("mcpServers"), "user")
    add(((d.get("projects") or {}).get(WS) or {}).get("mcpServers"), "app")
    return out


def _proj_dirs():
    base = os.path.expanduser("~/.claude/projects")
    slug = re.sub(r"[^A-Za-z0-9]", "-", WS)
    return [(os.path.join(base, slug), "main"), (os.path.join(base, slug + "--memx"), "memory")]


def token_usage(days=7):
    """Where this app's Claude Code tokens went, from Claude Code's own transcripts (local estimate).

    Categories as Claude Science draws them; "By session" lists the conversations only (a conversation that was
    resumed several times is one row), with its model, when it was last used and its own split by category.
    Runs the app makes in the background (memory extraction, reviews, cluster checks) count in the categories."""
    since = time.time() - float(days) * 86400
    keys = ("prose", "tools", "memory", "review", "other")
    cats = dict.fromkeys(keys, 0)
    sessions = {}
    internal = ("Run exactly this Bash command", "You maintain a research assistant", "Review the answer", "You are reviewing")
    for d, kind in _proj_dirs():
        for f in _glob.glob(os.path.join(d, "*.jsonl")):
            try:
                if os.path.getmtime(f) < since:
                    continue
                title, aux, model = None, None, None
                msgs = {}                     # one API reply is written as one line per content block, each with the same usage
                for line in open(f, encoding="utf-8", errors="ignore"):
                    try:
                        o = json.loads(line)
                    except Exception:
                        continue
                    if o.get("type") == "user" and title is None:
                        c = (o.get("message") or {}).get("content")
                        if isinstance(c, list):
                            c = " ".join(x.get("text", "") for x in c if isinstance(x, dict) and x.get("type") == "text")
                        if isinstance(c, str) and c.strip():
                            mt = re.search(r"《(.+?)》", c[:400])
                            title = (mt.group(1) if mt else c.strip().splitlines()[0])[:120]
                            st = c.lstrip()
                            aux = "review" if st.startswith("Review the answer") or "You are reviewing" in st[:80] else (
                                "other" if any(st.startswith(x) for x in internal) else None)
                    if o.get("type") != "assistant":
                        continue
                    m = o.get("message") or {}
                    model = m.get("model") or model
                    mid = m.get("id") or o.get("uuid")
                    rec = msgs.setdefault(mid, {"tok": 0, "types": set(), "t": None})
                    u = m.get("usage") or {}
                    tok = sum(int(u.get(k) or 0) for k in ("input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
                    rec["tok"] = max(rec["tok"], tok)
                    rec["types"].update(b.get("type") for b in (m.get("content") or []) if isinstance(b, dict))
                    if rec["t"] is None:
                        try:
                            rec["t"] = datetime.datetime.fromisoformat(str(o.get("timestamp")).replace("Z", "+00:00")).timestamp()
                        except Exception:
                            rec["t"] = os.path.getmtime(f)
                mine = dict.fromkeys(keys, 0)
                last = 0
                for rec in msgs.values():
                    if not rec["tok"] or rec["t"] < since:
                        continue
                    key = "memory" if kind == "memory" else aux if aux else (
                        "tools" if "tool_use" in rec["types"] else "prose" if "text" in rec["types"] else "other")
                    cats[key] += rec["tok"]
                    mine[key] += rec["tok"]
                    last = max(last, rec["t"])
                n = sum(mine.values())
                if n and kind == "main" and not aux and model != "<synthetic>":
                    k = title or os.path.basename(f)[:-6]
                    s = sessions.setdefault(k, {"id": os.path.basename(f)[:-6], "title": title or "(untitled)", "tokens": 0,
                                                "kind": kind, "last": 0, "model": None, "cats": dict.fromkeys(keys, 0)})
                    s["tokens"] += n
                    for kk in keys:
                        s["cats"][kk] += mine[kk]
                    if last >= s["last"]:
                        s["last"], s["model"] = last, model or s["model"]
            except Exception:
                continue
    labels = {"prose": "Assistant prose", "tools": "Tool calls", "memory": "Memory extraction", "review": "Reviewer", "other": "Other auxiliary"}
    by = sorted(sessions.values(), key=lambda x: -x["last"])
    return {"days": days, "total": sum(cats.values()), "sessions": len(by),
            "cats": [{"key": k, "label": labels[k], "tokens": v} for k, v in cats.items()], "by_session": by[:50]}


_DISK = {"state": "idle", "v": None, "t": 0}
_DISK_FILE = os.path.join(WS, ".disk_usage.json")


def disk_usage():
    """Sizes of the records and this app's folders. du on ~/.claude-science can take minutes, so: free space is answered at once,
    each folder shows as soon as its own scan ends, and the last results are kept on disk and shown (with their time) while a
    fresh scan runs in the background."""
    if _DISK["v"] is None:
        try:
            _DISK["v"] = json.load(open(_DISK_FILE)); _DISK["t"] = float(_DISK["v"].get("at") or 0)
        except Exception:
            _DISK["v"] = None
    rec = os.path.expanduser("~/.claude-science")
    plan = [("Claude Science records", rec), ("This app's workspace", WS), ("Analysis outputs", os.path.join(WS, "outputs"))]
    if _DISK["state"] != "running" and time.time() - _DISK["t"] > 600:
        _DISK["state"] = "running"
        old = {x.get("path"): x for x in ((_DISK["v"] or {}).get("items") or [])}
        cur = {"items": [{"label": l, "path": pth, "bytes": (old.get(pth) or {}).get("bytes"), "pending": True} for l, pth in plan],
               "at": (_DISK["v"] or {}).get("at")}
        _DISK["v"] = cur

        def run():
            try:
                for it in sorted(cur["items"], key=lambda x: x["path"] == rec):    # the big one last
                    try:
                        it["bytes"] = P.dir_size(it["path"])
                    finally:
                        it["pending"] = False
                cur["at"] = time.time()
                try:
                    with open(_DISK_FILE, "w") as f:
                        json.dump({"items": [{k: x[k] for k in ("label", "path", "bytes")} for x in cur["items"]], "at": cur["at"]}, f)
                except Exception:
                    pass
            finally:
                _DISK["t"] = time.time(); _DISK["state"] = "done"
        _threading.Thread(target=run, daemon=True).start()
    v = dict(_DISK["v"] or {})
    try:
        v["free"], v["disk"] = P.disk_free(os.path.expanduser("~"))
    except Exception:
        pass
    v["scanning"] = _DISK["state"] == "running"
    return v


_CONN = {"at": 0, "items": None, "busy": False}


def connector_status(claude_bin, refresh=False):
    """The connectors Claude Code itself has (claude.ai ones included) and whether each is connected, from `claude mcp list`.
    It checks every server, so it runs in the background and is kept for ten minutes."""
    def run():
        items = []
        try:
            p = subprocess.run([claude_bin, "mcp", "list"], capture_output=True, text=True, timeout=90, cwd=WS)
            for line in (p.stdout or "").splitlines():
                m = re.match(r"^(.+?): (\S+)(?: \(\w+\))? - (.)\s*(.*)$", line.strip())
                if not m:
                    continue
                name, tgt, mark, rest = m.groups()
                st = "connected" if mark == "✔" else "auth" if "auth" in rest.lower() else "failed"
                src = "claude.ai" if name.startswith("claude.ai ") else "local"
                items.append({"name": name[10:] if src == "claude.ai" else name, "source": src, "status": st,
                              "target": tgt[:120], "detail": "" if st == "connected" else rest.split("—")[0].strip()[:80]})
            _CONN["items"] = items
        except Exception:
            if _CONN["items"] is None:
                _CONN["items"] = []
        _CONN["at"] = time.time(); _CONN["busy"] = False
    stale = refresh or _CONN["items"] is None or time.time() - _CONN["at"] > 600
    if stale and not _CONN["busy"] and claude_bin:
        _CONN["busy"] = True
        threading.Thread(target=run, daemon=True).start()
    return {"items": _CONN["items"] or [], "loading": _CONN["busy"] and _CONN["items"] is None, "checking": _CONN["busy"]}


# ---------------------------------------------------------------- v1.5.4: Settings → Permissions / Network / Credentials
# Claude Science's own allowances are read from its preferences (never changed); what you revoke or add here is kept
# in this app's settings file.

DOMAIN_GROUPS = [   # this app's own lists of research sites, grouped as Claude Science's Network page groups them
    ("packages", "Package management", "pip, conda, npm, CRAN, Bioconductor, GitHub", True,
     ["pypi.org", "files.pythonhosted.org", "conda.anaconda.org", "repo.anaconda.com", "anaconda.org", "registry.npmjs.org",
      "cran.r-project.org", "cloud.r-project.org", "bioconductor.org", "github.com", "raw.githubusercontent.com",
      "objects.githubusercontent.com", "codeload.github.com", "api.github.com", "ghcr.io"]),
    ("literature", "Literature & citations", "Semantic Scholar, arXiv, bioRxiv, Crossref, DOI, OpenAlex, Grants.gov", False,
     ["api.semanticscholar.org", "arxiv.org", "export.arxiv.org", "api.biorxiv.org", "www.biorxiv.org", "www.medrxiv.org",
      "api.crossref.org", "doi.org", "api.openalex.org", "www.grants.gov", "www.ebi.ac.uk/europepmc"]),
    ("ncbi", "NCBI / NIH", "PubMed, Entrez, NIH", False,
     ["eutils.ncbi.nlm.nih.gov", "www.ncbi.nlm.nih.gov", "ftp.ncbi.nlm.nih.gov", "pubmed.ncbi.nlm.nih.gov", "reporter.nih.gov"]),
    ("genomics", "Genomics & biology", "Ensembl, Reactome, KEGG, gnomAD, GTEx, ENCODE", False,
     ["rest.ensembl.org", "ftp.ensembl.org", "www.ensembl.org", "reactome.org", "rest.kegg.jp", "www.genome.jp",
      "gnomad.broadinstitute.org", "gtexportal.org", "www.encodeproject.org", "hgdownload.soe.ucsc.edu", "api.genome.ucsc.edu",
      "www.gsea-msigdb.org", "maayanlab.cloud", "ftp.ebi.ac.uk", "cellxgene.cziscience.com", "api.cellxgene.cziscience.com",
      "www.informatics.jax.org", "zenodo.org", "api.figshare.com", "www.gencodegenes.org", "jaspar.elixir.no"]),
    ("proteomics", "Proteomics", "UniProt, STRING, EBI, Foldseek, RCSB PDB, Protein Atlas", False,
     ["rest.uniprot.org", "www.uniprot.org", "string-db.org", "www.ebi.ac.uk", "search.foldseek.com", "files.rcsb.org",
      "data.rcsb.org", "www.proteinatlas.org", "alphafold.ebi.ac.uk"]),
    ("clinical", "Clinical & pharma", "FDA, ClinicalTrials, Open Targets, COSMIC, ClinGen, CIViC", False,
     ["api.fda.gov", "clinicaltrials.gov", "api.platform.opentargets.org", "cancer.sanger.ac.uk", "search.clinicalgenome.org",
      "civicdb.org", "www.ebi.ac.uk/chembl", "go.drugbank.com", "dailymed.nlm.nih.gov", "www.pharmgkb.org", "omim.org",
      "www.orpha.net", "gdc.cancer.gov"]),
]


def _cs_prefs(org=None):
    org = org or ACCT_ACTIVE_ORG()
    try:
        return json.load(open(os.path.join(cs.ROOT, "orgs", org, "preferences.json")))
    except Exception:
        return {}


def ACCT_ACTIVE_ORG():
    try:
        return json.load(open(os.path.join(cs.ROOT, "active-org.json"))).get("org_uuid") or cs.default_org()
    except Exception:
        return cs.default_org()


def _cs_always(org=None):
    return (((_cs_prefs(org).get("approvalGrants") or {}).get("always") or {}).get("allow") or {})


def domains_state(org=None):
    u = ui_get()
    off = set(u.get("domain_groups_off") or [])
    removed = set(u.get("domains_removed") or [])
    mine = [d for d in (u.get("domains_added") or []) if d not in removed]
    from_cs = [d for d in (_cs_always(org).get("network") or []) if d not in removed]
    allowed = list(dict.fromkeys(mine[::-1] + from_cs))
    return {"groups": [{"key": k, "label": l, "summary": s, "locked": lk, "on": lk or k not in off, "domains": ds}
                       for k, l, s, lk, ds in DOMAIN_GROUPS],
            "allowed": allowed}


_DOM_RE = re.compile(r"^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$")


def domains_change(body):
    u = ui_get()
    if "group" in body:
        off = set(u.get("domain_groups_off") or [])
        k = str(body["group"])
        if k in {g[0] for g in DOMAIN_GROUPS if not g[3]}:
            (off.discard if body.get("on") else off.add)(k)
        u["domain_groups_off"] = sorted(off)
    if body.get("add"):
        d = str(body["add"]).strip().lower()
        d = re.sub(r"^[a-z]+://", "", d).split("/")[0].split(":")[0]
        if not _DOM_RE.match(d):
            raise ValueError("Enter a domain such as data.example.org")
        add = [x for x in (u.get("domains_added") or []) if x != d] + [d]
        u["domains_added"] = add[-500:]
        u["domains_removed"] = [x for x in (u.get("domains_removed") or []) if x != d]
    if body.get("remove"):
        d = str(body["remove"]).strip().lower()
        u["domains_added"] = [x for x in (u.get("domains_added") or []) if x != d]
        u["domains_removed"] = sorted(set(u.get("domains_removed") or []) | {d})
    if body.get("clear"):
        cur = domains_state()["allowed"]
        u["domains_added"] = []
        u["domains_removed"] = sorted(set(u.get("domains_removed") or []) | set(cur))
    json.dump(u, open(UI, "w"), indent=1)
    return domains_state()


def allowed_domains_for_claude(org=None):
    st = domains_state(org)
    out = []
    for g in st["groups"]:
        if g["on"]:
            out += g["domains"]
    return list(dict.fromkeys(out + st["allowed"]))


# Credentials, as Claude Science keeps them: one saved item per credential, its fields kept together in the
# macOS Keychain / Windows Credential Manager (service "Science Desk" — the name before 1.8.0, kept so saved credentials stay found; account "cred:<id>"); this app's settings
# hold only what is shown in the list (provider, name, buckets, region), never a key.
KC_SERVICE = "Science Desk"
CRED_ORDER = ["aws", "github", "gcp", "literature", "azure", "modal", "nvidia", "openalex"]
CRED_LABEL = {"github": "GitHub", "aws": "AWS", "gcp": "Google Cloud", "azure": "Microsoft Azure", "modal": "Modal",
              "nvidia": "NVIDIA API", "generic": "Custom", "literature": "Literature access (journals, etc.)", "openalex": "OpenAlex"}
CRED_MULTI = {"aws", "gcp", "azure"}
NVIDIA_KEY = "NVIDIA_API_KEY"
# fields shown back as typed (everything else is shown masked)
_PLAIN = {"region", "project_id", "tenant_id", "client_id", "subscription_id", "endpoint", "ezproxy_url"}
_lock_creds = threading.Lock()


def _mask(v):
    v = v if isinstance(v, str) else json.dumps(v)
    return v[:4] + "\u00b7\u00b7\u00b7\u00b7" + v[-4:] if len(v) >= 10 else "****\u00b7\u00b7\u00b7\u00b7"


def _kc_names():
    """Older versions kept custom keys under their own name; they still show and still work."""
    return [n for n in (ui_get().get("kc_names") or []) if isinstance(n, str)]


def _creds_meta():
    return [c for c in (ui_get().get("creds") or []) if isinstance(c, dict) and c.get("id")]


def _creds_save_meta(items, drop_legacy=None):
    u = ui_get()
    u["creds"] = items
    if drop_legacy:
        u["kc_names"] = [n for n in u.get("kc_names") or [] if n != drop_legacy]
    json.dump(u, open(UI, "w"), indent=1)


def _cred_account(c):
    return c.get("account") or "cred:" + c["id"]


def _cred_public(c, fields):
    fields = fields or {}
    out = {k: c.get(k) for k in ("id", "name", "provider", "credential_type", "buckets", "region", "description", "created_at", "updated_at")}
    mf = {}
    for k, v in fields.items():
        if v in (None, ""):
            continue
        if k == "service_account_json" and isinstance(v, dict):
            mf[k] = _mask(v.get("private_key_id") or v.get("client_email") or "")
            mf["client_email"] = v.get("client_email")
            mf["project_id"] = v.get("project_id")
            continue
        mf[k] = v if k in _PLAIN else _mask(v)
    out["masked_fields"] = mf
    first = {"github": "token", "aws": "access_key_id", "modal": "token_id", "openalex": "api_key"}.get(c.get("provider"))
    if c.get("provider") == "gcp":
        out["masked_preview"] = mf.get("service_account_json") or mf.get("access_key_id")
    elif c.get("provider") == "azure":
        out["masked_preview"] = mf.get("client_secret") or mf.get("connection_string")
    elif c.get("provider") == "generic":
        out["masked_preview"] = mf.get("value")
    elif first:
        out["masked_preview"] = mf.get(first)
    else:
        out["masked_preview"] = None
    return out


def creds_list(with_fields=False):
    items = _creds_meta()
    known = {c.get("name") for c in items if c.get("account")}
    for n in _kc_names():           # keys an older version saved under their own name
        if n in known:
            continue
        prov = "openalex" if n == "OpenAlex" else "literature" if n == "Literature access" else "generic"
        items.append({"id": "legacy-" + re.sub(r"[^\w-]", "_", n), "name": n, "provider": prov, "account": n, "legacy": True})
    out = []
    for c in items:
        f = P.secret_get(_cred_account(c)) or {}
        if c.get("legacy") and "value" in f and c["provider"] != "generic":
            f = {"api_key" if c["provider"] == "openalex" else "elsevier_api_key": f["value"]}
        out.append((c, f) if with_fields else _cred_public(c, f))
    return out


def creds_state():
    items = creds_list()
    services = []
    for k in CRED_ORDER:
        if k == "nvidia":
            mine = [c for c in items if c["provider"] == "generic" and c["name"] == NVIDIA_KEY]
        else:
            mine = [c for c in items if c["provider"] == k]
        if not mine:
            t = {"type": "form"}
        elif k in CRED_MULTI:
            t = {"type": "instances", "count": len(mine)}
        else:
            t = {"type": "edit", "id": mine[0]["id"]}
        services.append({"key": k, "label": CRED_LABEL[k], "target": t})
    return {"services": services, "items": items, "custom": [c for c in items if c["provider"] == "generic"]}


def _clean_fields(prov, d):
    d = {k: v for k, v in (d or {}).items() if isinstance(k, str)}
    if prov == "gcp" and "service_account_json" in d and d["service_account_json"] is not None:
        j = d["service_account_json"]
        if isinstance(j, str):
            try:
                j = json.loads(j)
            except Exception:
                raise ValueError("Invalid JSON")
        if not isinstance(j, dict) or j.get("type") != "service_account":
            raise ValueError('JSON must have type "service_account"')
        if not (j.get("project_id") and j.get("client_email") and j.get("private_key")):
            raise ValueError("Missing required fields (project_id, client_email, private_key)")
        d["service_account_json"] = j
    for k, v in list(d.items()):
        if isinstance(v, str):
            d[k] = v.strip() if k != "value" else v
    return d


def cred_save(b):
    """Create (no id) or update (id) one credential. In `credentials`, a field set to null is removed and a field
    left out keeps its saved value."""
    with _lock_creds:
        items = _creds_meta()
        cid = b.get("id")
        if cid and cid.startswith("legacy-"):
            old = next((c for c in creds_list(with_fields=True) if c[0]["id"] == cid), None)
            if not old:
                raise ValueError("That credential is gone")
            c0, f0 = old
            c = {"id": os.urandom(6).hex(), "name": c0["name"], "provider": c0["provider"], "created_at": int(time.time())}
            prev = dict(f0)
            legacy_name = c0["account"]
        elif cid:
            c = next((x for x in items if x["id"] == cid), None)
            if not c:
                raise ValueError("That credential is gone")
            prev = P.secret_get(_cred_account(c)) or {}
            legacy_name = None
        else:
            prov = b.get("provider")
            if prov not in CRED_LABEL:
                raise ValueError("Unknown service")
            c = {"id": os.urandom(6).hex(), "provider": prov, "created_at": int(time.time())}
            prev, legacy_name = {}, None
        prov = c["provider"]
        name = (b.get("name") if b.get("name") is not None else c.get("name")) or ""
        name = str(name).strip()[:128]
        if prov == "generic":
            if not cid:
                name = re.sub(r"[^A-Z0-9_]", "", name.upper())
                if not name:
                    raise ValueError("Give the key a name")
                if any(x["provider"] == "generic" and x["name"] == name for x in creds_list()):
                    raise ValueError(f"A credential named {name} already exists")
        elif not name:
            name = {"github": "GitHub", "aws": "AWS", "gcp": "Google Cloud", "azure": "Microsoft Azure",
                    "modal": "Modal", "openalex": "OpenAlex", "literature": "Literature access"}.get(prov, prov)
        c["name"] = name
        fields = dict(prev)
        if prov == "generic" and b.get("value"):
            fields = {"value": b["value"]}
        for k, v in _clean_fields(prov, b.get("credentials")).items():
            if v is None or v == "":
                fields.pop(k, None)
            else:
                fields[k] = v
        if prov == "gcp" and b.get("credential_type"):
            keep = {"service_account_json"} if b["credential_type"] == "service_account_json" else {"access_key_id", "secret_access_key", "project_id"}
            fields = {k: v for k, v in fields.items() if k in keep}
        if prov == "azure" and b.get("credential_type"):
            keep = {"connection_string"} if b["credential_type"] == "connection_string" else {"tenant_id", "client_id", "client_secret", "subscription_id"}
            fields = {k: v for k, v in fields.items() if k in keep}
        need = {"github": ["token"], "aws": ["access_key_id", "secret_access_key"], "modal": ["token_id", "token_secret"],
                "openalex": ["api_key"], "generic": ["value"]}.get(prov, [])
        if prov == "gcp":
            need = ["service_account_json"] if (b.get("credential_type") or c.get("credential_type")) != "hmac_key" else ["access_key_id", "secret_access_key"]
        if prov == "azure":
            need = ["connection_string"] if (b.get("credential_type") or c.get("credential_type")) == "connection_string" else ["tenant_id", "client_id", "client_secret"]
        miss = [k for k in need if not fields.get(k)]
        if miss:
            raise ValueError("Fill in " + ", ".join(k.replace("_", " ") for k in miss))
        if prov == "literature" and not fields:
            raise ValueError("Add at least one key or the proxy")
        for k in ("credential_type", "description"):
            if b.get(k) is not None:
                c[k] = b[k]
        if "buckets" in b:
            c["buckets"] = [str(x).strip() for x in (b.get("buckets") or []) if str(x).strip()] or None
        if "region" in b:
            c["region"] = (str(b.get("region") or "").strip() or None)
        c["updated_at"] = int(time.time())
        c.pop("account", None); c.pop("legacy", None)
        P.secret_put(_cred_account(c), fields)
        items = [x for x in items if x["id"] != c["id"]] + [c]
        _creds_save_meta(items, drop_legacy=legacy_name)
        if legacy_name:
            P.secret_del(legacy_name)
        return _cred_public(c, fields)


def cred_delete(cid=None, name=None):
    with _lock_creds:
        for c, _f in creds_list(with_fields=True):
            if c["id"] == cid or (name and c.get("name") == name and not cid):
                P.secret_del(_cred_account(c))
                _creds_save_meta([x for x in _creds_meta() if x["id"] != c["id"]], drop_legacy=c.get("account") if c.get("legacy") else None)
                return {"ok": True}
    return {"ok": True}


def cred_set(name, value):        # older clients: a custom key
    return cred_save({"provider": "generic", "name": name, "value": value})


def cred_secret_env():
    """Environment for programs this app runs itself (Modal checks): saved Modal token."""
    env = {}
    for c, f in creds_list(with_fields=True):
        if c["provider"] == "modal" and f.get("token_id") and f.get("token_secret"):
            env.update(MODAL_TOKEN_ID=f["token_id"], MODAL_TOKEN_SECRET=f["token_secret"])
    return env


def git_cred_env(base=None):
    """For Claude's runs: when a GitHub token is saved, git push/pull/clone to https://github.com uses it through a credential
    helper that reads it from the Keychain at the moment git asks. The token is never put in the environment or the prompt."""
    gh = [c for c, f in creds_list(with_fields=True) if c["provider"] == "github" and f.get("token")]
    if not gh:
        return {}
    base = base or {}
    try:
        n = int(base.get("GIT_CONFIG_COUNT") or 0)
    except ValueError:
        n = 0
    acct = _cred_account(gh[0])
    pairs = [("credential.https://github.com.helper", ""),            # clear helpers from elsewhere for github.com …
             ("credential.https://github.com.helper", P.git_cred_helper(acct)),   # … then ask Dou Hua
             ("credential.https://github.com.useHttpPath", "false")]
    env = {"GIT_CONFIG_COUNT": str(n + len(pairs)), "GIT_TERMINAL_PROMPT": "0"}
    for i, (k, v) in enumerate(pairs):
        env[f"GIT_CONFIG_KEY_{n + i}"] = k
        env[f"GIT_CONFIG_VALUE_{n + i}"] = v
    return env


def creds_for_claude():
    """What Claude is told about saved credentials: names and which fields exist, never a value."""
    out = []
    for c, f in creds_list(with_fields=True):
        if not f:
            continue
        what = CRED_LABEL.get(c["provider"], c["provider"])
        extra = []
        if c.get("buckets"):
            extra.append("buckets " + ", ".join(c["buckets"]))
        if c.get("region"):
            extra.append(("storage account " if c["provider"] == "azure" else "region ") + c["region"])
        if f.get("endpoint"):
            extra.append("S3-compatible endpoint " + f["endpoint"])
        out.append(f'{c["name"]} ({what}{"; " + "; ".join(extra) if extra else ""}) — id {_cred_account(c)}, fields: ' + ", ".join(sorted(f)))
    return out


_GH_RE = re.compile(r"^(gh[opu]_[A-Za-z0-9_]{16,}|github_pat_[A-Za-z0-9_]{22,})$")


def _gh_exe():
    return shutil.which("gh") or next((p for p in ["/opt/homebrew/bin/gh", "/usr/local/bin/gh",
                                                   os.path.join(os.environ.get("ProgramFiles", "C:\\Program Files"), "GitHub CLI", "gh.exe")] if os.path.exists(p)), None)


def _gh_host_token():
    """The GitHub sign-in already on this computer (gh auth token, else git credential fill), as Claude Science finds it."""
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GIT_ASKPASS="true", SSH_ASKPASS="true", GCM_INTERACTIVE="never")
    gh = _gh_exe()
    if gh:
        try:
            t = subprocess.run([gh, "auth", "token", "--hostname", "github.com"], capture_output=True, text=True, timeout=3, env=env).stdout.strip()
            if _GH_RE.match(t):
                return t, "gh"
        except Exception:
            pass
    git = shutil.which("git") or ("/usr/bin/git" if os.path.exists("/usr/bin/git") else None)
    if git == "/usr/bin/git" and sys.platform == "darwin":     # the stub asks to install developer tools unless they are there
        try:
            git = git if subprocess.run(["xcode-select", "-p"], capture_output=True, timeout=3).returncode == 0 else None
        except Exception:
            git = None
    if git:
        try:
            out = subprocess.run([git, "-c", "credential.interactive=never", "credential", "fill"], input="protocol=https\nhost=github.com\n\n",
                                 capture_output=True, text=True, timeout=3, env=env).stdout
            for ln in out.splitlines():
                if ln.startswith("password="):
                    t = ln[9:].strip()
                    if _GH_RE.match(t):
                        return t, "git-credential"
        except Exception:
            pass
    return None, None


def _gh_login(tok):
    import urllib.request
    try:
        rq = urllib.request.Request("https://api.github.com/user", headers={"Authorization": "Bearer " + tok, "User-Agent": "Science-Desk", "Accept": "application/vnd.github+json"})
        lg = json.load(urllib.request.urlopen(rq, timeout=4)).get("login")
        return lg if isinstance(lg, str) and re.fullmatch(r"[A-Za-z0-9-]{1,39}", lg) else None
    except Exception:
        return None


def gh_host_probe():
    if any(c["provider"] == "github" for c in creds_list()):
        return {"found": False, "reason": "already_configured"}
    tok, src = _gh_host_token()
    if not tok:
        return {"found": False}
    return {"found": True, "login": _gh_login(tok), "masked_preview": _mask(tok), "source": src}


def gh_use_host():
    if any(c["provider"] == "github" for c in creds_list()):
        raise ValueError("A GitHub credential is already configured.")
    tok, src = _gh_host_token()
    if not tok:
        raise ValueError("No host GitHub credential found.")
    lg = _gh_login(tok)
    return cred_save({"provider": "github", "name": f"github-{lg}" if lg else "GitHub (host)", "credentials": {"token": tok},
                      "credential_type": "host_discovered",
                      "description": f"Discovered from host `{'gh auth token' if src == 'gh' else 'git credential fill'}`"})


def openalex_validate(key):
    import urllib.request, urllib.error, urllib.parse
    if not key:
        return {"valid": None, "message": "Paste a key first."}
    try:
        u = "https://api.openalex.org/works?per-page=1&api_key=" + urllib.parse.quote(key)
        urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Science-Desk"}), timeout=8).read(200)
        return {"valid": True, "message": "The key works."}
    except urllib.error.HTTPError as x:
        if x.code in (401, 403):
            return {"valid": False, "message": "OpenAlex didn't accept this key."}
        return {"valid": None, "message": f"OpenAlex answered {x.code}; try again later."}
    except Exception:
        return {"valid": None, "message": "Couldn't reach OpenAlex to check the key."}


def grants_state(org=None):
    """Settings → Permissions: what Claude may do without asking, grouped as Claude Science groups it."""
    org = org or ACCT_ACTIVE_ORG()
    u = ui_get()
    hidden = set(u.get("grants_revoked") or [])
    a = _cs_always(org)
    prefs = _cs_prefs(org)
    names = {}
    try:
        for c in (json.load(open(os.path.join(cs.ROOT, "mcp", "directory-cache.json"))).get("connectors") or []):
            if isinstance(c, dict) and c.get("id"):
                names[c["id"]] = c.get("name") or c["id"]
    except Exception:
        pass
    out = []
    def add(group, gid, label, detail="", scope="Global", rw=None):
        if gid in hidden:
            return
        out.append({"group": group, "id": gid, "label": label, "detail": detail, "scope": scope, "rw": rw})
    for x in a.get("host") or []:
        mode, _, pth = str(x).partition(":")
        add("files", "host:" + x, pth, rw="read + write" if mode == "rw" else "read only")
    for x in a.get("mcp_tool") or []:
        sid, _, tool = str(x).partition("\0")
        add("mcp", "mcp:" + x, names.get(sid, sid[:8]), "All tools" if tool == "*" else tool)
    for pid, pg in ((prefs.get("approvalGrants") or {}).get("project") or {}).items():
        for x in ((pg or {}).get("allow") or {}).get("mcp_tool") or []:
            sid, _, tool = str(x).partition("\0")
            add("mcp", f"pmcp:{pid}:" + x, names.get(sid, sid[:8]), "All tools" if tool == "*" else tool, "Project: " + pid)
    lab = {"skill_edit": "Edit skill", "skill_publish": "Publish skill", "agent_edit": "Edit specialist"}
    for x in a.get("customize_mutation") or []:
        add("registry", "cm:" + x, lab.get(x, x.replace("_", " ").capitalize()))
    for x in a.get("local_exec") or []:
        add("local", "le:" + x, x, "any call")
    for x in a.get("remote_exec") or []:
        add("compute", "re:" + x, str(x).split(":", 1)[-1], "any command")
    for x in a.get("remote_read") or []:
        host, _, pth = str(x).partition("\0")
        add("remote", "rr:" + x, host.split(":", 1)[-1], pth)
    for x in a.get("credential_access") or []:
        add("creds", "ca:" + x, str(x).split("\0")[-1], "read value")
    for n in [c.get("name") for c in _creds_meta()] + _kc_names():
        if n and not any(g["group"] == "creds" and g["label"] == n for g in out):
            add("creds", "kc:" + n, n, "read value")
    return {"items": out}


def grants_revoke(ids):
    u = ui_get()
    u["grants_revoked"] = sorted(set(u.get("grants_revoked") or []) | {str(i) for i in ids})
    json.dump(u, open(UI, "w"), indent=1)
    return {"ok": True}


def revoked_write_folders(org=None):
    """Folders whose Claude Science read + write allowance was revoked here: Claude Code's edit tools stay out."""
    hidden = set(ui_get().get("grants_revoked") or [])
    return [str(x).partition(":")[2] for x in (_cs_always(org).get("host") or []) if "host:" + x in hidden]
