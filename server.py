#!/usr/bin/env python3
"""Local viewer for Claude Science records, with compute console and a Claude Code panel.

Run:  python3 server.py   then open http://127.0.0.1:8517
Records are opened read-only; nothing under ~/.claude-science is modified.
"""
import glob
import csv
import json
import mimetypes
import os
import re
import secrets
import shlex
import shutil
import subprocess
import sys
import threading
import faulthandler, signal as _sig
import sdplat as P
if hasattr(_sig, "SIGUSR1"):
    faulthandler.register(_sig.SIGUSR1, all_threads=True)
try:
    APP_VERSION = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "VERSION")).read().strip()
except Exception:
    APP_VERSION = "dev"
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import cs
import features as F
import acct as ACCT
import memstore as M
import library as LIB

APP = os.path.dirname(os.path.abspath(__file__))
WS = os.environ.get("CSV_HOME") or os.path.join(APP, "workspace")
STATIC = os.path.join(APP, "static")
PORT = int(os.environ.get("CSV_PORT", "8517"))
def _find_claude():
    """Claude Code CLI of whoever runs the app: PATH, the usual install places, then an interactive login shell."""
    c = shutil.which("claude")
    if c:
        return c
    cands = P.claude_candidates()
    cands += sorted(glob.glob(os.path.expanduser("~/.nvm/versions/node/*/bin/claude")), reverse=True)
    for p in cands:
        p = os.path.expanduser(p)
        if os.access(p, os.X_OK):
            return p
    if P.IS_WIN:
        return None
    try:   # aliases/PATH set only in ~/.zshrc
        r = subprocess.run(["/bin/zsh", "-ilc", "command -v claude"], capture_output=True, text=True, timeout=15)
        line = (r.stdout.strip().splitlines() or [""])[-1]
        if line.startswith("/") and os.access(line, os.X_OK):
            return line
    except Exception:
        pass
    return None


CLAUDE = _find_claude()


_MODELS_CACHE = {}
def claude_models():
    """Model ids the installed Claude Code knows (read from its program file, cached by path and date),
    so a newer model shows up in the menu as soon as Claude Code is updated."""
    exe = CLAUDE if CLAUDE and os.path.exists(CLAUDE) else _find_claude()
    if not exe:
        return []
    try:
        real = os.path.realpath(exe); st = os.stat(real)
    except OSError:
        return []
    key = f"{real}|{st.st_size}|{int(st.st_mtime)}"
    if key in _MODELS_CACHE:
        return _MODELS_CACHE[key]
    cache = os.path.join(WS, ".models_cache.json")
    try:
        c = json.load(open(cache))
        if c.get("key") == key:
            _MODELS_CACHE[key] = c["ids"]; return c["ids"]
    except Exception:
        pass
    pat = re.compile(rb"claude-(fable|opus|sonnet|haiku)-(\d)-(\d{1,2})(?!\d)")
    found = set(); tail = b""
    try:
        with open(real, "rb") as f:
            while True:
                b = f.read(8 << 20)
                if not b:
                    break
                chunk = tail + b
                for m in pat.finditer(chunk):
                    found.add(m.group(0).decode())
                tail = chunk[-40:]
    except OSError:
        return []
    ids = sorted(found)
    _MODELS_CACHE[key] = ids
    try:
        json.dump({"key": key, "ids": ids}, open(cache, "w"))
    except Exception:
        pass
    return ids
TOKEN = secrets.token_urlsafe(24)          # required on every state-changing request
ALLOWED_HOSTS = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
for d in ("exports", "outputs", "runs"):
    os.makedirs(os.path.join(WS, d), exist_ok=True)
# stable, space-free names for the helper scripts (the app bundle path has spaces)
TOOLS = os.path.join(WS, "tools")
os.makedirs(TOOLS, exist_ok=True)
for _n, _src in (("cs.py", "cs.py"), ("h2.py", "h2.py"), ("loginguard.py", "loginguard.py"), ("mem.py", "memstore.py"), ("memmcp.py", "memmcp.py")):
    _l = os.path.join(TOOLS, _n)
    if os.path.islink(_l) or os.path.exists(_l):
        os.remove(_l)
    if P.IS_WIN:      # symlinks need administrator rights on Windows: copy (refreshed at every start)
        shutil.copy2(os.path.join(APP, _src), _l)
    else:
        os.symlink(os.path.join(APP, _src), _l)
if P.IS_WIN:
    shutil.copy2(os.path.join(APP, "sdplat.py"), os.path.join(TOOLS, "sdplat.py"))


def _install_guard_hook():
    """Claude Code PreToolUse hook: blocks Bash commands that would compute on a cluster login node."""
    d = os.path.join(WS, ".claude")
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, "settings.json")
    try:
        cfg = json.load(open(p))
    except Exception:
        cfg = {}
    if P.IS_WIN:      # double quotes work whether Claude Code runs the hook through Git Bash or cmd
        cmd = f'"{P.fwd(P.python_exe())}" "{P.fwd(os.path.join(TOOLS, "loginguard.py"))}" --hook'
    else:
        cmd = f"{shlex.quote(sys.executable)} {shlex.quote(os.path.join(TOOLS, 'loginguard.py'))} --hook"
    hooks = cfg.setdefault("hooks", {})
    pre = [h for h in hooks.get("PreToolUse", []) if "loginguard.py" not in json.dumps(h)]
    pre.append({"matcher": "Bash", "hooks": [{"type": "command", "command": cmd, "timeout": 30}]})
    hooks["PreToolUse"] = pre
    json.dump(cfg, open(p, "w"), indent=2)


_install_guard_hook()
AUDIT = {}


def _cs_assets():
    c = sorted(glob.glob(os.path.join(cs.ROOT, "runtime", "*", "web-dist", "assets")))
    return c[-1] if c else None


KEEP_ASSETS = os.path.join(WS, ".assets")


def _font_dir():
    """Dou Hua keeps its own copy of the fonts, icons and spreadsheet reader it shows, taken from this Mac's
    Claude Science install the first time it runs, so the app looks and works the same once Claude Science is gone.
    The copy stays on this Mac: it is not part of the app that is shared."""
    src = _cs_assets()
    try:
        os.makedirs(KEEP_ASSETS, exist_ok=True)
        if src:
            for pat in ("Anthropic*-*.woff2", "anthropicons-variable-*.woff2", "spreadsheetPreviewWorker-*.js"):
                for f in glob.glob(os.path.join(src, pat)):
                    dst = os.path.join(KEEP_ASSETS, os.path.basename(f))
                    if not os.path.exists(dst):
                        shutil.copy2(f, dst)
    except Exception as e:
        print("keeping fonts:", e, file=sys.stderr)
    return KEEP_ASSETS if glob.glob(os.path.join(KEEP_ASSETS, "anthropicons-variable-*.woff2")) else src


FONT_DIR = _font_dir()


def _fonts_css():
    if not FONT_DIR:
        return ""
    faces = [("Anthropic Sans", "AnthropicSans-Roman-Variable", "normal", "100 900"),
             ("Anthropic Sans", "AnthropicSans-Italic-Variable", "italic", "100 900"),
             ("Anthropic Serif", "AnthropicSerif-Roman-Variable", "normal", "100 900"),
             ("Anthropic Serif", "AnthropicSerif-Italic-Variable", "italic", "100 900"),
             ("Anthropic Mono", "AnthropicMono-Roman-Web", "normal", "400"),
             ("Anthropic Mono", "AnthropicMono-Italic-Web", "italic", "400"),
             ("Anthropicons-Variable", "anthropicons-variable", "normal", "400 700")]
    out = []
    for fam, stem, style, weight in faces:
        m = sorted(glob.glob(os.path.join(FONT_DIR, stem + "-*.woff2")), key=os.path.getmtime, reverse=True)
        if m:
            out.append(f"@font-face{{font-family:'{fam}';src:url('/fonts/{os.path.basename(m[0])}') format('woff2');"
                       f"font-style:{style};font-weight:{weight};font-display:swap}}")
    return "\n".join(out)


_peek_cache = {}


_cname = None


def _computer_name():
    global _cname
    if _cname is None:
        _cname = P.computer_name()
    return _cname


