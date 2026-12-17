"""Project file library, built the way Claude Science's Files pane builds it.

Read-only: every query goes through cs.conn() (query_only). Thumbnails that need
work (PDF first page, large images) are cached under the app workspace, never
inside ~/.claude-science.
"""
import csv
import html as _h
import io
import os
import re
import subprocess
import time
import zipfile

import cs

CANVAS = "application/x-operon-canvas+json"
GOAL_RE = re.compile(r"^goal_(?:[a-z0-9-]{1,24}_)?[a-f0-9]{8}_[a-f0-9]{8}\.html$")


def _is_plan(fn):
    return fn == "plan.json" or (fn.startswith("plan_") and fn.endswith(".json"))


def _ms(v):
    if v is None:
        return 0
    if isinstance(v, (int, float)):
        return int(v)
    s = str(v)
    if s.isdigit():
        return int(s)
    try:
        from datetime import datetime
        return int(datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp() * 1000)
    except Exception:
        return 0


_lib_cache = {}


def library(org, project):
    """All artifacts Claude Science lists in a project's Files pane.

    Same filter as Claude Science's /api/projects/<id>/artifacts (not ephemeral,
    latest version not intermediate) plus the pane's own exclusions (plan files,
    goal pages, canvases). Hidden ones are returned separately."""
    c = cs.conn(org)
    sig = c.execute("select count(*), max(created_at) from artifacts where project_id=?", (project,)).fetchone()
    key = (org, project)
    hit = _lib_cache.get(key)
    if hit and hit[0] == sig:
        return hit[1]
    rows = c.execute(
        """select a.id, a.latest_version_id, a.filename, coalesce(v.content_type,''), coalesce(v.size_bytes,0),
                  v.created_at, a.root_frame_id, a.is_user_upload, coalesce(a.priority,''), coalesce(v.agent_name,''),
                  v.version_number
           from artifacts a join artifact_versions v on v.id = a.latest_version_id
           where a.project_id = ? and a.is_ephemeral = 0 and coalesce(v.is_intermediate,0) = 0""",
        (project,)).fetchall()
    items, hidden = [], []
    for r in rows:
        fn = r[2] or ""
        if r[3] == CANVAS or _is_plan(fn) or GOAL_RE.match(fn):
            continue
        it = [r[0], r[1], fn, r[3], r[4], _ms(r[5]), r[6] or "", 1 if r[7] else 0, r[8], r[9], r[10] or 1]
        (hidden if r[8] == "user_hidden" else items).append(it)
    sess = {}
    for fid, name, upd in c.execute(
            "select id, name, updated_at from frames where project_id=? and parent_frame_id is null order by updated_at desc",
            (project,)):
        sess[fid] = [name or "", _ms(upd)]
    out = {"items": items, "hidden": hidden, "sessions": sess,
           "fields": ["id", "vid", "filename", "content_type", "size", "created", "root", "upload", "priority", "agent", "vnum"]}
    _lib_cache[key] = (sig, out)
    return out


# ------------------------------------------------------------------ thumbnails
def _kind(ct, fn):
    """Claude Science's artifact kind (bm) for the cases the library thumbnails use."""
    f = (fn or "").lower()
    ct = (ct or "").lower()
    if f.endswith(".ipynb") or ct == "application/x-ipynb+json":
        return "notebook"
    if f.endswith((".tex", ".latex")):
        return "latex"
    if ct.startswith("image/") or f.endswith((".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp", ".tif", ".tiff")):
        return "image"
    if ct == "application/pdf" or f.endswith(".pdf"):
        return "pdf"
    if ct in ("text/csv", "text/tab-separated-values") or f.endswith((".csv", ".tsv")):
        return "csv"
    if f.endswith(".parquet"):
        return "parquet"
    if f.endswith((".xlsx", ".xls", ".ods")) or "spreadsheet" in ct or "ms-excel" in ct:
        return "spreadsheet"
    if ct == "text/markdown" or f.endswith((".md", ".markdown")):
        return "markdown"
    if f.endswith(".docx") or "wordprocessingml" in ct:
        return "docx"
    if ct == "text/html" or f.endswith(".html"):
        return "html"
    if ct.startswith("text/") or ct == "application/json":
        return "text"
    return "unsupported"


