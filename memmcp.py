"""Memory and skill tools for Claude Code, under the names Claude Science's agent used.

A tiny MCP server on stdio (newline-delimited JSON-RPC 2.0), started by Claude Code for each run:
  write_memory   save, replace or remove memories (new ones live in this app; Claude Science's stay read-only)
  read_memory    every memory about the user, this project or this session
  search_memory  memories that match some words, old and new together
  search_skills  the skills Claude Code can load with its Skill tool

The run's context comes from the environment: CSV_ORG, CSV_SESSION (this conversation), CSV_PROJECT, CSV_HOME.
"""
import json
import os
import re
import sys

APP = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, APP)
import memstore as M  # noqa: E402

ORG = os.environ.get("CSV_ORG") or None
SESSION = os.environ.get("CSV_SESSION") or None
PROJECT = os.environ.get("CSV_PROJECT") or None
SKILLS = os.path.join(M.WS, ".claude", "skills")

DESC = {"type": "string", "description": "A few words saying what this call does, shown to the user as the step's title (in the user's language)."}
TOOLS = [
    {"name": "write_memory",
     "description": ("Save what should be remembered in later conversations: findings and numbers, decisions and why, where data and "
                     "results live (paths, accession IDs, job IDs), methods and parameters that worked or failed, and the user's stated "
                     "preferences. Each text is one self-contained statement, ideally '【short title】content'. Use replace when a new "
                     "finding updates an existing memory (give its id), and remove for memories that turned out wrong."),
     "inputSchema": {"type": "object", "properties": {
         "human_description": DESC,
         "entity": {"type": "string", "description": "Whose memory: 'project' (default: this project's science and data), "
                    "'project:<id>' (another project), 'profile' (about the person, applies everywhere) or 'frame' (this conversation only)."},
         "append": {"type": "array", "description": "New memories.", "items": {"type": "object", "properties": {
             "text": {"type": "string"},
             "evidence": {"type": "string", "enum": ["stated", "observed", "inferred"], "description": "stated: the user said it; observed (default): seen in data or outputs; inferred: your conclusion."},
             "category": {"type": "string", "description": "Optional: the name of one of the person's memory categories (listed with read_memory entity 'categories'); the note is filed there."}},
             "required": ["text"]}},
         "replace": {"type": "array", "description": "Memories to update: the id of the old one and the new text.", "items": {"type": "object", "properties": {
             "id": {"type": "string"}, "text": {"type": "string"},
             "evidence": {"type": "string", "enum": ["stated", "observed", "inferred"]}}, "required": ["id", "text"]}},
         "remove": {"type": "array", "description": "Ids of memories that are wrong or no longer apply.", "items": {"type": "string"}}},
         "required": ["human_description"]}},
    {"name": "read_memory",
     "description": "List the memories about the person ('profile'), this project ('project' or 'project:<id>') or this conversation ('frame').",
     "inputSchema": {"type": "object", "properties": {"human_description": DESC,
         "entity": {"type": "string", "description": "profile | project | project:<id> | frame"}}, "required": ["entity"]}},
    {"name": "search_memory",
     "description": "Search every memory (Claude Science's and this app's) for some words; returns ids, sources and text.",
     "inputSchema": {"type": "object", "properties": {"human_description": DESC, "query": {"type": "string"},
         "project": {"type": "string", "description": "Only this project id (optional)."}}, "required": ["query"]}},
    {"name": "search_skills",
     "description": "Find skills by words or by name prefix. Load one with the Skill tool, by its name.",
     "inputSchema": {"type": "object", "properties": {"human_description": DESC, "query": {"type": "string"},
         "prefix": {"type": "string"}}}},
]


def _line(m):
    where = m.get("project_name") or ("about you" if (m.get("scope") == "user" or not (m.get("project_id") or m.get("subject_project_id"))) else "")
    src = "this app" if str(m.get("id", "")).startswith("lmem_") else "Claude Science"
    return f"[{m['id']}] ({src}{', ' + where if where else ''}; {m.get('evidence') or ''}) {M._clip(m.get('body'), 1500)}"


