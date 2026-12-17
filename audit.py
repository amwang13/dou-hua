"""Link audit: checks that everything the viewer links to can actually be opened.

python3 audit.py [--org ID] [--json]      (read-only; scans all Claude Science accounts on this Mac)
Categories: artifact versions, {{artifact:…}} references in messages, images in messages,
memories → sessions/files, plans, code-cell provenance, session workspaces.
"""
import json
import os
import re
import sys
import time

APP = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, APP)
import cs  # noqa: E402

VID = re.compile(r"\{\{artifact:([0-9a-f-]{36})\}\}|\"version_id\":\s*\"([0-9a-f-]{36})\"")
IMGPATH = re.compile(r"!\[[^\]]*\]\((/[^)\s]+\.(?:png|jpe?g|gif|svg|webp|pdf))\)", re.I)


def _frames_any(fid, orgs):
    for o in orgs:
        try:
            if cs.conn(o).execute("select 1 from frames where id=?", (fid,)).fetchone():
                return o
        except Exception:
            pass
    return None


EXPECTED = {"deleted in Claude Science", "session deleted", "cleaned up by Claude Science", "example data not on this Mac"}


def audit(org, progress=None, max_examples=6):
    """Each category: checked, broken (real problems), reasons {reason: n}, examples, sessions."""
    orgs = cs._orgs_first(org)
    c = cs.conn(org)
    names = {r[0]: r[1] for r in c.execute("select id, coalesce(name,'') from frames")}
    roots = {r[0]: r[1] for r in c.execute("select id, coalesce(root_frame_id, id) from frames")}
    rep = {}

    def add(cat, reason=None, ex=None, sess=None):
        d = rep.setdefault(cat, {"checked": 0, "broken": 0, "reasons": {}, "examples": [], "sessions": {}})
        d["checked"] += 1
        if reason:
            d["reasons"][reason] = d["reasons"].get(reason, 0) + 1
            if reason not in EXPECTED:
                d["broken"] += 1
                if sess:
                    nm = names.get(roots.get(sess, sess), sess[:8])
                    d["sessions"][nm] = d["sessions"].get(nm, 0) + 1
                if ex and len(d["examples"]) < max_examples:
                    d["examples"].append(ex)

    known = {}

    def why_missing(any_id, name=None, root=None):
        k = (any_id, name, root)
        if k in known:
            return known[k]
        o, v = cs.resolve_version(org, any_id, name, root)
        if not v:
            r = "deleted in Claude Science"
        elif cs.artifact_path(org, v):
            r = None
        else:
            sp = cs.conn(o).execute("select storage_path from artifact_versions where id=?", (v,)).fetchone()
            sp = (sp[0] if sp else "") or ""
            r = "file moved or deleted from its original folder" if sp.startswith(("~", "/")) else "file missing from Claude Science's folder"
        known[k] = r
        return r

    # 1. every file version recorded in this account
    for vid, fn, root in c.execute("select v.id, a.filename, a.root_frame_id from artifact_versions v join artifacts a on a.id=v.artifact_id"):
        add("files", why_missing(vid), fn, root)
    if progress: progress("files")

    # 2. what the conversations show: {{artifact:…}} links in text, GENERATED cards, attachments; 3. images
    REF = re.compile(r"\{\{artifact:([0-9a-f-]{36})\}\}")
    LREF = re.compile(r"\[([^\]\n]{1,200})\]\(\{\{artifact:([0-9a-f-]{36})\}\}\)")
    q = ("select frame_id, msg_json from frame_messages where msg_json like '%{{artifact:%' "
         "or msg_json like '%\\\"artifacts\\\":[%' or msg_json like '%\"type\":\"attachment\"%' or msg_json like '%_disk_ref%' or msg_json like '%![%'")
    n = 0
    for fid, mj in c.execute(q):
        n += 1
        if progress and n % 20000 == 0: progress(f"messages {n:,}")
        rt = roots.get(fid, fid)
        labels = dict((v, l) for l, v in LREF.findall(mj))
        for v in set(REF.findall(mj)):
            add("file links in conversations", why_missing(v, labels.get(v), rt), v, fid)
        for blk in re.findall(r'\{\\?"artifacts\\?":\s*\[(.*?)\]\s*\}', mj)[:5]:
            for v in set(re.findall(r'version_id\\?":\s*\\?"([0-9a-f-]{36})', blk)):
                add("generated-file cards", why_missing(v), v, fid)
        if "_disk_ref" in mj or '"type":"image"' in mj:
            try:
                m = json.loads(mj)
            except Exception:
                m = None
            i = 0
            while m:
                b = cs._nth_image(m, i)
                if b is None:
                    break
                src = b.get("source") or {}
                if src.get("type") != "base64":
                    ok = cs.image_payload(b, cs.ORGS_DIR) is not None
                    reason = None if ok else ("example data not on this Mac" if not os.path.isabs(src.get("path") or "") else "image file missing")
                    add("images in conversations", reason, src.get("path"), fid)
                i += 1
        for p in IMGPATH.findall(mj):
            add("images referenced by path", None if os.path.isfile(cs.remap_path(p)) else "image file missing", p, fid)
    if progress: progress("messages")

    # 4. memories → their session / file
    frames_all = set()
    for o in orgs:
        frames_all |= {r[0] for r in cs.conn(o).execute("select id from frames")}
    for mid, sf, af in c.execute("select id, source_frame_id, subject_artifact_id from memories where superseded_by is null"):
        if sf:
            add("memories → session", None if sf in frames_all else "session deleted", sf)
        if af:
            ok = any(cs.conn(o).execute("select 1 from artifacts where id=?", (af,)).fetchone() for o in orgs)
            add("memories → file", None if ok else "deleted in Claude Science", af)

    # 5. plans, 6. session workspaces, 7. file → code that made it
    for (root,) in c.execute("select id from frames where parent_frame_id is null"):
        if c.execute("select 1 from artifacts where root_frame_id=? and filename glob 'plan_*.json'", (root,)).fetchone():
            p = cs.session_plan(org, root)
            add("plans", None if (p and not p.get("error")) else "plan file missing", names.get(root), root)
        if c.execute("select 1 from execution_log where frame_id in (select id from frames where coalesce(root_frame_id,id)=?) limit 1", (root,)).fetchone():
            st = cs.workspace_status(org, root)["state"]
            add("session workspaces", None if st == "present" else "cleaned up by Claude Science", names.get(root), root)
    for vid, root in c.execute("select v.id, a.root_frame_id from artifact_versions v join artifacts a on a.id=v.artifact_id where v.producing_cell_id is not null"):
        info = cs.artifact_info(org, vid)
        if info and info.get("cell"):
            add("files → code that made them")
        else:
            add("files → code that made them", "session deleted" if root not in frames_all else "code cell missing", vid, root)

    for d in rep.values():
        d["sessions"] = dict(sorted(d["sessions"].items(), key=lambda x: -x[1])[:15])
    return rep


if __name__ == "__main__":
    js = "--json" in sys.argv
    orgs = [sys.argv[sys.argv.index("--org") + 1]] if "--org" in sys.argv else [o["id"] for o in cs.list_orgs()]
    out = {}
    for o in orgs:
        t = time.time()
        out[o] = audit(o, None if js else (lambda s: print("  …", s, file=sys.stderr)))
        if not js:
            print(f"\n== account {o[:8]}  ({time.time() - t:.0f}s)")
            for k, d in out[o].items():
                flag = "OK " if not d["broken"] else "!! "
                print(f"{flag}{k:30s} {d['checked']:>8,} checked  {d['broken']:>5,} broken   reasons={d['reasons']}  {list(d['sessions'].items())[:3]}  {d['examples'][:2]}")
    if js:
        print(json.dumps(out, ensure_ascii=False))