def art_peek(org, vid):
    if vid in _peek_cache:
        return _peek_cache[vid]
    a = cs.artifact_path(org, vid)
    out = {"kind": "other"}
    if a and os.path.isfile(a["path"]):
        fn, ct, size = a["filename"].lower(), a.get("content_type") or "", os.path.getsize(a["path"])
        out["size"] = size
        if ct.startswith("image/"):
            out["kind"] = "image"
        elif fn.endswith((".csv", ".tsv", ".txt.gz")) and not fn.endswith(".gz"):
            sep = "\t" if fn.endswith(".tsv") else ","
            with open(a["path"], "rb") as f:
                head = f.read(4096).decode("utf-8", "replace")
            first = head.splitlines()[0] if head else ""
            cols = next(csv.reader([first], delimiter=sep)) if first else []
            rows = None
            if size < 200 * 1024 * 1024:
                with open(a["path"], "rb") as f:
                    rows = sum(buf.count(b"\n") for buf in iter(lambda: f.read(1 << 20), b""))
                if rows and not head.endswith("\n") and size <= 4096:
                    rows += 1
                rows = max(0, (rows or 0) - 1)
            out.update(kind="table", rows=rows, cols=len(cols), first_col=cols[0] if cols else "")
        elif fn.endswith(".docx") and size < 100 * 1024 * 1024:
            # document preview like Claude Science's cards: the first paragraphs of the text
            try:
                import zipfile, html as _h
                with zipfile.ZipFile(a["path"]) as z:
                    x = z.read("word/document.xml").decode("utf-8", "replace")
                paras = []
                for p in re.findall(r"<w:p[ >].*?</w:p>", x, flags=re.S):
                    t = "".join(re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", p))
                    t = _h.unescape(t).strip()
                    if t:
                        paras.append(t[:400])
                    if len(paras) >= 14 or sum(map(len, paras)) > 2200:
                        break
                out.update(kind="doc", paras=paras)
            except Exception:
                pass
        elif size < 50 * 1024 * 1024 and fn.endswith((".md", ".markdown", ".txt")):
            with open(a["path"], "rb") as f:
                head = f.read(3000).decode("utf-8", "replace")
            paras = [re.sub(r"^#+\s*|\*\*|__|`", "", p).strip() for p in re.split(r"\n\s*\n", head)]
            out.update(kind="doc", paras=[p[:400] for p in paras if p][:14], head=head[:900])
        elif size < 50 * 1024 * 1024 and (ct.startswith("text/") or fn.endswith((".py", ".r", ".md", ".json", ".sh", ".txt", ".yaml", ".yml", ".html", ".log", ".ipynb"))):
            with open(a["path"], "rb") as f:
                out.update(kind="text", head=f.read(900).decode("utf-8", "replace"))
    _peek_cache[vid] = out
    return out


def system_append():
    _all = cs.conda_envs()
    envs = ", ".join(e["name"] for e in _all if e.get("owner") != "you")
    own = cs.own_conda()
    own_envs = ", ".join(e["name"] for e in _all if e.get("owner") == "you")
    own_line = (f"\n- 用户自己的 conda 在 {own}（环境：{own_envs}）。需要装包时只装到这里：新建环境 `{own}/bin/conda create -y -n <名字> python=3.11 <包>`，"
                f"或装进用户自己的环境；运行用 `{own}/envs/<env>/bin/python`。") if own else \
               "\n- 这台电脑上没有用户自己的 conda；需要新环境时先问用户。"
    return f"""你在一个本地查看器里，帮用户分析 Claude Science 的历史记录并做计算。
- 记录在 {cs.ROOT}（只读！绝不能修改、删除或写入这个目录里的任何东西，包括各会话的工作区 workspaces/ 和里面的 git 仓库）。要接着做那里的工作，先把需要的文件或仓库复制到当前目录（如 `cp -R <路径> outputs/<名字>`），在副本上改；读 git 仓库用 `git --no-optional-locks -C <路径> log/status/diff`。这个目录一旦改动，用户可能就没法把 Claude Science 的工作加到 Claude 里。
- 用 `python3 tools/cs.py ...` 查询记录（只读）：sessions / show / search / artifacts / cells / jobs / envs / sql。先 `--help` 看用法。
- 用户在界面里打开的会话会导出到 exports/ 下的 markdown 文件。
- 分析产生的文件（报告、图、表）写到 outputs/ 下。图存 png/svg。画了图之后，一定要在回复里用 markdown 图片语法引用它，例如 `![图1 说明](outputs/fig1.png)`（路径相对工作目录），界面会直接把图显示在对话里。
- 也可以用 `![说明](/Users/...)` 引用 Claude Science 会话工作区或 artifacts 里已有的图片（绝对路径），界面同样会显示。
- 本地计算：Claude Science 留下的 conda 环境在 {cs.CONDA_ENVS}/<env>/bin/（可用：{envs}）。可以直接运行（`{cs.CONDA_ENVS}/<env>/bin/python script.py`），但它们在 Claude Science 的文件夹里，只读：绝不往里装包、升级或删除（pip/conda/R install 都不行）。{own_line}
- Skills: Claude Science's skills are installed as project skills (.claude/skills). Some mention Claude Science APIs (host.compute, c.submit_job, c.call_command, kernels); in this app use local conda envs and h2.py instead.
- Figures made in this workspace or in Claude Science: when the user asks about what a figure shows (genes, values, overlaps, counts), find the table or script that produced it (same folder in outputs/, the session's code cells or artifacts) and answer from that data. Do not read numbers or gene names off the picture by cropping or zooming it unless no underlying data exists; if so, say that the answer comes from the image and may miss labels.
- When you tell the user where a file or folder is, write its full absolute path in backticks (for files in outputs/: `{P.fwd(WS)}/outputs/…`), one path per file, never only the part after the working folder: the user does not know which folder that is. (Image links in markdown `![..](outputs/..)` stay relative; that is only for showing the picture.)
- Answer in the language the user writes in."""


def rule_paths(p):
    """A folder as Claude Code's permission rules spell an absolute path ("//" + path). On Windows Claude Code
    matches C:\\Users\\x as /c/Users/x, so both spellings are given."""
    if not P.IS_WIN:
        return ["/" + p]
    f = P.fwd(p)
    out = ["//" + f.lstrip("/")]
    if re.match(r"^[A-Za-z]:/", f):
        out.append("//" + f[0].lower() + f[2:])
    return out


def for_this_os(text):
    """On Windows: Claude Code's Bash tool is Git Bash, `python3` may not exist and conda envs keep python.exe
    in the env folder itself. Say so, and name the Python that runs this app."""
    if not P.IS_WIN:
        return text
    py = shlex.quote(P.fwd(P.python_exe()))
    text = text.replace("python3 tools/", py + " tools/").replace("`h2.py ", f"`{py} tools/h2.py ")
    return text + f"""
- This computer runs Windows. Your Bash tool is Git Bash: use forward slashes in paths (C:/Users/...), and run Python as {py} (plain `python3` may be missing or open the Microsoft Store).
  Conda on Windows: the interpreter is <env>/python.exe (not <env>/bin/python), conda is <base>/Scripts/conda.exe, R is <env>/Scripts/Rscript.exe or <env>/Lib/R/bin/Rscript.exe.
  To show a figure, reference it with forward slashes, e.g. `![Fig 1](outputs/fig1.png)` or `![x](C:/Users/NAME/...)`."""


def request_context(org, root, req, decision, answer=None):
    """What Claude Code is told when you answer, in Dou Hua, a request a Claude Science session was waiting on."""
    ws = cs.workspace_dir(org, root)
    kind = req.get("kind") or ""
    head = ("[Claude Science request] Claude Science no longer runs this session; it continues here with you. "
            f"When it stopped it was waiting on the user (request kind: {kind}). Its session folder {ws} is read-only: "
            "copy what you need into the current folder first and work on the copy (adapting paths).")
    if kind in ("local_exec", "remote_exec", "byoc_kernel"):
        what = (f"a {req.get('tool') or 'shell'} command" + (f" in the conda env `{req['environment']}`" if req.get("environment") else "")
                + (f" on {req['provider']}" if req.get("provider") else ""))
        body = f"It asked to run {what}" + (f" (it asked because: {req['auto_mode_reason']})" if req.get("auto_mode_reason") else "") + \
               (f"; summary: {req['summary']}" if req.get("summary") else "") + f":\n```\n{req.get('code') or ''}\n```"
        if decision == "allow":
            tail = ("The user allowed it in Dou Hua. Do this step yourself now, on a copy outside Claude Science's folder, "
                    "then report what happened, and ask before anything further that publishes, pushes, deletes or spends money. "
                    "Cluster work goes through h2.py submit (compute nodes only, never the login node).")
        else:
            tail = "The user did not allow it: don't run it unless they ask you to."
        return f"{head}\n{body}\n{tail}"
    if kind == "usage_checkpoint":
        lim = {"five_hour": "5-hour", "seven_day": "weekly", "seven_day_oauth_apps": "weekly"}.get(req.get("claim") or "", "usage")
        body = f"It had paused at a usage checkpoint (approaching the {lim} limit; resets {req.get('resets_at') or 'later'})."
        if decision in ("allow", "keep_going"):
            return (f"{head}\n{body}\nThe user chose Keep going: carry on with the task from where the session stopped (read the end of "
                    "the exported conversation first), and ask before anything that publishes, pushes, deletes or spends money.")
        return f"{head}\n{body}\nThe user chose to stop here for now."
    if kind == "ask":
        qn = req.get("question") or {}
        body = f"It had asked the user: {qn.get('question') or ''}" + (f" (options: {', '.join(qn.get('options') or [])})" if qn.get("options") else "")
        return f"{head}\n{body}\n" + (f"The user's answer: {answer}" if answer else "The user did not answer it.")
    desc = req.get("summary") or req.get("description") or req.get("message") or req.get("label") or ""
    body = f"Details: {desc}" + (f"\n```\n{req['code']}\n```" if req.get("code") else "")
    if decision == "allow":
        return f"{head}\n{body}\nThe user said to go ahead in Dou Hua: do what it was about to do yourself, if it still makes sense, and ask when unsure."
    return f"{head}\n{body}\nThe user did not go ahead with it."


def extra_compute_prompt():
    out = []
    if F.modal_status()["connected"]:
        out.append("- Modal is connected (the user's own account): for serverless GPU work you may write a Modal app and run it with `modal run`.")
    for e in F.endpoints():
        key = ("CSV_ENDPOINT_" + re.sub(r"\W", "_", e["name"]).upper() + "_KEY") if e["has_key"] else None
        out.append(f"- Model endpoint `{e['name']}` ({e.get('kind', 'nim')}): {e['url']}" + (f" — API key in the environment variable ${key}" if key else ""))
    return "\n".join(out)


def compute_prompt(enabled, prefer=None):
    c = F.cluster_info(prefer=prefer)
    if not c:
        return "- No SSH compute cluster is set up: run everything on this machine."
    if not enabled:
        return f"- Compute ({c['alias']}) is off for this request: do not ssh to it; run only on this machine."
    notes = F.write_notes(cs.default_org())
    h2 = ""
    if c["hoffman2"]:
        h2 = (" Hoffman2: default qos pi_shared24 (≤24 h, starts fastest); use --qos highp only for >24 h. Keep --mem ≤ 128G."
              "")
    rule = ("\n  ABSOLUTE RULE: never run computation on the cluster login node — no python/R/conda run/scripts/tar/gzip/sorting big files there, not even \"quickly\"."
            " Everything that computes goes into a Slurm job on a compute node (h2.py submit). The login node is only for ls/cat/squeue/sacct/mkdir/cp/scp/sbatch."
            " A guard blocks violations; if it blocks you, submit a job instead.")
    return f"""- Compute: the SSH cluster `{c['alias']}` ({c['hostname']}, {c['scheduler']}, scratch {c['scratch']}) is connected and the user has pre-approved using it. Decide yourself where work runs, without asking:
  * small/quick work (< ~10 min, < ~8 GB RAM, no GPU, data already local) → run locally in a conda env;
  * heavy work (long, large memory, GPU, many jobs, or data that lives on the cluster) → submit it with `python3 tools/h2.py`.
  h2.py usage: `h2.py submit --name NAME --cpus 4 --mem 16G --time 04:00:00 [--gpus 1] [--qos Q] [--partition P] [--env CONDA_ENV_ON_CLUSTER] [--upload local files…] --cmd "<shell>"` (or `--script file.sh`), then `h2.py wait ID` (returns after ≤9 min; call again until it ends), `h2.py log ID`, `h2.py fetch ID` (copies the job's ./out/ to outputs/jobs/ID/), `h2.py status`, `h2.py cancel ID`, `h2.py run "<light shell cmd>"` only for light login-node checks (ls, head, squeue, sacct).
  Write results inside the job to ./out/ so fetch brings them back. Read {notes} (what Claude Science learned about this cluster: queues, limits, environments) before the first submission.{h2}{rule} If the login node does not answer, retry a few times with pauses before giving up. When the job ends, fetch the outputs, check them, and show the key figures/tables in the reply."""


def _qs(path):
    u = urllib.parse.urlparse(path)
    return u.path, {k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}


_queue_cache = {}
THREADS = os.path.join(WS, ".threads.json")
CC_PROJECT = os.path.expanduser("~/.claude/projects/" + re.sub(r"[^A-Za-z0-9]", "-", WS))


_META_RE = re.compile(r"\s*\[Image: (original|source)\b[^\]]*\]\s*$")


def img_size(p):
    """(width, height) of a PNG or JPEG file, read from its header; None for anything else."""
    try:
        with open(p, "rb") as f:
            h = f.read(26)
            if h[:8] == b"\x89PNG\r\n\x1a\n":
                return int.from_bytes(h[16:20], "big"), int.from_bytes(h[20:24], "big")
            if h[:2] != b"\xff\xd8":
                return None
            f.seek(2)
            for _ in range(500):
                b = f.read(1)
                while b and b != b"\xff":
                    b = f.read(1)
                while b == b"\xff":
                    b = f.read(1)
                if not b:
                    return None
                mk = b[0]
                ln = int.from_bytes(f.read(2), "big")
                if mk in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    d = f.read(5)
                    return int.from_bytes(d[3:5], "big"), int.from_bytes(d[1:3], "big")
                f.seek(ln - 2, 1)
    except Exception:
        return None
    return None


def same_figure(att):
    """An image in outputs/ with exactly the attached picture's pixel size (a pasted or dragged copy of it)."""
    sz = img_size(att)
    if not sz or sz[0] * sz[1] < 200 * 200:
        return None
    best, n = None, 0
    for dp, dn, fn in os.walk(os.path.join(WS, "outputs")):
        dn[:] = [d for d in dn if not d.startswith(".")]
        for f in fn:
            if not f.lower().endswith((".png", ".jpg", ".jpeg")):
                continue
            n += 1
            if n > 20000:
                return best[0] if best else None
            fp = os.path.join(dp, f)
            if os.path.realpath(fp) == att or img_size(fp) != sz:
                continue
            try:
                mt = os.path.getmtime(fp)
            except OSError:
                continue
            if best is None or mt > best[1]:
                best = (fp, mt)
    return best[0] if best else None


def _meta_note(ev):
    if ev.get("isMeta"):
        return True
    c = (ev.get("message") or {}).get("content")
    if isinstance(c, str):
        return bool(_META_RE.match(c))
    if isinstance(c, list) and c and all(isinstance(b, dict) and b.get("type") == "text" for b in c):
        return all(_META_RE.match(b.get("text") or "") for b in c)
    return False


def threads():
    try:
        return json.load(open(THREADS))
    except Exception:
        return {}


def save_thread(root, sid):
    t = threads()
    if t.get(root) != sid:
        t[root] = sid
        json.dump(t, open(THREADS, "w"))


def cc_lines(sid):
    if not re.fullmatch(r"[0-9a-f-]{36}", sid or ""):
        return []
    p = os.path.join(CC_PROJECT, sid + ".jsonl")
    if not os.path.isfile(p):
        # the workspace folder moved (another version, another place): the session id is unique, find it anywhere
        hits = glob.glob(os.path.join(os.path.dirname(CC_PROJECT), "*", sid + ".jsonl"))
        if not hits:
            return []
        p = max(hits, key=os.path.getmtime)
    out = []
    with open(p) as f:
        for line in f:
            try:
                out.append(json.loads(line))
            except Exception:
                out.append({})
    return out


# ---- plan limits (5-hour and weekly windows) and context left: read from Claude Code's own output
# (each answer carries a rate_limit_event with the account's window usage), so no sign-in data is ever read.
LIMITS = os.path.join(WS, ".plan_limits.json")
CTXWIN = os.path.join(WS, ".context_windows.json")
_lim_lock = threading.Lock()
_probe_lock = threading.Lock()


def _read_json(p, default):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def _write_json(p, d):
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(d, f)
    os.replace(tmp, p)


def save_limits(info):
    if not isinstance(info, dict):
        return
    with _lim_lock:
        d = _read_json(LIMITS, {})
        w = d.get("windows") or {}
        for k, v in (info.get("unifiedWindows") or {}).items():
            if isinstance(v, dict):
                w[k] = {"utilization": v.get("utilization"), "resets_at": v.get("resetsAt"), "status": v.get("status")}
        t = info.get("rateLimitType")
        if t and info.get("status") == "rejected" and not (info.get("unifiedWindows") or {}).get(t):
            w.setdefault(t, {}).update(status="rejected", resets_at=info.get("resetsAt"))
        d.update(windows=w, overage=info.get("overageStatus"), using_overage=bool(info.get("isUsingOverage")), at=time.time())
        try:
            _write_json(LIMITS, d)
        except OSError:
            pass


def save_ctxwin(model_usage):
    if not isinstance(model_usage, dict):
        return
    with _lim_lock:
        d = _read_json(CTXWIN, {})
        ch = False
        for m, u in model_usage.items():
            cw = (u or {}).get("contextWindow") if isinstance(u, dict) else None
            if isinstance(cw, int) and cw > 0 and d.get(m) != cw:
                d[m] = cw
                ch = True
        if ch:
            try:
                _write_json(CTXWIN, d)
            except OSError:
                pass


def _claude_env(exe):
    env = dict(os.environ)
    for k in ("CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SSE_PORT"):
        env.pop(k, None)
    env["PATH"] = os.path.dirname(exe) + os.pathsep + os.path.expanduser("~/.local/bin") + os.pathsep + env.get("PATH", "")
    return env


def probe_limits():
    """Ask Claude Code for one tiny answer (Haiku, no tools, no settings, not saved) to read the current windows."""
    if not _probe_lock.acquire(blocking=False):
        with _probe_lock:                      # another probe is running: use its answer
            return _read_json(LIMITS, {})
    try:
        exe = CLAUDE if CLAUDE and os.access(CLAUDE, os.X_OK) else _find_claude()
        if not exe:
            return _read_json(LIMITS, {})
        d = os.path.join(WS, ".probe")
        os.makedirs(d, exist_ok=True)
        cmd = [exe, "-p", "--output-format", "stream-json", "--verbose", "--model", "haiku", "--no-session-persistence",
               "--tools", "", "--strict-mcp-config", "--disable-slash-commands", "--setting-sources", "", "--max-turns", "1"]
        r = subprocess.run(cmd, input="Reply with the single word: ok", cwd=d, env=_claude_env(exe),
                           capture_output=True, text=True, timeout=90)
        got = False
        for line in (r.stdout or "").splitlines():
            try:
                ev = json.loads(line)
            except Exception:
                continue
            if ev.get("type") == "rate_limit_event":
                save_limits(ev.get("rate_limit_info"))
                got = True
            elif ev.get("type") == "result":
                save_ctxwin(ev.get("modelUsage"))
        out = _read_json(LIMITS, {})
        if not got:
            out = dict(out, error=("Couldn't read plan limits from Claude Code. " +
                                   ((r.stderr or r.stdout or "").strip().splitlines() or [""])[-1][:200]).strip())
        return out
    except Exception as e:
        return dict(_read_json(LIMITS, {}), error=f"Couldn't read plan limits: {e}")
    finally:
        _probe_lock.release()


def context_info(key):
    """How full the conversation's Claude Code context is, from the last answer in its transcript."""
    sid = threads().get(key) if key else None
    if not sid or not re.fullmatch(r"[0-9a-f-]{36}", sid):
        return {}
    p = os.path.join(CC_PROJECT, sid + ".jsonl")
    try:
        with open(p, "rb") as f:
            f.seek(0, 2)
            n = f.tell()
            f.seek(max(0, n - 4_000_000))
            lines = f.read().decode("utf-8", "replace").splitlines()
    except OSError:
        return {}
    compacted = False
    for line in reversed(lines):
        try:
            ev = json.loads(line)
        except Exception:
            continue
        if ev.get("isSidechain"):
            continue
        if ev.get("type") == "system" and ev.get("subtype") == "compact_boundary":
            compacted = True
            continue
        m = ev.get("message") if ev.get("type") == "assistant" else None
        u = (m or {}).get("usage") if isinstance(m, dict) else None
        if not u or m.get("model") == "<synthetic>":
            continue
        used = sum(int(u.get(k) or 0) for k in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens", "output_tokens"))
        if compacted:
            used = 0
        model = m.get("model") or ""
        win = _read_json(CTXWIN, {}).get(model) or (1_000_000 if re.match(r"claude-(opus|sonnet|haiku|fable)-[5-9]", model) else 200_000)
        return {"used": used, "window": win, "model": model, "compacted": compacted,
                "pct": round(min(100.0, 100.0 * used / win), 1) if win else None}
    return {}


# ---- which conversation made which file in outputs/ (Claude Science lists a session's own files only)
OUT_INDEX = os.path.join(WS, ".outputs_index.json")
_out_lock = threading.Lock()


def outputs_snapshot():
    base = os.path.join(WS, "outputs")
    snap = {}
    for dp, dn, fn in os.walk(base):
        dn[:] = [d for d in dn if not d.startswith(".")]
        for f in fn:
            if f.startswith("."):
                continue
            p = os.path.join(dp, f)
            try:
                snap[os.path.relpath(p, WS)] = os.stat(p).st_mtime
            except OSError:
                pass
        if len(snap) > 50000:
            break
    return snap


def outputs_index():
    try:
        d = json.load(open(OUT_INDEX))
        return d if isinstance(d, dict) else {}
    except Exception:
        return {}


def _save_outputs_index(idx):
    tmp = OUT_INDEX + ".tmp"
    with open(tmp, "w") as f:
        json.dump(idx, f)
    os.replace(tmp, OUT_INDEX)


def attribute_outputs(before, key, project_id):
    """Credit the files a run wrote or changed in outputs/ to that run's conversation."""
    if not key:
        return
    after = outputs_snapshot()
    new = [p for p, t in after.items() if before.get(p) != t]
    if not new:
        return
    with _out_lock:
        idx = outputs_index()
        now = int(time.time() * 1000)
        for p in new:
            idx[p] = {"key": key, "project": project_id or "", "t": now}
        _save_outputs_index(idx)


def backfill_outputs():
    """Files made before this index existed: credit each to the one conversation whose transcript names it."""
    try:
        snap = outputs_snapshot()
        with _out_lock:
            idx = outputs_index()
            todo = [p for p in snap if p not in idx]
            if not todo:
                return
            try:
                threads = json.load(open(os.path.join(WS, ".threads.json")))
            except Exception:
                threads = {}
            hits = {p: set() for p in todo}
            for key, sid in (threads or {}).items():
                fp = os.path.join(CC_PROJECT, str(sid) + ".jsonl")
                if not re.fullmatch(r"[0-9a-f-]{36}", str(sid)) or not os.path.isfile(fp):
                    continue
                txt = open(fp, errors="ignore").read()
                for p in todo:
                    if p in txt or ("/" in p and p.split("/", 1)[1] in txt):
                        hits[p].add(key)
            changed = False
            for p, ks in hits.items():
                if len(ks) == 1:
                    idx[p] = {"key": ks.pop(), "project": "", "t": int(snap[p] * 1000)}
                    changed = True
            if changed:
                _save_outputs_index(idx)
    except Exception:
        pass


CTX_MARKS = ("[界面上下文]", "[References from the composer]", "[Claude Science request]")
USER_MARK = "\n\n[User message]\n"


def cc_history(sid):
    msgs = []
    for i, o in enumerate(cc_lines(sid)):
        if o.get("type") not in ("user", "assistant") or o.get("isMeta") or o.get("isSidechain"):
            continue
        m = o.get("message") or {}
        try:
            pm = cs.parse_message(m)
        except Exception:
            continue
        for b in pm["blocks"]:
            t = b.get("text") or ""
            if b["type"] == "text" and t.startswith(CTX_MARKS):
                if USER_MARK in t:
                    b["text"] = t.split(USER_MARK, 1)[1]
                else:
                    b["text"] = t.split("\n\n", 1)[1] if "\n\n" in t else ""
        pm["idx"] = i
        pm["ts"] = o.get("timestamp")
        msgs.append(pm)
    return msgs


def ssh_cmd(alias, remote, timeout=30, stdin=None):
    cmd = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10", alias, remote]
    r = subprocess.run(cmd, input=stdin, capture_output=True, text=True, timeout=timeout)
    return r.returncode, r.stdout, r.stderr


def provider_alias(org, name=None):
    for p in cs.providers(org):
        if p["host_alias"] and (name is None or p["name"] == name):
            return p["host_alias"]
    return None



def _docx_modified(fp):
    """The Word file's own last-modified time (docProps/core.xml dcterms:modified), as Claude Science shows it."""
    import zipfile
    try:
        if not fp or not os.path.isfile(fp):
            return None
        with zipfile.ZipFile(fp) as z:
            if "docProps/core.xml" not in z.namelist():
                return None
            x = z.read("docProps/core.xml")[:200000].decode("utf-8", "replace")
        m = re.search(r"<dcterms:modified[^>]*>([^<]+)</dcterms:modified>", x)
        return m.group(1).strip() if m else None
    except Exception:
        return None


def ui_effective():
    """This app's settings over the defaults Claude Science already had (read only), e.g. its contact email."""
    u = F.ui_get()
    try:
        dflt = ACCT.cs_defaults(ACCT.cs_active_org() or cs.default_org())
    except Exception:
        dflt = {}
    if u.get("contact_email_removed"):
        dflt.pop("contact_email", None)
    out = {**dflt, **u}
    if u.get("contact_email_removed"):
        out["contact_email"] = ""
    return out

class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        pass

    # ------------------------------------------------------------ helpers
    def _json(self, obj, code=200, headers=None):
        b = json.dumps(obj, ensure_ascii=False, default=str).encode()
        self.send_response(code)
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(b)

    def _bytes(self, b, ctype):
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(b)

    def _file(self, path, ctype=None, download_name=None, cache=False):
        ctype = ctype or mimetypes.guess_type(path)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/json", "application/javascript"):
            ctype += "; charset=utf-8"
        size = os.path.getsize(path)
        start, end = 0, size - 1
        m = re.fullmatch(r"bytes=(\d*)-(\d*)", (self.headers.get("Range") or "").strip())
        partial = bool(m and (m.group(1) or m.group(2)) and size > 0)
        if partial:
            a, b = m.group(1), m.group(2)
            if a == "":
                start = max(0, size - int(b))
            else:
                start = int(a)
                end = min(int(b), size - 1) if b else size - 1
            if start > end or start >= size:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
        self.send_response(206 if partial else 200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1 if size else 0))
        if partial:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        if cache:
            self.send_header("Cache-Control", "max-age=86400")
        if download_name:
            self.send_header("Content-Disposition", f"inline; filename*=UTF-8''{urllib.parse.quote(download_name)}")
        self.end_headers()
        with open(path, "rb") as f:
            if not partial:
                shutil.copyfileobj(f, self.wfile)
                return
            f.seek(start)
            left = end - start + 1
            while left > 0:
                chunk = f.read(min(left, 1 << 20))
                if not chunk:
                    break
                self.wfile.write(chunk)
                left -= len(chunk)

    def _org(self, q):
        return q.get("org") or cs.default_org()

    def _host_ok(self):
        return self.headers.get("Host") in ALLOWED_HOSTS

    def _stream_start(self):
        self.send_response(200)
        self.send_header("Content-Type", "application/x-ndjson; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "close")
        self.end_headers()
        self.close_connection = True

    def _emit(self, obj):
        self.wfile.write((json.dumps(obj, ensure_ascii=False) + "\n").encode())
        self.wfile.flush()

    # ---------------------------------------------------------------- GET
    def do_GET(self):
        if not self._host_ok():
            return self._json({"error": "bad host"}, 403)
        path, q = _qs(self.path)
        try:
            if path in ("/", "/index.html"):
                html = open(os.path.join(STATIC, "index.html"), encoding="utf-8").read()
                html = html.replace("__CSV_TOKEN__", TOKEN).replace("__CSV_WS__", P.fwd(WS)).replace("/*__FONTS__*/", _fonts_css())
                return self._bytes(html.encode(), "text/html; charset=utf-8")
            if re.fullmatch(r"/static/(cs(9|10)\.(css|js)|cz1[1234]\.(css|js)|czd\.css|latex\.js|mdcs\.js|dhanim\.js|help\.md)", path):
                p = os.path.join(STATIC, os.path.basename(path))
                if os.path.isfile(p):
                    ct = ("text/css; charset=utf-8" if p.endswith(".css") else "text/markdown; charset=utf-8" if p.endswith(".md")
                          else "application/javascript; charset=utf-8")
                    return self._bytes(open(p, "rb").read(), ct)
                return self._json({"error": "not found"}, 404)
            if path == "/csworker/spreadsheet.js" and FONT_DIR:
                # Claude Science's own xlsx reader, served from the user's local Claude Science install (not bundled)
                m = sorted(glob.glob(os.path.join(FONT_DIR, "spreadsheetPreviewWorker-*.js")))
                if m and os.path.isfile(m[-1]):
                    return self._file(m[-1], "text/javascript", cache=True)
                return self._json({"error": "not found"}, 404)
            if path.startswith("/fonts/") and FONT_DIR:
                name = os.path.basename(path)
                p = os.path.join(FONT_DIR, name)
                if re.fullmatch(r"(Anthropic[\w-]+|anthropicons-variable-\w+)\.woff2", name) and os.path.isfile(p):
                    return self._file(p, "font/woff2", cache=True)
                return self._json({"error": "not found"}, 404)
            org = self._org(q)
            if path == "/api/orgs":
                return self._json(cs.list_orgs())
            if path == "/api/projects":
                ps = ACCT.apply_project_overlay(cs.list_projects(org)) + [dict(p, local=True) for p in ACCT.local_projects()]
                if q.get("hidden") != "1":
                    ps = [x for x in ps if not x.get("deleted_at")]
                return self._json(ps)
            if path == "/api/sessions":
                rows = cs.list_sessions(org, q.get("project") or None, q.get("q") or None,
                                        int(q.get("limit", 100)), int(q.get("offset", 0)),
                                        hidden=q.get("hidden") == "1")
                if q.get("pinned") == "1":
                    rows = [r for r in rows if r.get("starred_at")]
                if q.get("hidden") != "1":
                    dels = ACCT.deleted_project_ids()
                    if dels and (q.get("project") or "") not in dels:
                        rows = [r for r in rows if r.get("project_id") not in dels]
                return self._json(rows)
            if path == "/api/session":
                meta = cs.session_meta(org, q["id"])
                root = meta["root_frame_id"] or meta["id"]
                meta["job_count"] = len(cs.list_jobs(org, root, limit=10000))
                meta["cell_count"] = cs.code_cells(org, root, limit=0)["total"]
                meta["workspace_exists"] = os.path.isdir(cs.workspace_dir(org, root))
                meta["workspace_status"] = cs.workspace_status(org, root)
                return self._json(meta)
            if path == "/api/messages":
                return self._json(cs.get_messages(org, q["id"], int(q.get("offset", 0)), int(q.get("limit", 300)),
                                                  tail=q.get("tail") == "1", align=q.get("align") == "1"))
            if path == "/api/allfiles":
                return self._json(cs.recent_artifacts(org, q.get("q") or None, q.get("type") or None,
                                                      int(q.get("limit", 120)), int(q.get("offset", 0))))
            if path == "/api/palette":
                return self._json(cs.palette(org, q.get("project") or None))
            if path == "/api/home":
                # no Claude Science records on this computer: the home page still shows this app's own projects
                h = cs.home(org) if org else {"projects": [], "now": [], "recent": [], "waiting": 0, "running": 0}
                hidden = q.get("hidden") == "1"
                h["projects"] = ACCT.apply_project_overlay(h["projects"])
                lss = F.local_sessions()
                for lp in ACCT.local_projects(include_deleted=hidden):
                    mine = [x for x in lss if x.get("project_id") == lp["id"]]
                    h["projects"].append({"id": lp["id"], "name": lp["name"], "description": lp.get("description") or "",
                                          "sessions": len(mine), "waiting": 0, "running": 0, "local": True, "example": False,
                                          "pinned_at": lp.get("pinned_at"), "archived_at": lp.get("archived_at"),
                                          "deleted_at": lp.get("deleted_at") or (lp.get("updated_at") if lp.get("deleted") else None),
                                          "last_active": max([x.get("updated_at") or 0 for x in mine] + [lp.get("updated_at") or 0])})
                # this app's own sessions (started here, with or without Claude Science on the computer) are on the
                # home page too: running ones in "now", the others among recent sessions
                pnames = {p["id"]: p.get("name") for p in h["projects"]}
                for x in cs.apply_overlay(cs.default_org(), lss):
                    if x.get("hidden"):
                        continue
                    it = {"id": x["id"], "name": x.get("name") or "Untitled", "project_id": x.get("project_id") or "",
                          "project_name": pnames.get(x.get("project_id")) or "No project",
                          "status": "completed", "status_line": "", "updated_at": x.get("updated_at") or 0,
                          "completed_at": x.get("updated_at") or 0, "local": True}
                    if F.active_run(x["id"]):
                        it.update(status="processing", kind="running"); h["now"].append(it); h["running"] = h.get("running", 0) + 1
                    else:
                        it["finished_at"] = it["updated_at"]; h["recent"].append(it)
                h["recent"] = sorted(h["recent"], key=lambda x: -(x.get("finished_at") or 0))[:10]
                # projects you deleted in this app are left out (with their sessions) unless hidden ones are shown
                dels = ACCT.deleted_project_ids()
                if not hidden and dels:
                    h["projects"] = [x for x in h["projects"] if x["id"] not in dels]
                    h["now"] = [x for x in h["now"] if x.get("project_id") not in dels]
                    h["recent"] = [x for x in h["recent"] if x.get("project_id") not in dels]
                    h["waiting"] = sum(1 for x in h["now"] if x.get("kind") == "needs_input")
                # pinned projects first (latest pin on top), then by last activity
                h["projects"].sort(key=lambda x: (0 if x.get("pinned_at") else 1, -(x.get("pinned_at") or 0), -(x.get("last_active") or 0)))
                try:
                    ao = json.load(open(os.path.join(cs.ROOT, "active-org.json")))
                    h["active_org"] = {"id": ao.get("org_uuid"), "name": ao.get("org_name")}
                except Exception:
                    h["active_org"] = None
                return self._json(h)
            if path == "/api/dashboard":
                return self._json(cs.dashboard(org))
            if path == "/api/memories":
                return self._json(M.list_memories(org, q.get("q") or None, q.get("project") or None,
                                                   q.get("session") or None, q.get("evidence") or None,
                                                   int(q.get("limit", 100)), int(q.get("offset", 0))))
            if path == "/api/export":
                fid = cs.resolve_frame(org, q["id"])
                body = cs.export_markdown(org, fid).encode("utf-8")
                name = (cs.session_meta(org, fid).get("name") or fid[:8]) + ".md"
                self.send_response(200)
                self.send_header("Content-Type", "text/markdown; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Content-Disposition", f"attachment; filename*=UTF-8''{urllib.parse.quote(name)}")
                self.end_headers(); self.wfile.write(body); return
            if path == "/api/memtree":
                return self._json(M.tree(org))
            if path == "/api/memrows":
                return self._json(M.entity_rows(org, q.get("entity") or "profile", int(q.get("limit", 400)), int(q.get("offset", 0))))
            if path == "/api/memsearch":
                return self._json(M.search_rows(org, q.get("q") or ""))
            if path == "/api/memcats":
                return self._json(M.categories(org))
            if path == "/api/audit":
                return self._json(AUDIT)
            if path == "/api/mem_last":
                return self._json(M.LAST.get(q.get("key", "")) or {})
            if path == "/api/mem_context":
                k = q.get("key") or ""
                pid = q.get("project") or None
                if not pid and k and not k.startswith("L-"):
                    try:
                        pid = cs.session_meta(org, k).get("project_id")
                    except Exception:
                        pid = None
                elif k.startswith("L-"):
                    pid = (F.local_get(k) or {}).get("project") or pid
                _, n = M.context_block(org, k, pid)
                return self._json({"loaded": n, "project": pid})
            if path == "/api/sysstats":
                return self._json(cs.sys_stats())
            if path == "/api/nbrecords":
                return self._json(cs.notebook_records(org, q["id"], 500))
            if path == "/api/plan":
                return self._json(cs.session_plan(org, q["id"]))
            if path == "/api/lineage":
                return self._json(cs.lineage(org, q["vid"], q.get("part") or None) or {"error": "not found"})
            if path == "/api/prov_bundle":
                pb = cs.prov_bundle(org, q["vid"], "notebook" if q.get("kind") == "notebook" else "script")
                if not pb:
                    return self._json({"error": "not found"}, 404)
                zname, files = pb
                import zipfile
                self.send_response(200)
                self.send_header("Content-Type", "application/zip")
                self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + urllib.parse.quote(zname))
                self.send_header("Connection", "close")
                self.end_headers()
                with zipfile.ZipFile(self.wfile, "w", zipfile.ZIP_DEFLATED, allowZip64=True) as z:
                    for arc, src in files:
                        if isinstance(src, bytes):
                            z.writestr(arc, src)
                        else:
                            z.write(src, arc)
                self.close_connection = True
                return
            if path == "/api/version_checks":
                return self._json(cs.version_checks(org, q["vid"]))
            if path == "/api/proj_names":
                return self._json(cs.project_name_index(org, q.get("project") or "", (q.get("names") or "").split("\n")))
            if path == "/api/latest_versions":
                return self._json(cs.latest_versions(org, [x for x in (q.get("vids") or "").split(",") if x]))
            if path == "/api/artifact_info":
                info = cs.artifact_info(org, q["vid"], q.get("name") or None, q.get("root") or None)
                if info:
                    ov = cs.art_overlay(info.get("from_org") or org).get(info.get("artifact_id")) or {}
                    if ov:
                        info["overlay"] = ov
                        if ov.get("name"):
                            info["orig_filename"] = info["filename"]
                            info["filename"] = ov["name"]
                if info and str(info.get("filename") or "").lower().endswith(".docx"):
                    ap = cs.artifact_path(org, info["id"]); info["docx_modified"] = _docx_modified(ap and ap.get("path"))
                return self._json(info)
            if path in ("/api/artzip", "/api/projzip"):
                if path == "/api/projzip":
                    pid = q["project"]
                    rows = cs.conn(org).execute(
                        "select a.latest_version_id from artifacts a join frames f on f.id=a.root_frame_id "
                        "where f.project_id=? and a.latest_version_id is not null and a.is_ephemeral=0", (pid,)).fetchall()
                    pr = cs.conn(org).execute("select name from projects where id=?", (pid,)).fetchone()
                    name = re.sub(r"[^\w\-]+", "_", (pr and pr[0]) or "Untitled_project").strip("_") or "project"
                elif str(q.get("id", "")).startswith("L-"):
                    root = q["id"]
                    rows = []
                    ls = next((x for x in F.local_sessions() if x.get("id") == root), None)
                    if not ls:
                        return self._json({"error": "not found"}, 404)
                    name = re.sub(r"[^\w\-]+", "_", ls.get("name") or root[2:10]).strip("_") or root[2:10]
                else:
                    root = cs.resolve_frame(org, q["id"])
                    rows = cs.conn(org).execute(
                        "select a.latest_version_id from artifacts a where a.root_frame_id=? and a.latest_version_id is not null", (root,)).fetchall()
                    meta = cs.session_meta(org, root)
                    name = re.sub(r"[^\w\-]+", "_", meta.get("name") or root[:8]).strip("_") or root[:8]
                mine = []
                if path == "/api/artzip":
                    idx = outputs_index()
                    for rel, v in idx.items():
                        if v.get("key") == root:
                            fp = os.path.realpath(os.path.join(WS, rel))
                            if fp.startswith(os.path.join(WS, "outputs") + os.sep) and os.path.isfile(fp):
                                mine.append(fp)
                self.send_response(200)
                self.send_header("Content-Type", "application/zip")
                self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + urllib.parse.quote(name + "_artifacts.zip"))
                self.send_header("Connection", "close")
                self.end_headers()
                import zipfile
                used = set()
                with zipfile.ZipFile(self.wfile, "w", zipfile.ZIP_STORED, allowZip64=True) as z:
                    for (vid,) in rows:
                        ap = cs.artifact_path(org, vid)
                        if not ap or not os.path.isfile(ap["path"]):
                            continue
                        fn = ap["filename"]
                        k = 1
                        while fn in used:
                            b, e = os.path.splitext(ap["filename"]); fn = f"{b}-{k}{e}"; k += 1
                        used.add(fn)
                        z.write(ap["path"], fn)
                    for fp in mine:   # files Claude Code made for this session in this app
                        fn = "Dou Hua/" + os.path.basename(fp)
                        k = 1
                        while fn in used:
                            b, e = os.path.splitext(os.path.basename(fp)); fn = f"Dou Hua/{b}-{k}{e}"; k += 1
                        used.add(fn)
                        z.write(fp, fn)
                self.close_connection = True
                return
            if path == "/api/library":
                lib = LIB.library(org, q["project"])
                ov = cs.art_overlay(org)
                if ov:
                    lib = dict(lib)
                    items, hidden = [], []
                    for it in lib["items"] + lib["hidden"]:
                        o = ov.get(it[0])
                        if o:
                            it = list(it)
                            if o.get("name"):
                                it[2] = o["name"]
                            it[8] = "user_hidden" if (o.get("hidden") or o.get("deleted")) else ("user_starred" if o.get("pinned") else (
                                "user_no_priority" if it[8] in ("user_starred", "user_hidden") else it[8]))
                        (hidden if it[8] == "user_hidden" else items).append(it)
                    lib["items"], lib["hidden"] = items, hidden
                return self._json(lib)
            if path == "/api/art_overlay":
                return self._json(cs.art_overlay(org))
            if path == "/api/docx_parts":
                # the two parts Claude Science's Word preview reads (word/document.xml, docProps/core.xml)
                import zipfile
                ap = cs.artifact_path(org, q["vid"])
                if not ap:
                    return self._json({"error": "not found"}, 404)
                if os.path.getsize(ap["path"]) > 2 * 1024 * 1024:
                    return self._json({"error": "too large"}, 413)
                try:
                    with zipfile.ZipFile(ap["path"]) as z:
                        names = set(z.namelist())
                        if "word/document.xml" not in names:
                            return self._json({"error": "word/document.xml missing"}, 422)
                        if z.getinfo("word/document.xml").file_size > 8 * 1024 * 1024:
                            return self._json({"error": "word/document.xml is too large"}, 413)
                        doc = z.read("word/document.xml").decode("utf-8", "replace")
                        core = None
                        if "docProps/core.xml" in names and z.getinfo("docProps/core.xml").file_size <= 64 * 1024:
                            core = z.read("docProps/core.xml").decode("utf-8", "replace")
                except zipfile.BadZipFile:
                    return self._json({"error": "not a readable zip archive"}, 422)
                return self._json({"documentXml": doc, "coreXml": core})
            if path == "/api/art_context":
                return self._json(cs.art_context(org, q["vid"]) or {})
            if path == "/api/libthumb":
                return self._json(LIB.lib_thumb(org, q["vid"]))
            if path == "/api/thumbimg":
                t = LIB.thumb_image(org, q["vid"], os.path.join(WS, ".cache", "thumbs"), int(q.get("w", 400)))
                if not t:
                    return self._json({"error": "no preview"}, 404)
                return self._file(t[0], t[1], cache=True)
            if path == "/api/hostroots":
                return self._json({"computer": _computer_name(), "roots": LIB.host_roots(org)})
            if path == "/api/hostls":
                return self._json(LIB.list_dir(q["path"], LIB.host_roots(org)))
            if path == "/api/hostfile":
                fp = os.path.realpath(q["path"])
                roots = LIB.host_roots(org)
                if not any(fp.startswith(os.path.realpath(r["path"]) + os.sep) for r in roots) or not os.path.isfile(fp):
                    return self._json({"error": "not allowed"}, 403)
                return self._file(fp, None, os.path.basename(fp) if q.get("dl") else None)
            if path == "/api/artpeek":
                return self._json(art_peek(org, q["vid"]))
            if path == "/api/specialists":
                try:
                    rows = cs.conn(org).execute("select name, display_name, description, enabled, icon_key, system_prompt, skill_names from user_agents order by created_at").fetchall()
                except Exception:
                    rows = []
                ov = ACCT.spec_enabled_overrides()
                out = [{"name": r[0], "display_name": r[1], "description": r[2], "enabled": bool(ov.get(r[0], bool(r[3]))), "icon_key": r[4] or "",
                        "instructions": r[5] or "", "skills": json.loads(r[6] or "[]") if (r[6] or "").startswith("[") else [], "from": "claude-science"} for r in rows]
                out += [{"name": x["name"], "display_name": x["display_name"], "description": x.get("description") or "", "icon_key": "",
                         "instructions": x.get("instructions") or "", "enabled": x.get("enabled", True), "from": "app"} for x in ACCT.local_specialists()]
                return self._json(out)
            if path == "/api/skills":
                c = cs.conn(org)
                names = set()
                for (sk,) in c.execute("select skill_names from user_agents"):
                    try:
                        names.update(json.loads(sk or "[]"))
                    except Exception:
                        pass
                custom = [{"name": r[0], "description": r[1], "custom": True} for r in c.execute("select name, description from custom_skills")]
                return self._json(custom + [{"name": n, "description": "", "custom": False} for n in sorted(names)])
            if path == "/api/versions":
                return self._json(cs.session_versions(org, cs.resolve_frame(org, q["id"])))
            if path == "/api/art_index":
                return self._json(cs.project_art_index(org, cs.resolve_frame(org, q["id"])))
            if path == "/api/msgimg":
                if q.get("cc"):
                    lines = cc_lines(q["cc"])
                    i = int(q["idx"])
                    b = cs._nth_image((lines[i].get("message") or {}) if i < len(lines) else {}, int(q["n"]))
                    pl = cs.image_payload(b, WS)
                else:
                    pl = cs.message_image(org, q["id"], int(q["idx"]), int(q["n"]))
                if not pl:
                    return self._json({"error": "image not found"}, 404)
                if pl[0] == "file":
                    return self._file(pl[1], pl[2], cache=True)
                return self._bytes(pl[1], pl[2])
            if path == "/api/thread":
                key = q["session"]
                sid = threads().get(key if key.startswith("L-") else cs.resolve_frame(org, key))
                return self._json({"sid": sid, "messages": cc_history(sid) if sid else []})
            if path == "/api/block":
                return self._json(cs.get_block(org, q["id"], int(q["idx"]), int(q["b"])))
            if path == "/api/search":
                return self._json(cs.search_messages(org, q["q"], q.get("session") or None,
                                                     int(q.get("limit", 50)), int(q.get("timeout", 60))))
            if path == "/api/artifact":
                a = cs.artifact_path(org, q["vid"], q.get("name") or None, q.get("root") or None)
                if not a or not os.path.isfile(a["path"]):
                    return self._json({"error": "文件不存在"}, 404)
                return self._file(a["path"], a["content_type"], a["filename"])
            if path == "/api/cells":
                return self._json(cs.code_cells(org, q["id"], int(q.get("offset", 0)), int(q.get("limit", 50)),
                                                q.get("q") or None, q.get("errors") == "1"))
            if path == "/api/cell":
                return self._json(cs.code_cell_full(org, q["cid"]))
            if path == "/api/jobs":
                return self._json(cs.list_jobs(org, q.get("session") or None, q.get("state") or None,
                                               int(q.get("limit", 500))))
            if path == "/api/compute":
                return self._json({"providers": cs.providers(org), "summary": cs.compute_summary(org),
                                   "envs": cs.conda_envs()})
            if path == "/api/queue":
                return self._json(self.queue(org, force=q.get("force") == "1"))
            if path == "/api/wsfiles":
                return self._json(cs.workspace_files(org, q["id"]))
            if path == "/api/wsfile":
                base = os.path.realpath(cs.workspace_dir(org, q["id"]))
                p = os.path.realpath(os.path.join(base, q["path"]))
                if not p.startswith(base + os.sep) or not os.path.isfile(p):
                    return self._json({"error": "not found"}, 404)
                return self._file(p)
            if path == "/api/files":
                return self._json(list_workspace())
            if path == "/api/outputs_for":
                k = q.get("key", "")
                idx = outputs_index()
                files = {f["path"]: f for f in list_workspace() if f.get("path", "").startswith("outputs/")}
                return self._json([files[p] for p, v in idx.items() if v.get("key") == k and p in files])
            if path == "/api/ccexport":
                sid = q.get("sid", "")
                out = []
                for m in cc_history(sid):
                    for bl in m["blocks"]:
                        if bl["type"] == "text" and bl["text"].strip():
                            out.append(("## You\n\n" if m["role"] == "user" else "## Claude\n\n") + bl["text"].strip())
                        elif bl["type"] == "tool_use":
                            out.append(f"> {bl.get('name')}: {(bl.get('desc') or bl.get('code') or '')[:300]}")
                body = ("\n\n".join(out) + "\n").encode()
                self.send_response(200)
                self.send_header("Content-Type", "text/markdown; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Content-Disposition", f"attachment; filename=session-{sid[:8]}.md")
                self.end_headers(); self.wfile.write(body); return
            if path == "/api/cluster":
                return self._json(F.cluster_info(org) or {})
            if path == "/api/running":
                return self._json([{"key": r.key, "rid": r.rid, "title": r.title} for r in F.RUNS.values() if not r.done])
            if path == "/api/local_sessions":
                return self._json(sorted(cs.apply_overlay(cs.default_org(), F.local_sessions()), key=lambda x: -x["updated_at"]))
            if path == "/api/active":
                r = F.active_run(q.get("key", ""))
                return self._json({"rid": r.rid, "events": len(r.events)} if r else {"rid": None})
            if path == "/api/follow":
                r = F.RUNS.get(q.get("rid", ""))
                if not r:
                    return self._json({"error": "no such run"}, 404)
                self._stream_start()
                try:
                    for ev in r.follow(int(q.get("from", 0))):
                        self._emit(ev if ev is not None else {"type": "tick"})
                except (BrokenPipeError, ConnectionResetError):
                    pass
                return
            if path == "/api/kernels":
                st = cs.sys_stats()
                st["kernels"] = F.proc_tree_stats()
                st["cs_kernels"] = F.cs_kernel_details(org, F.cs_kernels()) if q.get("detail") else F.cs_kernels()
                st["total_cpu_pct"] = round(st.get("busy", 0) * 100, 1)
                st["sampled_at"] = int(time.time() * 1000)
                return self._json(st)
            if path == "/api/h2jobs":
                js = F.h2_jobs()
                if q.get("session"):
                    js = [j for j in js if j.get("session") == q["session"]]
                return self._json(js[::-1][:200])
            if path == "/api/provider":
                return self._json([{"name": h["name"], "family": "ssh", "scratch_root": h["scratch"], "scratch_root_source": h["scratch_source"],
                                    "scheduler": h["scheduler"], "probed_at": h["probed_at"], "max_concurrent_jobs": h["max_jobs"],
                                    "notes": h["notes"], "origin": h["origin"], "enabled": 1} for h in F.all_hosts(org)])
            if path == "/api/ui":
                return self._json(ui_effective())
            if path == "/api/grants":
                return self._json(F.grants_state())
            if path == "/api/domains":
                return self._json(F.domains_state())
            if path == "/api/creds":
                return self._json(F.creds_state())
            if path == "/api/cred_gh_probe":
                return self._json(F.gh_host_probe())
            if path == "/api/update_check":
                # no update server: look for a newer "Dou Hua vX.Y.Z.zip" that was saved on this Mac
                # (Downloads, Desktop, Documents, or the build folder next to this app's source)
                def _v(t):
                    try: return tuple(int(x) for x in t.split("."))
                    except Exception: return ()
                cur, best, where = _v(APP_VERSION), None, None
                dirs = [os.path.expanduser("~/" + d) for d in ("Downloads", "Desktop", "Documents")] + [os.path.join(APP, "dist")]
                for d in dirs:
                    try: names = os.listdir(d)
                    except Exception: continue
                    for n in names:
                        mm = re.match(r"(?:Dou ?Hua|Science Desk) v(\d+\.\d+\.\d+) Windows\.zip$" if P.IS_WIN else r"(?:Dou ?Hua|Science Desk) v(\d+\.\d+\.\d+)\.zip$", n)
                        if mm and _v(mm.group(1)) > cur and (best is None or _v(mm.group(1)) > _v(best)):
                            best, where = mm.group(1), os.path.join(d, n)
                return self._json({"version": APP_VERSION, "latest": best, "path": where, "checked_at": int(time.time() * 1000)})
            if path == "/api/account":
                a = dict(F.account_info())
                oa = ACCT._oauth_account()
                a["displayName"] = oa.get("displayName")
                a["orgs"] = ACCT.known_orgs(a) if a.get("loggedIn") else []
                cur = next((o for o in a["orgs"] if o.get("current")), None)
                a["plan"] = cur.get("plan") if cur else None
                a["cs_org"] = ACCT.cs_active_org()
                return self._json(a)
            if path == "/api/pending":
                org = q.get("org") or cs.default_org()
                return self._json({"pending": cs.pending_requests(org, q.get("id", "")) if q.get("id") else []})
            if path == "/api/changelog":
                try:
                    with open(os.path.join(APP, "CHANGELOG.md"), encoding="utf-8") as f:
                        return self._json({"text": f.read()})
                except OSError:
                    return self._json({"text": ""})
            if path == "/api/earlier_work":
                cur = q.get("current") or ACCT.cs_active_org() or cs.default_org()
                return self._json({"current": cur, "folders": ACCT.earlier_work(cur)})
            if path == "/api/project_info":
                return self._json(ACCT.project_info(org, q.get("id") or "") or {})
            if path == "/api/mcp":
                return self._json(F.mcp_list())
            if path == "/api/connectors":
                return self._json(F.connector_status(CLAUDE or _find_claude(), q.get("refresh") == "1"))
            if path == "/api/limits":
                d = _read_json(LIMITS, {})
                if q.get("auto") == "1" and time.time() - float(d.get("at") or 0) > 600:
                    threading.Thread(target=probe_limits, daemon=True).start()
                return self._json(dict(d, now=time.time()))
            if path == "/api/context":
                return self._json(context_info(q.get("key") or ""))
            if path == "/api/tokens":
                return self._json(F.token_usage(float(q.get("days") or 7)))
            if path == "/api/disk":
                return self._json(F.disk_usage())
            if path == "/api/logs":
                lp = os.path.join(APP, "server.log")
                return self._file(lp if os.path.exists(lp) else os.devnull, "text/plain", download_name="science-desk.log")
            if path == "/api/sshhosts":
                return self._json(F.ssh_config_hosts())
            if path == "/api/modal":
                return self._json(F.modal_status())
            if path == "/api/models":
                return self._json(claude_models())
            if path == "/api/version":
                return self._json({"version": APP_VERSION})
            if path == "/api/setup_status":
                exe = CLAUDE if CLAUDE and os.access(CLAUDE, os.X_OK) else _find_claude()
                return self._json({"claude": F.claude_status(exe), "cluster": F.cluster_info(), "presets": F.PRESETS,
                                   "has_data": bool(cs.list_orgs())})
            if path == "/api/cluster_test":
                ok, err = F._ssh_ok(q.get("alias", [""])[0])
                return self._json({"ok": ok, "error": err})
            if path == "/api/endpoints":
                return self._json(F.endpoints())
            if path == "/api/skills2":
                return self._json(F.list_skills(org))
            if path == "/api/skill":
                d = F.skill_detail(org, q.get("name", ""))
                return self._json(d or {"error": "not found"}, 200 if d else 404)
            if path == "/api/cellimg":
                fid = q.get("frame") or ""
                if q.get("sha"):
                    fp = cs.cell_image_file(org, fid if re.fullmatch(r"[0-9a-f-]{36}", fid) else "", q.get("sha"),
                                            (q.get("ext") or "png").lower())
                else:
                    rp = cs.remap_path(q.get("path", ""))
                    fp = rp if rp.startswith(os.path.realpath(cs.ROOT) + os.sep) and os.path.isfile(rp) else None
                mt = (mimetypes.guess_type(fp or "")[0] or "") if fp else ""
                if not fp or not mt.startswith("image/"):
                    return self._json({"error": "file no longer available"}, 404)
                return self._file(fp, mt, cache=True)
            if path == "/api/localimg":
                rp = cs.remap_path(q.get("path", ""))
                ok_root = any(rp.startswith(os.path.realpath(r) + os.sep) for r in (cs.ORGS_DIR, WS))
                mt = mimetypes.guess_type(rp)[0] or ""
                if not ok_root or not (mt.startswith("image/") or mt == "application/pdf") or not os.path.isfile(rp):
                    return self._json({"error": "not allowed"}, 404)
                return self._file(rp, mt, cache=True)
            if path.startswith("/files/"):
                rel = urllib.parse.unquote(path[len("/files/"):])
                p = os.path.realpath(os.path.join(WS, rel))
                if not p.startswith(os.path.realpath(WS) + os.sep) or not os.path.isfile(p):
                    return self._json({"error": "not found"}, 404)
                return self._file(p)
            return self._json({"error": "not found"}, 404)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            try:
                self._json({"error": f"{type(e).__name__}: {e}"}, 500)
            except Exception:
                pass

    def queue(self, org, force=False):
        alias = provider_alias(org)
        if not alias:
            return {"error": "没有配置 SSH 计算资源"}
        c = _queue_cache.get(alias)
        if c and not force and time.time() - c["t"] < 30:
            return c["data"]
        fmt = "%i|%P|%j|%T|%M|%l|%D|%C|%m|%b|%R|%V"
        try:
            rc, out, err = ssh_cmd(alias, f"squeue --me -h -o '{fmt}'", timeout=40)
        except subprocess.TimeoutExpired:
            return {"error": "SSH 连接超时", "host": alias}
        if rc:
            return {"error": (err or out).strip()[-500:], "host": alias}
        keys = ["id", "partition", "name", "state", "elapsed", "limit", "nodes", "cpus", "mem", "gres", "reason", "submitted"]
        jobs = [dict(zip(keys, l.split("|"))) for l in out.splitlines() if l.strip()]
        data = {"host": alias, "jobs": jobs, "fetched_at": time.time()}
        _queue_cache[alias] = {"t": time.time(), "data": data}
        return data

    # --------------------------------------------------------------- POST
    def do_POST(self):
        if not self._host_ok():
            return self._json({"error": "forbidden"}, 403)
        if self.headers.get("X-CSV-Token") != TOKEN:
            # the page is older than this server (it restarted): say so, so the window can offer to reload
            return self._json({"error": "Dou Hua restarted in the background. Reload this window (⌘R) to continue."}, 403, {"X-CSV-Stale": "1"})
        path, q = _qs(self.path)
        n = int(self.headers.get("Content-Length") or 0)
        if path == "/api/upload":
            name = os.path.basename(urllib.parse.unquote(self.headers.get("X-Filename") or "upload.bin")) or "upload.bin"
            if n > 500 * 1024 * 1024:
                return self._json({"error": "file too large"}, 413)
            d = os.path.join(WS, "uploads")
            os.makedirs(d, exist_ok=True)
            dest = os.path.join(d, name)
            base, ext = os.path.splitext(dest)
            k = 1
            while os.path.exists(dest):
                dest = f"{base}-{k}{ext}"; k += 1
            left = n
            with open(dest, "wb") as f:
                while left > 0:
                    chunk = self.rfile.read(min(left, 1 << 20))
                    if not chunk:
                        break
                    f.write(chunk); left -= len(chunk)
            return self._json({"path": dest, "rel": os.path.relpath(dest, WS), "size": os.path.getsize(dest)})
        body = json.loads(self.rfile.read(n) or b"{}")
        try:
            if path == "/api/claude":
                return self.run_claude(body)
            if path == "/api/run":
                return self.run_code(body)
            if path == "/api/save_copy":
                # "Edit content" on a Claude Science file saves an edited copy in this app's outputs;
                # the Claude Science record itself is never written.
                name = os.path.basename(str(body.get("name") or "edited.txt")).strip() or "edited.txt"
                name = re.sub(r"[^\w.\- ]+", "_", name)[:120]
                text = body.get("text")
                if not isinstance(text, str) or len(text) > 20 * 1024 * 1024:
                    return self._json({"error": "nothing to save"}, 400)
                d = os.path.join(WS, "outputs", "edited")
                os.makedirs(d, exist_ok=True)
                stem, ext = os.path.splitext(name)
                fp, k = os.path.join(d, name), 2
                while os.path.exists(fp):
                    fp, k = os.path.join(d, f"{stem}-{k}{ext}"), k + 1
                with open(fp, "w", encoding="utf-8") as f:
                    f.write(text)
                return self._json({"ok": True, "path": fp, "rel": os.path.relpath(fp, WS)})
            if path == "/api/ui":
                return self._json(F.ui_set(body))
            if path == "/api/host_add":
                try:
                    return self._json({"ok": True, **F.add_host(str(body.get("alias", "")), str(body.get("scratch", "")), str(body.get("context", "")),
                                                                   str(body.get("user", "")), str(body.get("port", "")), str(body.get("identity", "")))})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/host_remove":
                F.remove_host(str(body.get("name", "")))
                return self._json({"ok": True})
            if path == "/api/auth_logout":
                exe = CLAUDE if CLAUDE and os.access(CLAUDE, os.X_OK) else _find_claude()
                if not exe:
                    return self._json({"error": "Claude Code isn't installed."}, 400)
                for rid, run in list(F.RUNS.items()):       # "Any running sessions will stop."
                    if not run.done:
                        F.stop_run(rid)
                try:
                    r = subprocess.run([exe, "auth", "logout"], capture_output=True, text=True, timeout=30)
                except subprocess.SubprocessError as e:
                    return self._json({"error": str(e)[:200]}, 500)
                F._ACCT.update(t=0, v=None)
                return self._json({"ok": r.returncode == 0, "error": (r.stderr or "").strip()[-300:] if r.returncode else None})
            if path == "/api/auth_login":
                exe = CLAUDE if CLAUDE and os.access(CLAUDE, os.X_OK) else _find_claude()
                F._ACCT.update(t=0, v=None)
                F.terminal_login_claude(exe) if exe else F.terminal_install_claude()
                return self._json({"ok": True, "opened": "login" if exe else "install"})
            if path == "/api/request_decide":
                # Deny / Stop on a request a Claude Science session was left waiting on: noted here, nothing runs
                org = body.get("org") if body.get("org") in cs.list_orgs_ids() else cs.default_org()
                root = str(body.get("id") or "")
                rid = str(body.get("request") or "")
                if not re.match(r"^[\w-]{8,64}$", root) or not re.match(r"^[\w-]{8,64}$", rid):
                    return self._json({"error": "bad id"}, 400)
                if not any(x.get("requestId") == rid for x in cs.pending_requests(org, root, answered=True)):
                    return self._json({"error": "That request is no longer waiting."}, 404)
                cs.record_request(root, rid, str(body.get("decision") or "deny")[:20])
                return self._json({"ok": True})
            if path == "/api/specialist_save":
                try:
                    return self._json(ACCT.save_specialist(body))
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/specialist_enable":
                try:
                    r = ACCT.set_specialist_enabled(body.get("name"), bool(body.get("enabled")))
                    return self._json(r)
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/specialist_delete":
                try:
                    return self._json(ACCT.delete_specialist(str(body.get("name") or "")))
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/project_flags":
                try:
                    return self._json(ACCT.set_project_flags(body))
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/project_save":
                org = body.get("org") if body.get("org") in cs.list_orgs_ids() else cs.default_org()
                try:
                    return self._json(ACCT.save_project(org, body))
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/setup_claude":
                exe = CLAUDE if CLAUDE and os.access(CLAUDE, os.X_OK) else _find_claude()
                F.terminal_login_claude(exe) if exe else F.terminal_install_claude()
                return self._json({"ok": True, "opened": "login" if exe else "install"})
            if path == "/api/cluster_prepare":
                try:
                    return self._json(F.cluster_prepare(str(body.get("user", "")).strip(), str(body.get("host", "")).strip(), str(body.get("alias", "")).strip()))
                except (ValueError, subprocess.SubprocessError) as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/cluster_copykey":
                try:
                    F.cluster_copy_key(str(body.get("alias", "")))
                    return self._json({"ok": True})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/audit_start":
                if not AUDIT.get("running"):
                    import threading, audit as AU
                    o_ = body.get("org") or cs.default_org()
                    if o_ not in [x["id"] for x in cs.list_orgs()]:
                        return self._json({"error": "unknown account"}, 400)
                    AUDIT.clear(); AUDIT.update({"running": True, "started": int(time.time() * 1000), "step": "starting"})

                    def _run(o=o_):
                        try:
                            AUDIT["result"] = AU.audit(o, lambda st: AUDIT.update(step=st))
                        except Exception as e:
                            AUDIT["error"] = str(e)[:300]
                        AUDIT["running"] = False
                        AUDIT["done"] = int(time.time() * 1000)
                    threading.Thread(target=_run, daemon=True).start()
                return self._json(AUDIT)
            if path == "/api/mem_add":
                try:
                    mid = M.add(body.get("org") or cs.default_org(), str(body.get("body", "")), body.get("scope", "project"),
                                body.get("project") or None, body.get("session") or None, body.get("evidence", "stated"), "user",
                                [str(x) for x in body.get("replaces") or []])
                    return self._json({"ok": True, "id": mid})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/mem_edit":
                M.edit(str(body.get("id", "")), str(body.get("body", "")))
                return self._json({"ok": True})
            if path in ("/api/mem_add2", "/api/mem_edit2", "/api/mem_clear", "/api/memcat_save", "/api/memcat_delete", "/api/memcat_recall"):
                o2 = body.get("org") or cs.default_org()
                try:
                    if path == "/api/mem_add2":
                        return self._json({"ok": True, "id": M.add_entity(o2, str(body.get("body", "")), str(body.get("entity") or "profile"), body.get("category") or None)})
                    if path == "/api/mem_edit2":
                        return self._json({"ok": True, "id": M.edit_any(o2, str(body.get("id", "")), str(body.get("body", "")))})
                    if path == "/api/mem_clear":
                        return self._json({"ok": True, "hidden": M.clear_all(o2)})
                    if path == "/api/memcat_save":
                        return self._json({"ok": True, "id": M.save_category(o2, body.get("name"), body.get("guidance"), bool(body.get("auto_recall", True)), body.get("id") or None)})
                    if path == "/api/memcat_delete":
                        M.delete_category(o2, str(body.get("id", "")), bool(body.get("delete_notes")))
                        return self._json({"ok": True})
                    if path == "/api/memcat_recall":
                        M.set_auto_recall(o2, str(body.get("id", "")), bool(body.get("on")))
                        return self._json({"ok": True})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/mem_delete":
                M.delete(body.get("org") or cs.default_org(), str(body.get("id", "")), not body.get("purge"))
                return self._json({"ok": True})
            if path == "/api/modal_check":
                return self._json(F.modal_status(check=True))
            if path == "/api/domains":
                try:
                    return self._json(F.domains_change(body))
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/grants_revoke":
                return self._json(F.grants_revoke(body.get("ids") or []))
            if path == "/api/cred_set":
                try:
                    return self._json(F.cred_set(body.get("name"), body.get("value")))
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/cred_delete":
                return self._json(F.cred_delete(body.get("id"), body.get("name")))
            if path in ("/api/cred_save", "/api/cred_gh_use", "/api/cred_openalex"):
                try:
                    if path == "/api/cred_save":
                        return self._json(F.cred_save(body))
                    if path == "/api/cred_gh_use":
                        return self._json(F.gh_use_host())
                    return self._json(F.openalex_validate(str(body.get("api_key") or "")))
                except ValueError as x:
                    return self._json({"error": str(x)}, 400)
            if path == "/api/modal_disconnect":
                F.modal_disconnect()
                return self._json({"ok": True})
            if path == "/api/endpoint_add":
                try:
                    F.add_endpoint(str(body.get("name", "")), str(body.get("url", "")), str(body.get("api_key", "")))
                    return self._json({"ok": True})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/endpoint_remove":
                F.remove_endpoint(str(body.get("name", "")))
                return self._json({"ok": True})
            if path == "/api/reveal":
                rp = os.path.realpath(os.path.expanduser(str(body.get("path") or "")))
                home = os.path.realpath(os.path.expanduser("~"))
                if not (rp == home or rp.startswith(home + os.sep)) or not os.path.exists(rp):
                    return self._json({"error": "not found"}, 404)
                P.reveal(rp)
                return self._json({"ok": True})
            if path == "/api/limits_refresh":
                return self._json(dict(probe_limits(), now=time.time()))
            if path == "/api/stop":
                return self._json({"ok": F.stop_run(str(body.get("rid", "")))})
            if path == "/api/local_new":
                lid = "L-" + secrets.token_hex(6)
                return self._json(F.local_upsert(lid, name=body.get("name") or "", project_id=(str(body.get("project_id") or "")[:64] or None)))
            if path == "/api/cs_kernel_stop":
                # end one of Claude Science's kernel processes (only a pid that ps shows as a kernel in its session folder)
                try:
                    pid = int(body.get("pid"))
                except (TypeError, ValueError):
                    return self._json({"error": "bad pid"}, 400)
                if not any(k.get("pid") == pid for k in F.cs_kernels()):
                    return self._json({"error": "That kernel isn't running any more."}, 404)
                try:
                    os.kill(pid, _sig.SIGTERM)
                except ProcessLookupError:
                    return self._json({"ok": True})
                except PermissionError:
                    return self._json({"error": "Not allowed to stop that process."}, 403)
                return self._json({"ok": True})
            if path == "/api/folder_add":
                p0 = str(body.get("path") or "").strip()
                if not p0:   # no path given: the system's own folder picker
                    try:
                        p0 = P.choose_folder()
                    except subprocess.TimeoutExpired:
                        return self._json({"cancelled": True})
                    if not p0:
                        return self._json({"cancelled": True})
                try:
                    return self._json({"ok": True, "path": LIB.add_folder(p0, "r" if body.get("mode") == "r" else "rw")})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/folder_edit":
                try:
                    LIB.edit_folder(body.get("path"), body.get("mode"), bool(body.get("remove")))
                    return self._json({"ok": True})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/output_trash":
                # a file Claude Code made in outputs/ goes to the macOS Trash
                rel = str(body.get("path") or "")
                fp = os.path.realpath(os.path.join(WS, rel))
                if not rel or not fp.startswith(os.path.join(WS, "outputs") + os.sep) or not os.path.isfile(fp):
                    return self._json({"error": "not found"}, 404)
                try:      # moved, not erased: it can be restored from the Trash / Recycle Bin
                    P.to_trash(fp)
                except OSError as e:
                    return self._json({"error": str(e)}, 500)
                with _out_lock:
                    idx = outputs_index()
                    if idx.pop(os.path.relpath(fp, WS), None) is not None:
                        _save_outputs_index(idx)
                return self._json({"ok": True})
            if path == "/api/art_edit":
                # Pin / Hide / Rename… / Delete for a Claude Science file — kept in this app only
                org = body.get("org") if body.get("org") in cs.list_orgs_ids() else cs.default_org()
                aid = str(body.get("artifact_id") or "")
                if not re.fullmatch(r"[0-9a-f-]{36}", aid):
                    return self._json({"error": "bad id"}, 400)
                ch = {}
                for k in ("pinned", "hidden", "deleted"):
                    if k in body:
                        ch[k] = bool(body[k])
                if "name" in body:
                    ch["name"] = re.sub(r"[\x00-\x1f/\\]", "", str(body["name"] or "")).strip()[:200]
                return self._json({"ok": True, "overlay": cs.set_art_overlay(org, aid, ch)})
            if path == "/api/session_edit":
                # Pin / Rename / Move / Delete for Claude Science sessions — kept in this app only
                org = body.get("org") if body.get("org") in cs.list_orgs_ids() else cs.default_org()
                sid = str(body.get("id") or "")
                if not re.fullmatch(r"[0-9a-f-]{36}|L-[0-9a-f]{12}", sid):
                    return self._json({"error": "bad id"}, 400)
                ch = {}
                for k in ("name", "task_summary"):
                    if k in body:
                        ch[k] = str(body[k] or "")[:500]
                if "project_id" in body:
                    pid = str(body["project_id"] or "")
                    if pid not in {p["id"] for p in cs.list_projects(org)}:
                        return self._json({"error": "unknown project"}, 400)
                    ch["project_id"] = pid
                if "starred" in body:
                    ch["starred_at"] = int(time.time() * 1000) if body["starred"] else None
                if "deleted" in body:
                    ch["deleted"] = bool(body["deleted"])
                return self._json(cs.set_overlay(org, sid, ch))
            if path == "/api/local_rename":
                return self._json(F.local_upsert(str(body["id"]), name=str(body.get("name", ""))[:120]))
            if path == "/api/local_delete":
                F.local_delete(str(body["id"]))
                return self._json({"ok": True})
            if path == "/api/skill_toggle":
                F.set_skill(body.get("org") or cs.default_org(), str(body["name"]), bool(body.get("on")))
                return self._json({"ok": True})
            if path == "/api/skill_save":
                n = F.save_skill(str(body["name"]), str(body.get("description", "")), str(body.get("body", "")))
                return self._json({"ok": True, "name": n})
            if path == "/api/skill_install":
                rp = os.path.realpath(str(body.get("path", "")))
                if not rp.startswith(os.path.realpath(WS) + os.sep) or not os.path.isfile(rp):
                    return self._json({"error": "bad path"}, 400)
                return self._json({"ok": True, "names": F.install_upload(rp)})
            if path == "/api/skill_import":
                try:
                    return self._json({"ok": True, "names": F.import_github(str(body.get("repo", "")))})
                except ValueError as e:
                    return self._json({"error": str(e)}, 400)
            if path == "/api/skill_delete":
                return self._json({"ok": F.delete_skill(str(body.get("name", "")))})
            if path == "/api/probe":
                org = body.get("org") or cs.default_org()
                t0 = time.time()
                try:
                    rc, out, err = ssh_cmd(provider_alias(org), "hostname; squeue --me -h | wc -l", timeout=60)
                except subprocess.TimeoutExpired:
                    return self._json({"ok": False, "output": "timed out after 60 s"})
                return self._json({"ok": rc == 0, "output": (out + err).strip()[-400:], "seconds": round(time.time() - t0, 1)})
            if path == "/api/h2cancel":
                jid = str(body.get("id", ""))
                if not re.fullmatch(r"[\w-]+", jid):
                    return self._json({"error": "bad id"}, 400)
                r = subprocess.run([P.python_exe(), os.path.join(APP, "h2.py"), "cancel", jid], capture_output=True, text=True, timeout=120)
                return self._json({"ok": r.returncode == 0, "output": (r.stdout + r.stderr).strip()})
            if path == "/api/scancel":
                org = body.get("org") or cs.default_org()
                jid = str(body.get("job_id", ""))
                if not re.fullmatch(r"\d+(_[\d\[\]\-,]+)?", jid):
                    return self._json({"error": "bad job id"}, 400)
                rc, out, err = ssh_cmd(provider_alias(org), f"scancel {jid}")
                _queue_cache.clear()
                return self._json({"ok": rc == 0, "output": (out + err).strip()})
            return self._json({"error": "not found"}, 404)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            try:
                self._json({"error": f"{type(e).__name__}: {e}"}, 500)
            except Exception:
                pass

    # ---- stream a subprocess's combined output as ndjson
    def _pump(self, proc, started):
        try:
            for line in proc.stdout:
                self._emit({"type": "out", "text": line})
            proc.wait()
            self._emit({"type": "exit", "code": proc.returncode, "seconds": round(time.time() - started, 1)})
        except (BrokenPipeError, ConnectionResetError):
            proc.kill()
        finally:
            if proc.poll() is None:
                proc.kill()

    def run_code(self, body):
        """target: local | remote | sbatch ; language: python | bash | r"""
        org = body.get("org") or cs.default_org()
        target, lang, code = body.get("target", "local"), body.get("language", "python"), body.get("code", "")
        if not code.strip():
            return self._json({"error": "没有代码"}, 400)
        if lang not in ("python", "bash", "r"):
            return self._json({"error": "未知语言"}, 400)
        run_dir = os.path.join(WS, "runs", time.strftime("%Y%m%d-%H%M%S") + "-" + secrets.token_hex(2))
        os.makedirs(run_dir, exist_ok=True)
        ext = {"python": "py", "bash": "sh", "r": "R"}[lang]
        with open(os.path.join(run_dir, f"cell.{ext}"), "w") as f:
            f.write(code)
        self._stream_start()
        started = time.time()
        if target == "local":
            env_name = os.path.basename(body.get("env") or "python")
            env_root = cs.env_path(env_name) or os.path.join(cs.CONDA_ENVS, env_name)
            env_bin = cs.env_bin(env_root)
            if not os.path.isdir(env_bin):
                return self._emit({"type": "error", "text": f"找不到环境 {env_name}"})
            exe = {"python": [cs.env_exe(env_root, "python"), "-u"], "r": [cs.env_exe(env_root, "Rscript")],
                   "bash": [shutil.which("bash") or "bash"] if P.IS_WIN else ["/bin/bash"]}[lang]
            path_add = os.pathsep.join([env_bin, os.path.join(env_root, "Scripts"), os.path.join(env_root, "Library", "bin")]) if P.IS_WIN else env_bin
            env = dict(os.environ, PATH=path_add + os.pathsep + os.environ.get("PATH", ""),
                       CONDA_PREFIX=env_root, MPLBACKEND="Agg", PYTHONUNBUFFERED="1",
                       PYTHONDONTWRITEBYTECODE="1")
            self._emit({"type": "info", "text": f"本地 · {env_name} · 工作目录 workspace/{os.path.relpath(run_dir, WS)}"})
            proc = subprocess.Popen(exe + [f"cell.{ext}"], cwd=run_dir, env=env, stdout=subprocess.PIPE,
                                    stderr=subprocess.STDOUT, text=True, bufsize=1)
            return self._pump(proc, started)

        alias = provider_alias(org)
        if not alias:
            return self._emit({"type": "error", "text": "没有配置 SSH 计算资源"})
        if target == "remote":
            return self._emit({"type": "error", "text": "Running code on the cluster login node is not allowed. Use “Slurm job” — it runs on a compute node."})
        if False:
            interp = {"python": "python3 -u -", "bash": "bash -s", "r": "Rscript -"}[lang]
            pre = (body.get("remote_setup") or "").strip()
            remote = f"bash -lc {shlex.quote((pre + '; ' if pre else '') + interp)}"
            self._emit({"type": "info", "text": f"{alias} 登录节点 · {interp}"})
            proc = subprocess.Popen(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10", alias, remote],
                                    stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                    text=True, bufsize=1)
            proc.stdin.write(code)
            proc.stdin.close()
            return self._pump(proc, started)

        if target == "sbatch":
            o = body.get("slurm") or {}
            lines = ["#!/bin/bash"]
            for k, flag in (("partition", "--partition"), ("account", "--account"), ("time", "--time"),
                            ("mem", "--mem"), ("cpus", "--cpus-per-task"), ("gres", "--gres"), ("name", "--job-name")):
                v = str(o.get(k) or "").strip()
                if v:
                    if not re.fullmatch(r"[\w:.,\-=/]+", v):
                        return self._emit({"type": "error", "text": f"参数 {k} 含非法字符"})
                    lines.append(f"#SBATCH {flag}={v}")
            wd = str(o.get("workdir") or "").strip()
            if wd:
                if not re.fullmatch(r"[\w.\-/~]+", wd):
                    return self._emit({"type": "error", "text": "工作目录含非法字符"})
                lines += [f"#SBATCH --chdir={wd}", f"#SBATCH --output={wd}/slurm-%j.out"]
            pre = (body.get("remote_setup") or "").strip()
            if pre:
                lines.append(pre)
            if lang == "bash":
                lines.append(code)
            else:
                interp = "python3 -u" if lang == "python" else "Rscript"
                lines.append(f"{interp} - <<'CSV_EOF'\n{code}\nCSV_EOF")
            script = "\n".join(lines) + "\n"
            with open(os.path.join(run_dir, "job.sbatch"), "w") as f:
                f.write(script)
            self._emit({"type": "info", "text": f"提交到 {alias}（sbatch）"})
            self._emit({"type": "out", "text": script})
            try:
                rc, out, err = ssh_cmd(alias, "sbatch", timeout=60, stdin=script)
            except subprocess.TimeoutExpired:
                return self._emit({"type": "error", "text": "SSH 超时"})
            _queue_cache.clear()
            self._emit({"type": "out", "text": out + err})
            return self._emit({"type": "exit", "code": rc, "seconds": round(time.time() - started, 1)})
        self._emit({"type": "error", "text": "未知运行目标"})

    def run_claude(self, body):
        org = body.get("org") or cs.default_org()
        sid = body.get("session_id")
        lid = body.get("local_id")
        prompt = (body.get("prompt") or "").strip()
        if not prompt:
            return self._json({"error": "empty prompt"}, 400)
        root = None
        key = None
        project_id = None
        title = "Claude Code"
        ctx = []
        resume = body.get("resume")
        if lid:
            if not re.fullmatch(r"L-[0-9a-f]{12}", lid):
                return self._json({"error": "bad local id"}, 400)
            key = lid
            ls = F.local_get(lid) or F.local_upsert(lid, project=(str(body.get("project")) if body.get("project") else None))
            project_id = ls.get("project")
            resume = None if body.get("new_thread") else threads().get(lid)
            if not ls.get("name"):
                F.local_upsert(lid, name=re.sub(r"\s+", " ", prompt)[:60])
            title = (F.local_get(lid) or {}).get("name") or "New session"
        elif sid:
            meta = cs.session_meta(org, sid)
            project_id = meta.get("project_id")
            root = meta["root_frame_id"] or meta["id"]
            key = root
            title = meta.get("name") or root[:8]
            if body.get("thread"):          # session-bound thread: resume automatically
                resume = None if body.get("new_thread") else threads().get(root)
            if body.get("attach", True) and not resume:
                md = cs.export_markdown(org, root, tools=True, notices=False, subagents=False, max_chars=2000)
                rel = f"exports/{root[:8]}.md"
                with open(os.path.join(WS, rel), "w") as f:
                    f.write(md)
                ctx.append(f"[界面上下文] 用户正在 Claude Science 会话《{meta['name']}》(org={org}, id={root}) 的末尾继续提问。"
                           f"完整对话已导出到 {rel}（工具输出已截断；完整内容用 cs.py show --subagents，代码单元用 cs.py cells，作业用 cs.py jobs，"
                           f"会话工作区在 {cs.workspace_dir(org, root)}）。先读导出文件的最后部分了解进度，再回答。")
        if key and F.active_run(key):
            return self._json({"error": "This session is still working. Stop it first or wait."}, 409)
        if sid:
            try:
                rq = body.get("request") or {}
                waiting = cs.pending_requests(org, root)
                if rq.get("id"):
                    req = next((x for x in cs.pending_requests(org, root, answered=True) if x.get("requestId") == rq["id"]), None)
                    if req:
                        dec = str(rq.get("decision") or "allow")
                        ctx.append(request_context(org, root, req, dec, str(rq.get("answer") or "") or None))
                        cs.record_request(root, req["requestId"], dec)
                        if dec == "allow" and req.get("kind") in ("local_exec", "remote_exec", "byoc_kernel"):
                            body["allow_bash"] = True     # you allowed this step: Claude Code may run it now
                    waiting = [x for x in waiting if x.get("requestId") != rq["id"]]
                for req in waiting:          # you wrote a message instead of answering it
                    ctx.append(request_context(org, root, req, "replied"))
                    cs.record_request(root, req["requestId"], "replied")
                if (meta.get("cs_status") or meta.get("status")) not in cs.TERMINAL:
                    cs.record_request(root)    # carried on here: Claude Science's "running" / "needs you" no longer applies
            except Exception as e:
                print("request context:", e, file=sys.stderr)
        refs = []
        for pth in body.get("attachments") or []:
            rp = os.path.realpath(str(pth))
            if os.path.isfile(rp) and not rp.startswith(os.path.realpath(WS) + os.sep) and \
                    rp.startswith(os.path.realpath(cs.ROOT) + os.sep):
                refs.append(f"- Attached file (a figure from Claude Science's records, read-only): {rp}")
            elif rp.startswith(os.path.realpath(WS) + os.sep) and os.path.isfile(rp):
                refs.append(f"- Attached file: {rp}")
                src = same_figure(rp)
                if src:
                    refs.append(f"  This picture is the figure {src} made earlier in this workspace (same size in pixels). "
                                "Answer from the data and script behind that figure (same folder, or the code that wrote it), not by reading the picture.")
        for vid in body.get("mention_artifacts") or []:
            a = cs.artifact_path(org, str(vid))
            if a:
                refs.append(f"- @{a['filename']} (Claude Science artifact, read-only): {a['path']}")
        for msid in body.get("mention_sessions") or []:
            try:
                m2 = cs.session_meta(org, str(msid))
                refs.append(f"- #{m2['name']}: Claude Science session id {m2['id']} (read it with `python3 tools/cs.py show {m2['id']}`)")
            except Exception:
                pass
        for sk in body.get("skills") or []:
            refs.append(f"- The user picked the skill /{sk}: invoke it with the Skill tool (it is in .claude/skills/{sk}/SKILL.md) and follow it.")
        cf = str(body.get("continue_from") or "")
        if cf:    # Send ⌄ → Continue as a new session: this new session picks up where that one stopped
            src = []
            try:
                m2 = cs.session_meta(org, cf)
                src.append(f"Claude Science session #{m2['name']} (id {m2['id']}; read it with `python3 tools/cs.py show {m2['id']}`)")
            except Exception:
                pass
            sid0 = threads().get(cf)
            if sid0 and os.path.exists(os.path.join(CC_PROJECT, sid0 + ".jsonl")):
                src.append(f"the Claude Code transcript of that conversation in this app: {P.fwd(os.path.join(CC_PROJECT, sid0 + '.jsonl'))} (JSON lines; read the last part first)")
            if src:
                ctx.append("[Continued from an earlier session] This new session continues an earlier one. Before answering, read enough of it "
                           "to pick up where it stopped: " + "; and ".join(src) + ". Files it made are in outputs/.")
        if body.get("plan_first"):    # Send ⌄ → Plan first
            ctx.append("[Plan first] For this message, first write a short numbered plan of what you will do (data, steps, tools, where the "
                       "results will go). Don't run code, submit jobs or change files yet: end by asking the user to approve or change the plan.")
        if refs:
            ctx.append("[References from the composer]\n" + "\n".join(refs))
        full = ("\n".join(ctx) + USER_MARK + prompt) if ctx else prompt
        if P.IS_WIN and ctx:
            full = full.replace("python3 tools/", shlex.quote(P.fwd(P.python_exe())) + " tools/")

        allowed = ["Read", "Glob", "Grep", "Write", "Edit", "TodoWrite", "WebSearch", "WebFetch", "Skill",
                   f"Bash(python3 tools/cs.py:*)", "Bash(python3 tools/mem.py:*)", f"Read(/{cs.ROOT}/**)",
                   *([f"Bash({shlex.quote(P.fwd(P.python_exe()))} tools/cs.py:*)", f"Bash({shlex.quote(P.fwd(P.python_exe()))} tools/mem.py:*)",
                      f"Read({P.fwd(cs.ROOT)}/**)"] if P.IS_WIN else []),
                   "mcp__sd__search_skills",
                   "Bash(wc:*)", "Bash(head:*)", "Bash(tail:*)", "Bash(grep:*)", "Bash(sort:*)", "Bash(uniq:*)",
                   "Bash(ls:*)", "Bash(cat:*)", "Bash(echo:*)", "Bash(cut:*)"]
        if body.get("allow_bash"):
            allowed.append("Bash")
        disallowed = [f"{t}({pp}/**)" for pp in rule_paths(cs.ROOT) for t in ("Edit", "Write", "NotebookEdit")]
        extra = []
        if body.get("delegation") is False:
            disallowed.append("Task")
            extra.append("- Delegation is off: do not start subagents.")
        mem_on = body.get("memory") is not False
        if mem_on:
            allowed += ["mcp__sd__write_memory", "mcp__sd__read_memory", "mcp__sd__search_memory"]
        if not mem_on:
            extra.append("- Memory is off: do not consult or save memories for this answer.")
        else:
            blk, _n = M.context_block(org, key, project_id)
            extra.append(blk or "- Memory: nothing remembered yet for this context. Find memories with the search_memory and read_memory tools; save what later conversations should know with write_memory.")
        if body.get("auto_review"):
            rm = body.get("reviewer_model") or "the same model"
            extra.append(f"- Auto-review is on: before giving your final answer, re-check every number and claim against the files or outputs you used (as a reviewer would, reviewer model: {rm}) and fix anything wrong.")
        if not body.get("allow_bash"):
            extra.append("- Auto mode is off: you cannot run arbitrary commands; analyse with the read tools and cs.py.")
        host_pick = str(body.get("compute_host") or "") or None
        extra.append(compute_prompt(body.get("compute") is not False and bool(body.get("allow_bash")), host_pick))
        ecp = extra_compute_prompt()
        if ecp:
            extra.append(ecp)
        pinfo = ACCT.project_info(org, project_id) if project_id else None
        if pinfo and (pinfo.get("instructions") or "").strip():
            extra.append(f"\n## Instructions for this project ({pinfo.get('name') or 'project'})\n{pinfo['instructions'].strip()}")
        _uiset = ui_effective()
        if (_uiset.get("contact_email") or "").strip():
            extra.append(f"- Contact email for research data services that ask for one (NCBI E-utilities, EBI, OurResearch/Unpaywall): {_uiset['contact_email'].strip()}")
        spec = body.get("specialist")
        if spec:
            row = ACCT.specialist_instructions(org, spec)
            if row:
                extra.append(f"\n## Specialist: {row[0]}\n{row[1]}")
        # folders: ones added in this app may be edited by Claude (unless read-only); any folder set to read-only here
        # is protected from the edit tools and, through the guard hook, from shell commands
        roots = [r for r in LIB.host_roots(org) if r.get("exists")]
        ro = [r["path"] for r in roots if r.get("mode") == "r"]
        mine = [r for r in roots if r.get("from") == "app"]
        for pth in ro + F.revoked_write_folders():
            disallowed += [f"{t}({pp}/**)" for pp in rule_paths(pth) for t in ("Edit", "Write", "NotebookEdit")]
        try:   # Settings → Network and Credentials
            _doms = F.allowed_domains_for_claude()
            extra.append("- Sites your code may download data from without asking (Settings → Network): " + ", ".join(_doms[:400]) +
                         ". Before code downloads from any other site, say which site and why, and ask the user first.")
            _kc = F.creds_for_claude()
            if _kc:
                extra.append(f"- Credentials the user saved in Settings → Credentials ({'Windows Credential Manager' if P.IS_WIN else 'macOS Keychain'}): " + "; ".join(_kc) +
                             f". Read a field only when the task needs it, with {P.cred_read_hint()} (for example GITHUB_TOKEN / GH_TOKEN from a GitHub token, "
                             "AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY from AWS, MODAL_TOKEN_ID / MODAL_TOKEN_SECRET from Modal, or a custom key as the environment "
                             "variable of the same name), pass it to the program through an environment variable inside the same command, and never print, "
                             "save or send the value anywhere else. Tell the user which credential you are about to use and why before the first use in a conversation."
                             + (" A GitHub token is saved: plain `git push` / `git pull` / `git clone` to https://github.com already use it (Dou Hua answers git's "
                                "credential request itself), so do not read the token for git; if the remote is an SSH address (git@github.com:…), push to the "
                                "https://github.com/… form of it instead." if any(" (GitHub" in x for x in _kc) else ""))
            else:
                extra.append("- No credentials are saved in Settings → Credentials.")
            extra.append("- Credentials (tokens, keys, passwords) come only from Settings → Credentials or from the user. Never search files for them, "
                         "and never read or decrypt Claude Science's stored secrets (its .oauth-tokens, encryption.key, or the user_secrets / oauth_tokens / "
                         "anthropic_api_keys tables). If git push or another service needs a credential that is not saved, ask the user to add it in "
                         "Dou Hua: Settings (gear, bottom left) → Credentials → GitHub (or the matching service), then try again. "
                         "The standalone Claude Science app is no longer available, so never suggest going back to it or to one of its sessions to finish "
                         "something: do it here.")
        except Exception:
            pass
        if mine or ro:
            extra.append("- Folders the user set up for you in this app: " + "; ".join(
                f"{r['path']} ({'read-only' if r.get('mode') == 'r' else 'read-write'})" for r in (mine + [r for r in roots if r['path'] in ro and r not in mine])[:40]) +
                ". Leave read-only folders unchanged: copy files into outputs/ to change them.")
        cmd = [CLAUDE, "-p", "--output-format", "stream-json", "--verbose",
               "--permission-mode", "acceptEdits", "--append-system-prompt", for_this_os(system_append() + "\n" + "\n".join(extra)),
               "--allowedTools", *allowed, "--disallowedTools", *disallowed]
        for r in mine[:40]:
            if r.get("mode") != "r":
                cmd += ["--add-dir", r["path"]]
        if resume:
            # a session made when the workspace was elsewhere: Claude Code resumes only from this folder's records,
            # so put a copy of its transcript here (the original stays where it is)
            here = os.path.join(CC_PROJECT, resume + ".jsonl")
            if re.fullmatch(r"[0-9a-f-]{36}", resume) and not os.path.isfile(here):
                hits = glob.glob(os.path.join(os.path.dirname(CC_PROJECT), "*", resume + ".jsonl"))
                if hits:
                    try:
                        os.makedirs(CC_PROJECT, exist_ok=True)
                        shutil.copy2(max(hits, key=os.path.getmtime), here)
                    except OSError:
                        pass
            cmd += ["--resume", resume]
        if body.get("model"):
            cmd += ["--model", body["model"]]
        if body.get("effort") in ("low", "medium", "high", "xhigh", "max"):
            cmd += ["--effort", body["effort"]]
        try:
            F.sync_skills(org)
        except Exception:
            pass
        _mcp_env = {"CSV_ORG": org or "", "CSV_SESSION": key or "", "CSV_PROJECT": project_id or "", "CSV_HOME": WS,
                    "PYTHONDONTWRITEBYTECODE": "1"}
        cmd += ["--mcp-config", json.dumps({"mcpServers": {"sd": {"type": "stdio", "command": P.python_exe(),
                                                                "args": [os.path.join(TOOLS, "memmcp.py")], "env": _mcp_env}}})]
        env = dict(os.environ)
        for k in ("CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SSE_PORT"):
            env.pop(k, None)
        env["PATH"] = os.path.expanduser("~/.local/bin") + os.pathsep + env.get("PATH", "")
        env["CSV_SESSION"] = key or ""
        env["SCIENCE_DESK_CS_ROOT"] = cs.ROOT     # the guard hook keeps Bash from writing there
        env["SCIENCE_DESK_RO_DIRS"] = os.pathsep.join(ro)   # ...and in folders added as read-only
        env["GIT_OPTIONAL_LOCKS"] = "0"           # reading a repo never rewrites its index
        env["PYTHONDONTWRITEBYTECODE"] = "1"      # running Claude Science's envs never adds __pycache__ to them
        env["CSV_ORG"] = org or ""
        env["CSV_PROJECT"] = project_id or ""
        _sub = body.get("subagent_model") or F.ui_get().get("subagent_model") or ACCT.cs_defaults(None).get("subagent_model")
        if _sub:
            env["CLAUDE_CODE_SUBAGENT_MODEL"] = str(_sub)
        env.update(F.endpoint_env())
        try:
            env.update(F.git_cred_env(env))     # a saved GitHub token works for git push without Claude seeing it
        except Exception:
            pass
        _ui = F.ui_get()
        if _ui.get("proxy"):                       # Customize → Network: proxy and package mirror for Claude's runs
            for k in ("HTTPS_PROXY", "HTTP_PROXY", "https_proxy", "http_proxy"):
                env[k] = _ui["proxy"]
        if _ui.get("pip_index"):
            env["PIP_INDEX_URL"] = _ui["pip_index"]
        if host_pick:
            env["CSV_HOST"] = host_pick
        env["BASH_DEFAULT_TIMEOUT_MS"] = "600000"
        env["BASH_MAX_TIMEOUT_MS"] = "600000"
        exe = CLAUDE if CLAUDE and os.access(CLAUDE, os.X_OK) else _find_claude()
        cmd[0] = exe
        if not exe:
            return self._json({"error": ("Claude Code is not installed on this PC. In PowerShell run:  irm https://claude.ai/install.ps1 | iex   then run  claude  once to sign in, and try again."
                                         if P.IS_WIN else "Claude Code is not installed on this Mac. In Terminal run:  curl -fsSL https://claude.ai/install.sh | bash   then run  claude  once to sign in, and try again.")}, 503)
        env["PATH"] = os.path.dirname(exe) + os.pathsep + env.get("PATH", "")
        try:
            proc = subprocess.Popen(cmd, cwd=WS, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                    stderr=subprocess.PIPE, text=True, bufsize=1, start_new_session=True)
        except Exception as e:
            return self._json({"error": f"无法启动 claude: {e}"}, 500)
        proc.stdin.write(full)
        proc.stdin.close()
        thread_on = bool(body.get("thread") or lid)

        turn_events = []
        model_for_mem = "claude-sonnet-5-5"

        out_before = outputs_snapshot()

        def on_event(ev):
            if ev.get("type") == "rate_limit_event":
                save_limits(ev.get("rate_limit_info"))
            if ev.get("type") == "result":
                save_ctxwin(ev.get("modelUsage"))
            if ev.get("type") in ("assistant", "user"):
                turn_events.append(ev)
            if ev.get("type") == "result":
                try:
                    attribute_outputs(out_before, key, project_id)
                except Exception:
                    pass
            if ev.get("type") == "result" and mem_on and key and not ev.get("is_error"):
                if not any(isinstance(b, dict) and b.get("type") == "tool_use" and str(b.get("name") or "").endswith("write_memory")
                           for e2 in turn_events if e2.get("type") == "assistant"
                           for b in ((e2.get("message") or {}).get("content") or [])):
                    M.extract_async(org, key, project_id, prompt, list(turn_events), cmd[0], model=model_for_mem)
            if ev.get("session_id") and key and thread_on:
                save_thread(key, ev["session_id"])
            if lid and ev.get("type") == "result":
                F.local_upsert(lid)
            if ev.get("type") == "user" and _meta_note(ev):
                return []               # Claude Code's own notes to the model (e.g. how an image was scaled), never shown
            if ev.get("type") in ("assistant", "user") and ev.get("message"):
                try:
                    pm = cs.parse_message(ev["message"])
                except Exception:
                    return []
                out = [{"type": "msg", "m": pm, "session_id": ev.get("session_id")}]
                if ev.get("type") == "assistant" and (ev["message"].get("stop_reason") == "refusal"):
                    out.append({"type": "flagged", "model": ev["message"].get("model")})   # a safety filter stopped the answer
                return out
            return [ev]

        rid = secrets.token_hex(6)
        run = F.start_run(rid, key or rid, proc, title, on_event)
        self._stream_start()
        try:
            self._emit({"type": "run", "rid": rid})
            for ev in run.follow(0):
                self._emit(ev if ev is not None else {"type": "tick"})
        except (BrokenPipeError, ConnectionResetError):
            pass            # the run keeps going; the page can re-attach with /api/follow


def list_workspace():
    out = []
    for d, dirs, files in os.walk(WS):
        dirs[:] = [x for x in dirs if not x.startswith(".")]
        for fn in files:
            if fn.startswith(".") or fn == "CLAUDE.md":
                continue
            p = os.path.join(d, fn)
            st = os.stat(p)
            out.append({"path": os.path.relpath(p, WS), "size": st.st_size, "mtime": st.st_mtime})
    out.sort(key=lambda x: -x["mtime"])
    return out[:300]


if __name__ == "__main__":
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), H)
    srv.daemon_threads = True
    print(f"Dou Hua: http://127.0.0.1:{PORT}", flush=True)
    threading.Thread(target=backfill_outputs, daemon=True).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