def _target(a, x):
    """Claude Science's entity (profile | project | project:<id> | frame) as this app's scope and project."""
    ent = str((x or {}).get("scope") or a.get("entity") or "project").strip()
    if ent in ("profile", "user", "about"):
        return "user", None
    if ent in ("frame", "session"):
        return "session", PROJECT
    pid = ent.split(":", 1)[1].strip() if ent.startswith("project:") else PROJECT
    return ("project", pid) if pid else ("session", None)     # a conversation outside any project keeps it to itself


def write_memory(a):
    out = {"saved": [], "replaced": [], "removed": [], "errors": []}
    for x in a.get("append") or []:
        t = str((x or {}).get("text") or "").strip()
        if not t:
            continue
        try:
            cn = str((x or {}).get("category") or "").strip().lower()
            cat = next((c for c in M.mem_categories(ORG) if c["name"].lower() == cn), None) if cn else None
            if cn and not cat:
                out["errors"].append(f"no category '{x.get('category')}'"); continue
            scope, pid = ("user", None) if cat else _target(a, x)
            mid = M.add(ORG, t[:2000], scope, pid, SESSION, (x or {}).get("evidence") or "observed", "agent")
            if cat:
                with M._lock:
                    c = M._db2(); c.execute("update mem set category_id=? where id=?", (cat["id"], mid)); c.commit()
            out["saved"].append(mid)
        except Exception as e:
            out["errors"].append(str(e)[:200])
    for x in a.get("replace") or []:
        old, t = str((x or {}).get("id") or ""), str((x or {}).get("text") or "").strip()
        if not old or not t:
            continue
        try:
            o = M.get(ORG, old)
            if not o:
                out["errors"].append(f"no memory {old}")
                continue
            scope = o.get("scope") or ("project" if o.get("subject_project_id") else "user")
            pid = o.get("project_id") or o.get("subject_project_id") or PROJECT
            out["replaced"].append({"old": old, "new": M.add(ORG, t[:2000], scope, pid, SESSION, (x or {}).get("evidence") or "observed", "agent", [old])})
        except Exception as e:
            out["errors"].append(str(e)[:200])
    for old in (a.get("remove") or []) + (a.get("delete") or []):
        try:
            M.delete(ORG, str(old)); out["removed"].append(str(old))
        except Exception as e:
            out["errors"].append(str(e)[:200])
    return json.dumps(out, ensure_ascii=False), bool(out["errors"]) and not (out["saved"] or out["replaced"] or out["removed"])


def read_memory(a):
    ent = str(a.get("entity") or "").strip()
    if ent in ("profile", "user", "about", "about you"):
        r = M.list_memories(ORG, project="about", limit=200)
    elif ent in ("frame", "session"):
        r = M.list_memories(ORG, session=SESSION, limit=300) if SESSION else {"total": 0, "items": []}
        its = [m for m in r["items"] if (m.get("scope") or "session") == "session"]   # this conversation's own memories
        r = {"total": len(its), "items": its}
    elif ent in ("categories", "category") or ent.startswith("category:"):
        cats = M.mem_categories(ORG)
        if ent.startswith("category:"):
            nm = ent.split(":", 1)[1].strip().lower()
            c = next((x for x in cats if x["name"].lower() == nm or x["id"] == nm), None)
            if not c:
                return f"no category '{nm}'", True
            r = M.entity_rows(ORG, "category:" + c["id"], 300)
            return (f"{r['total']} memories in '{c['name']}'\n" + "\n".join(f"[{m['id']}] {M._clip(m['body'], 1500)}" for m in r["items"])), False
        return ("\n".join(f"- {c['name']}: {c['guidance']} (auto-recall {'on' if c['auto_recall'] else 'off'})" for c in cats)
                or "No categories."), False
    elif ent.startswith("project"):
        pid = ent.split(":", 1)[1] if ":" in ent else PROJECT
        r = M.list_memories(ORG, project=pid, limit=300) if pid else {"total": 0, "items": []}
    else:
        return "entity must be profile, project, project:<id>, frame, categories or category:<name>", True
    items = r["items"]
    return (f"{r['total']} memories" + (f" (showing {len(items)})" if len(items) < r["total"] else "") + "\n" + "\n".join(_line(m) for m in items)), False