CODE_LANG = {".py": "python", ".r": "r", ".sh": "bash", ".bash": "bash", ".zsh": "bash", ".js": "javascript",
             ".mjs": "javascript", ".jsx": "jsx", ".ts": "typescript", ".tsx": "tsx", ".go": "go", ".rs": "rust",
             ".rb": "ruby", ".sql": "sql", ".java": "java", ".c": "c", ".h": "c", ".cpp": "cpp", ".cc": "cpp",
             ".hpp": "cpp", ".css": "css"}


def _head(path, n):
    with open(path, "rb") as f:
        return f.read(n)


def _round_sig(x, d):
    if x <= 0:
        return 0
    import math
    n = 10 ** (math.floor(math.log10(x)) - (d - 1))
    return int(round(round(x / n) * n))


def _csv_schema(path, size, fn, ct):
    delim = "\t" if (fn.lower().endswith(".tsv") or "tab-separated" in (ct or "")) else ","
    limit = 64000
    whole = size <= limit
    raw = _head(path, limit)
    complete = whole or len(raw) < limit
    text = raw.decode("utf-8", "replace")
    if not complete:
        k = text.rfind("\n")
        if k < 0:
            return None
        text = text[:k]
    if not text.strip():
        return None
    rows = list(csv.reader(io.StringIO(text), delimiter=delim))
    if not rows:
        return None
    width = max(len(r) for r in rows)
    header = rows[0]
    n = len(rows) - 1
    count = n
    if not complete:
        if n < 1:
            return None
        first = len(text[:text.find("\n")].encode("utf-8")) + 1
        avg = (len(text.encode("utf-8")) - first + 1) / n
        count = _round_sig((size - first) / avg, 2)

    def ctype(i):
        seen = 0
        for r in rows[1:]:
            if seen >= 8:
                break
            v = (r[i] if i < len(r) else "").strip()
            if v:
                seen += 1
                if not re.match(r"^-?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$", v):
                    return "abc"
        return "123" if seen else "abc"

    cols = [[(header[i] if i < len(header) else "").strip() or f"col {i + 1}", ctype(i)] for i in range(min(200, width))]
    return {"rows": count, "est": not complete, "colCount": width, "cols": cols[:8]}