def search_memory(a):
    q = str(a.get("query") or "").strip()
    r = M.list_memories(ORG, q or None, a.get("project") or None, None, None, 40)
    if not r["items"] and q:
        # any of the words, when all of them together match nothing
        seen, items = set(), []
        for w in [w for w in re.split(r"\s+", q) if len(w) > 1][:8]:
            for m in M.list_memories(ORG, w, a.get("project") or None, None, None, 15)["items"]:
                if m["id"] not in seen:
                    seen.add(m["id"]); items.append(m)
        r = {"total": len(items), "items": items[:40]}
    return (f"{r['total']} matching" + (f" (showing {len(r['items'])})" if len(r['items']) < r['total'] else "") + "\n" + "\n".join(_line(m) for m in r["items"])), False


def _skill_meta(p):
    name, desc = os.path.basename(os.path.dirname(p)), ""
    try:
        head = open(p, encoding="utf-8", errors="replace").read(6000)
        m = re.match(r"---\s*\n(.*?)\n---", head, re.S)
        if m:
            for ln in m.group(1).splitlines():
                if ln.lower().startswith("name:"):
                    name = ln.split(":", 1)[1].strip().strip("\"'") or name
                elif ln.lower().startswith("description:"):
                    desc = ln.split(":", 1)[1].strip().strip("\"'")
    except Exception:
        pass
    return name, desc


def search_skills(a):
    q = str(a.get("query") or "").lower().split()
    pre = str(a.get("prefix") or "").lower()
    out = []
    if os.path.isdir(SKILLS):
        for n in sorted(os.listdir(SKILLS)):
            p = os.path.join(SKILLS, n, "SKILL.md")
            if not os.path.isfile(p):
                continue
            name, desc = _skill_meta(p)
            hay = f"{name} {desc}".lower()
            if pre and not name.lower().startswith(pre):
                continue
            if q and not any(w in hay for w in q):
                continue
            out.append({"name": name, "description": desc[:400]})
    return json.dumps(out, ensure_ascii=False), False


CALLS = {"write_memory": write_memory, "read_memory": read_memory, "search_memory": search_memory, "search_skills": search_skills}


def handle(msg):
    mid, method = msg.get("id"), msg.get("method")
    if method == "initialize":
        pv = (msg.get("params") or {}).get("protocolVersion") or "2025-06-18"
        return {"jsonrpc": "2.0", "id": mid, "result": {"protocolVersion": pv, "capabilities": {"tools": {}},
                                                         "serverInfo": {"name": "sd", "version": "1"}}}
    if method == "ping":
        return {"jsonrpc": "2.0", "id": mid, "result": {}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": mid, "result": {"tools": TOOLS}}
    if method == "tools/call":
        p = msg.get("params") or {}
        fn = CALLS.get(p.get("name"))
        if not fn:
            return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32602, "message": f"unknown tool {p.get('name')}"}}
        try:
            text, err = fn(p.get("arguments") or {})
        except Exception as e:
            text, err = f"error: {e}", True
        return {"jsonrpc": "2.0", "id": mid, "result": {"content": [{"type": "text", "text": text}], "isError": bool(err)}}
    if mid is None:          # a notification
        return None
    return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"no method {method}"}}


def main():
    for raw in sys.stdin:
        raw = raw.strip()
        if not raw:
            continue
        try:
            msg = json.loads(raw)
        except Exception:
            continue
        r = handle(msg)
        if r is not None:
            sys.stdout.write(json.dumps(r, ensure_ascii=False) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()