def _docx_blocks(path):
    with zipfile.ZipFile(path) as z:
        x = z.read("word/document.xml").decode("utf-8", "replace")
        try:
            st = z.read("word/styles.xml").decode("utf-8", "replace")
        except KeyError:
            st = ""
    names = {}
    for sid, nm in re.findall(r'<w:style\b[^>]*w:styleId="([^"]+)"[^>]*>.*?<w:name w:val="([^"]+)"', st, flags=re.S):
        names[sid] = nm.lower()
    body = x[x.find("<w:body"):] if "<w:body" in x else x
    blocks = []
    for m in re.finditer(r"<w:tbl>.*?</w:tbl>|<w:p[ >].*?</w:p>|<w:p/>", body, flags=re.S):
        seg = m.group(0)
        if seg.startswith("<w:tbl>"):
            rows = []
            for tr in re.findall(r"<w:tr[ >].*?</w:tr>", seg, flags=re.S)[:5]:
                cells = []
                for tc in re.findall(r"<w:tc[ >].*?</w:tc>", tr, flags=re.S)[:5]:
                    cells.append(_h.unescape("".join(re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", tc))).strip()[:60])
                rows.append(cells)
            if rows:
                blocks.append({"t": "table", "rows": rows})
        else:
            t = _h.unescape("".join(re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", seg))).strip()
            if not t:
                continue
            parts = []
            for run in re.findall(r"<w:r[ >].*?</w:r>", seg, flags=re.S):
                rt = _h.unescape("".join(re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", run)))
                if not rt:
                    continue
                bm = re.search(r'<w:b(?: w:val="([^"]*)")?\s*/>', run)
                bold = bool(bm) and (bm.group(1) or "1").lower() not in ("0", "false", "off")
                e = _h.escape(rt)
                parts.append(f"<strong>{e}</strong>" if bold else e)
            html_ = "".join(parts).strip() or _h.escape(t)
            sm = re.search(r'<w:pStyle w:val="([^"]+)"', seg)
            sname = names.get(sm.group(1), sm.group(1).lower()) if sm else ""
            tag = "p"
            hm = re.match(r"^heading\s*(\d)", sname)
            if sname in ("title",) or (hm and hm.group(1) == "1"):
                tag = "h1"
            elif hm and hm.group(1) == "2":
                tag = "h2"
            elif hm:
                tag = "h3"
            elif "<w:numPr>" in seg or sname.startswith("list"):
                tag = "li"
            blocks.append({"t": tag, "x": t[:3000], "h": html_[:6000]})
        if len(blocks) >= 16:
            break
    return blocks


_thumb_cache = {}


def lib_thumb(org, vid):
    """What Claude Science draws in a library card, by artifact kind."""
    if vid in _thumb_cache:
        return _thumb_cache[vid]
    a = cs.artifact_path(org, vid)
    out = {"kind": "icon"}
    try:
        if a and os.path.isfile(a["path"]):
            p, fn, ct = a["path"], a.get("filename") or "", a.get("content_type") or ""
            size = os.path.getsize(p)
            k = _kind(ct, fn)
            ext = os.path.splitext(fn.lower())[1]
            if k in ("image", "pdf"):
                out = {"kind": k}
            elif k == "csv" and size > 0:
                sc = _csv_schema(p, size, fn, ct)
                if sc:
                    out = {"kind": "table", **sc}
            elif k == "docx" and 0 < size <= 2 * 1024 * 1024:
                b = _docx_blocks(p)
                if b:
                    out = {"kind": "docx", "blocks": b}
            elif k == "markdown":
                t = _head(p, 32000).decode("utf-8", "replace")
                if t.strip():
                    out = {"kind": "markdown", "text": t[:2000]}
            elif k == "html":
                t = _head(p, 128000).decode("utf-8", "replace")
                interactive = re.search(r"plotly-graph-div|Plotly\.(?:newPlot|react)\b|cdn\.plot\.ly|plotly(?:\.min)?\.js|Bokeh\.(?:embed|documents)", t)
                out = {"kind": "html", "text": t} if (t.strip() and not interactive) else {"kind": "icon", "icon": "Globe"}
            elif k == "text" and ext in CODE_LANG:
                t = _head(p, 4000).decode("utf-8", "replace")
                lines = t.replace("\r\n", "\n").split("\n")[:40]
                out = {"kind": "code", "lang": CODE_LANG[ext], "text": "\n".join(lines)} if t.strip() else {"kind": "icon", "icon": "Code"}
    except Exception as e:  # a broken file just gets the icon
        out = {"kind": "icon", "error": str(e)[:200]}
    _thumb_cache[vid] = out
    return out


def thumb_image(org, vid, cache_dir, width=400):
    """A JPEG preview (first page for PDFs, scaled image otherwise). Returns (path, mime) or None."""
    a = cs.artifact_path(org, vid)
    if not a or not os.path.isfile(a["path"]):
        return None
    src = a["path"]
    fn = (a.get("filename") or "").lower()
    ct = (a.get("content_type") or "").lower()
    is_pdf = ct == "application/pdf" or fn.endswith(".pdf")
    if not is_pdf:
        if fn.endswith(".svg") or ct == "image/svg+xml" or fn.endswith(".gif") or os.path.getsize(src) < 300 * 1024:
            return src, ct or "application/octet-stream"
    os.makedirs(cache_dir, exist_ok=True)
    dst = os.path.join(cache_dir, f"{vid}-{width}.jpg")
    if not os.path.isfile(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        tmp = dst + f".{os.getpid()}.tmp.jpg"
        try:
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "82", "--resampleWidth", str(width), src, "--out", tmp],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=30)
            if os.path.isfile(tmp) and os.path.getsize(tmp) > 0:
                os.replace(tmp, dst)
        except Exception:
            pass
        finally:
            if os.path.exists(tmp):
                os.remove(tmp)
    if os.path.isfile(dst):
        return dst, "image/jpeg"
    return (None if is_pdf else (src, ct or "application/octet-stream"))


# ------------------------------------------------------------------ folders (This computer / Remote)
_APP = os.path.dirname(os.path.abspath(__file__))
FOLDERS = os.path.join(os.environ.get("CSV_HOME") or os.path.join(_APP, "workspace"), ".folders.json")


def _folders():
    import json
    try:
        d = json.load(open(FOLDERS))
        if isinstance(d, dict):
            d.setdefault("added", []); d.setdefault("removed", []); d.setdefault("mode", {})
            return d
    except Exception:
        pass
    return {"added": [], "removed": [], "mode": {}}


def _save_folders(d):
    import json
    tmp = FOLDERS + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, indent=1)
    os.replace(tmp, FOLDERS)


def host_roots(org):
    """Folders on this Mac that Claude may use: the ones Claude Science was granted (read from its settings, never
    changed) plus the ones added in this app, minus the ones removed here; each read-write ("rw") or read-only ("r")."""
    import json
    d = _folders()
    gone = set(d["removed"])
    roots, seen = [], set()
    try:
        p = json.load(open(os.path.join(cs.ROOT, "orgs", org, "preferences.json")))
        for g in ((p.get("approvalGrants") or {}).get("always") or {}).get("allow", {}).get("host", []) or []:
            mode, _, path = g.partition(":")
            if path and path not in gone and path not in seen:
                seen.add(path)
                roots.append({"path": path, "mode": d["mode"].get(path) or mode, "exists": os.path.isdir(path), "from": "claude-science"})
    except Exception:
        pass
    for a in d["added"]:
        path = a.get("path")
        if path and path not in gone and path not in seen:
            seen.add(path)
            roots.append({"path": path, "mode": d["mode"].get(path) or a.get("mode") or "rw", "exists": os.path.isdir(path), "from": "app"})
    return roots


def add_folder(path, mode="rw"):
    path = os.path.realpath(os.path.expanduser(str(path or "").strip()))
    if not os.path.isdir(path):
        raise ValueError("That folder doesn't exist.")
    home = os.path.realpath(os.path.expanduser("~"))
    bad = [os.path.realpath(cs.ROOT), os.path.join(home, ".ssh"), os.path.join(home, "Library", "Keychains"), os.path.join(home, ".claude")]
    if path in ("/", home, os.path.join(home, "Library")) or any(path == b or path.startswith(b + os.sep) for b in bad):
        raise ValueError("Pick a project or data folder, not your whole disk, home or Library folder, or a folder of settings and keys.")
    d = _folders()
    d["removed"] = [x for x in d["removed"] if x != path]
    if not any(a.get("path") == path for a in d["added"]):
        d["added"].append({"path": path, "mode": "r" if mode == "r" else "rw", "added_at": int(time.time() * 1000)})
    d["mode"][path] = "r" if mode == "r" else "rw"
    _save_folders(d)
    return path


def edit_folder(path, mode=None, remove=False):
    path = str(path or "")
    d = _folders()
    if remove:
        d["added"] = [a for a in d["added"] if a.get("path") != path]
        if path not in d["removed"]:
            d["removed"].append(path)
        d["mode"].pop(path, None)
    elif mode in ("r", "rw"):
        d["mode"][path] = mode
    else:
        raise ValueError("Nothing to change.")
    _save_folders(d)


def list_dir(path, roots):
    """List one folder under a granted root (read-only)."""
    real = os.path.realpath(path)
    if not any(real == os.path.realpath(r["path"]) or real.startswith(os.path.realpath(r["path"]) + os.sep) for r in roots):
        return {"error": "This folder isn't one Claude can use. Add it from Files → This computer → Add folder…"}
    out = []
    try:
        with os.scandir(real) as it:
            for e in it:
                if e.name.startswith(".") and e.name not in (".claude",):
                    continue
                try:
                    st = e.stat(follow_symlinks=True)
                    out.append({"name": e.name, "dir": e.is_dir(), "size": st.st_size, "mtime": int(st.st_mtime * 1000)})
                except OSError:
                    continue
    except OSError as ex:
        return {"error": str(ex)}
    out.sort(key=lambda x: (not x["dir"], x["name"].lower()))
    return {"path": real, "entries": out[:3000], "truncated": len(out) > 3000}
