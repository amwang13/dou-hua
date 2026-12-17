"""Keep computation off cluster login nodes, and keep Claude Science's folder read-only.

Used three ways: by h2.py (`run` only accepts light commands), and as a Claude Code
PreToolUse hook (`python3 loginguard.py --hook`) that blocks Bash commands which ssh
into a cluster login node to run anything but light file/queue commands.
All real work must go through the scheduler (h2.py submit → sbatch on compute nodes).

The same hook also refuses Bash commands that would change anything inside Claude Science's folder
(~/.claude-science, its session workspaces included): Dou Hua only reads it, and the folder may be
the only copy of that work. Work continues on a copy in Dou Hua's own folder.
"""
import json
import os
import re
import shlex
import subprocess
import sys

LIGHT = {
    "ls", "ll", "cat", "head", "tail", "less", "more", "wc", "file", "stat", "readlink", "realpath", "basename", "dirname",
    "pwd", "cd", "echo", "printf", "true", "false", "test", "[", "date", "whoami", "id", "groups", "hostname", "uname", "env",
    "which", "type", "command", "mkdir", "touch", "mv", "cp", "ln", "rm", "rmdir", "chmod", "find", "grep", "egrep", "du", "df",
    "quota", "myquota", "myresources", "squeue", "sacct", "sinfo", "scontrol", "sbatch", "scancel", "sshare", "sacctmgr",
    "sprio", "seff", "qstat", "qsub", "qdel", "qacct", "sort", "uniq", "cut", "tr", "awk", "sed", "column", "xargs",
    "md5sum", "sha256sum", "sleep", "export", "source", ".", "module", "set", "exit", "nproc", "free", "mktemp",
}
# allowed only with these leading sub-commands
SUB = {"conda": {"env", "info", "list", "activate", "deactivate"}, "module": None, "git": {"status", "log", "clone", "pull", "rev-parse", "remote"}}
SEP = re.compile(r"\|\||&&|;|\||\n|&")
MSG = ("Computation is not allowed on the cluster login node. Only light file/queue commands (ls, cat, squeue, sacct, mkdir, cp, sbatch, scancel…) "
       "may run there. Put the work in a Slurm job instead: `python3 tools/h2.py submit … --cmd \"…\"` (it runs on a compute node), then `h2.py wait/fetch`. "
       "For an interactive check use a tiny job too.")


OPS = {"&&", "||", ";", "|", "&", ";;", "|&", "\n"}


def _segments(cmd):
    """Quote-aware split of a shell line into simple commands (lists of words)."""
    lx = shlex.shlex(cmd.replace("\n", " ; "), posix=True, punctuation_chars=True)
    lx.whitespace_split = True
    cur, out = [], []
    try:
        for t in lx:
            if t in OPS or (t and set(t) <= set("&|;")):      # an empty argument ('') is not an operator
                if cur:
                    out.append(cur)
                cur = []
            elif t in ("(", ")", "{", "}"):
                continue
            else:
                cur.append(t)
    except ValueError:
        return [cmd.split()]
    if cur:
        out.append(cur)
    return out


def check(cmd):
    """Return None if `cmd` is light enough for a login node, else the reason."""
    if not cmd.strip():
        return None
    if "`" in cmd or "$(" in cmd or "<(" in cmd:
        return "command substitution is not allowed on the login node"
    for toks in _segments(cmd):
        while toks and re.match(r"^\w+=", toks[0]):
            toks = toks[1:]
        while toks and toks[0] in ("time", "nice", "nohup", "timeout", "exec", "builtin", "sudo"):
            if toks[0] in ("nohup", "time", "sudo", "exec"):
                return f"`{toks[0]}` is not allowed on the login node"
            toks = toks[1:]
            if toks and re.match(r"^-?\d", toks[0]):
                toks = toks[1:]
        if not toks:
            continue
        exe = os.path.basename(toks[0])
        if exe in ("bash", "sh", "zsh") and len(toks) >= 3 and toks[1] in ("-c", "-lc", "-l", "-ic"):
            r = check(toks[-1])
            if r:
                return r
            continue
        if exe in SUB:
            allowed = SUB[exe]
            if allowed is None or (len(toks) > 1 and toks[1] in allowed):
                continue
            return f"`{' '.join(toks[:2])}` is not allowed on the login node"
        if exe not in LIGHT:
            return f"`{exe}` is computation — not allowed on the login node"
        if exe == "find" and any(t in ("-exec", "-execdir", "-ok", "-delete") for t in toks):
            return "find -exec/-delete is not allowed on the login node"
        if exe in ("xargs",) and len(toks) > 1:
            r = check(" ".join(t for t in toks[1:] if not t.startswith("-")))
            if r:
                return r
    return None


def _cluster_names():
    names = set()
    try:
        sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
        import features
        for h in features.all_hosts():
            names.add(h["alias"])
        c = features.cluster_info() or {}
        hn = c.get("hostname") or ""
        if hn:
            names.add(hn)
            # any other alias in ~/.ssh/config pointing at the same login host
            for a in features.ssh_config_hosts():
                try:
                    out = subprocess.run(["ssh", "-G", a], capture_output=True, text=True, timeout=5).stdout
                    m = re.search(r"^hostname (\S+)", out, re.M)
                    if m and m.group(1) == hn:
                        names.add(a)
                except Exception:
                    pass
    except Exception:
        pass
    return {n for n in names if n}


SSH_OPTS_WITH_ARG = set("bcDEeFIiJLlmOoPpQRSWw")


def _ssh_calls(cmd):
    """Yield (host, remote_command) for each ssh invocation in a shell command line."""
    for toks in _segments(cmd):
        for i, t in enumerate(toks):
            if os.path.basename(t) != "ssh":
                continue
            j = i + 1
            while j < len(toks) and toks[j].startswith("-"):
                o = toks[j]
                j += 2 if (len(o) == 2 and o[1] in SSH_OPTS_WITH_ARG) else 1
            if j < len(toks):
                host = toks[j].split("@")[-1]
                rest = toks[j + 1:]
                yield host, (rest[0] if len(rest) == 1 else " ".join(shlex.quote(x) for x in rest))
            break


CS_ROOT = os.path.realpath(os.environ.get("SCIENCE_DESK_CS_ROOT") or os.path.expanduser("~/.claude-science"))
# folders the user added as read-only, passed in by the app (separated by ":")
RO_DIRS = [os.path.realpath(x) for x in (os.environ.get("SCIENCE_DESK_RO_DIRS") or "").split(os.pathsep) if x.strip()]
PROTECTED = [CS_ROOT] + [x for x in RO_DIRS if x not in ("/", os.path.expanduser("~"))]
CS_MSG = ("This folder is read-only in Dou Hua (Claude Science's records in ~/.claude-science, or a folder the user "
          "added as read-only). Copy what you need into the current folder first (for example `cp -R <path> outputs/<name>`), "
          "then work on the copy.")
# commands that only read, allowed even when run inside Claude Science's folder
READ_ONLY = {"ls", "ll", "cat", "head", "tail", "less", "more", "wc", "file", "stat", "readlink", "realpath", "basename",
             "dirname", "pwd", "cd", "pushd", "popd", "echo", "printf", "true", "false", "test", "[", "date", "whoami", "id",
             "hostname", "uname", "env", "which", "type", "grep", "egrep", "fgrep", "rg", "du", "df", "sort", "uniq", "cut", "tr",
             "awk", "sed", "column", "md5", "md5sum", "shasum", "sha1sum", "sha256sum", "diff", "cmp", "comm", "jq", "xxd", "od",
             "strings", "tree", "nl", "fold", "paste", "join", "zcat", "gzcat", "bzcat", "xzcat", "find", "cp", "rsync", "tar",
             "ditto", "sqlite3", "git", "export", "set", "exit", "sleep", "tee", "xargs", "open"}
# always change their arguments
WRITE_ARGS = {"rm", "rmdir", "unlink", "shred", "truncate", "touch", "mkdir", "chmod", "chown", "chgrp", "chflags", "mv",
              "setfacl", "srm"}
# change their last argument (the destination)
WRITE_DEST = {"cp", "rsync", "scp", "install", "ditto", "ln"}
GIT_READ = {"status", "log", "show", "diff", "rev-parse", "ls-files", "ls-tree", "cat-file", "describe", "blame", "shortlog",
            "grep", "rev-list", "reflog", "whatchanged", "show-ref", "for-each-ref", "count-objects", "fsck", "version", "help"}
PREFIX = {"sudo", "nohup", "time", "command", "exec", "nice", "caffeinate", "stdbuf"}
REDIR = re.compile(r"^(\d*|&)(>>?|>\|)$")


def _in_cs(p):
    try:
        rp = os.path.realpath(p)
    except Exception:
        return False
    return any(rp == r or rp.startswith(r + os.sep) for r in PROTECTED)


def _expand(w, vars_, cwd):
    w = re.sub(r"\$\{(\w+)\}|\$(\w+)", lambda m: vars_.get(m.group(1) or m.group(2), m.group(0)), w)
    if w == "~" or w.startswith("~/"):
        w = os.path.expanduser(w)
    return w if os.path.isabs(w) else os.path.join(cwd, w)


def cs_write(cmd, cwd=None, _depth=0):
    """None if `cmd` leaves Claude Science's folder (and any folder set to read-only) unchanged as far as can be
    told, else the reason it would not."""
    cwd = cwd or os.getcwd()
    vars_ = {"HOME": os.path.expanduser("~"), "PWD": cwd}
    if _depth < 3:                      # $( … ) and ` … ` run commands of their own
        for inner in re.findall(r"\$\(([^()]*)\)|`([^`]*)`", cmd):
            why = cs_write(inner[0] or inner[1], cwd, _depth + 1)
            if why:
                return why
    mentions = "claude-science" in cmd or _in_cs(cwd) or any(r in cmd or os.path.basename(r) in cmd for r in PROTECTED[1:])
    if not mentions and "$" not in cmd and "cd " not in cmd:
        return None
    for seg in _segments(cmd):
        words = [w for w in seg if w not in ("(", ")", "{", "}")]
        while words and re.match(r"^\w+=", words[0]):          # VAR=value [command]
            k, _, v = words[0].partition("=")
            vars_[k] = _expand(v, vars_, cwd) if ("/" in v or v.startswith("~") or v.startswith("$")) else v
            words = words[1:]
        while words and os.path.basename(words[0]) in PREFIX:
            words = words[1:]
        if words and os.path.basename(words[0]) == "env":
            words = words[1:]
            while words and (re.match(r"^\w+=", words[0]) or words[0].startswith("-")):
                words = words[1:]
        if not words:
            continue
        name = os.path.basename(words[0])
        args = words[1:]
        # installing into one of Claude Science's conda environments changes its folder
        exe = _expand(words[0], vars_, cwd) if "/" in words[0] else ""
        if exe and _in_cs(exe):
            inst = {"install", "uninstall", "remove", "update", "upgrade", "create", "clean", "download", "develop"}
            if name in ("pip", "pip3", "conda", "mamba", "micromamba", "uv") and inst & set(args):
                return f"`{name} {next(a for a in args if a in inst)}` would change a conda environment inside a read-only folder"
            if name.startswith("python") and "-m" in args and args[args.index("-m") + 1:args.index("-m") + 2] in (["pip"], ["ensurepip"], ["conda"]) and inst & set(args):
                return "`python -m pip install` would change a conda environment inside a read-only folder"
            if name in ("R", "Rscript") and re.search(r"install\.packages|BiocManager::install|devtools::install|remotes::install|pak::", " ".join(args)):
                return "installing R packages would change a conda environment inside a read-only folder"
        if name in ("conda", "mamba", "micromamba", "pip", "pip3"):
            for j, a in enumerate(args):
                if a in ("-p", "--prefix", "--target", "-t", "--root") and j + 1 < len(args) and _in_cs(_expand(args[j + 1], vars_, cwd)):
                    return f"`{name} {a} …` points into a read-only folder"
                if (a.startswith("--prefix=") or a.startswith("--target=")) and _in_cs(_expand(a.split("=", 1)[1], vars_, cwd)):
                    return f"`{name} {a.split('=')[0]}` points into a read-only folder"
        if name == "export":
            for a in args:
                if "=" in a:
                    k, _, v = a.partition("=")
                    vars_[k] = _expand(v, vars_, cwd) if ("/" in v or v.startswith("~") or v.startswith("$")) else v
            continue
        # where the redirections go
        plain = []
        i = 0
        while i < len(args):
            a = args[i]
            if REDIR.match(a) and i + 1 < len(args):
                tgt = args[i + 1]
                if not re.match(r"^(\d+|-)$", tgt) and _in_cs(_expand(tgt, vars_, cwd)):
                    return f"`{a} {tgt}` writes inside a read-only folder"
                i += 2
                continue
            if a in ("<", "<<", "<<<", "<<-") and i + 1 < len(args):
                i += 2
                continue
            plain.append(a)
            i += 1
        args = plain
        pos = [a for a in args if not a.startswith("-")]
        paths = [_expand(a, vars_, cwd) for a in pos]
        here = _in_cs(cwd)
        if name in ("cd", "pushd"):
            tgt = pos[0] if pos else "~"
            if tgt != "-":
                cwd = os.path.normpath(_expand(tgt, vars_, cwd))
                vars_["PWD"] = cwd
            continue
        if name == "xargs":                                     # … | xargs rm
            rest = [a for a in args if not a.startswith("-")]
            if rest and os.path.basename(rest[0]) in WRITE_ARGS | WRITE_DEST and ("claude-science" in cmd or here):
                return f"`xargs {os.path.basename(rest[0])}` may change files inside a read-only folder"
            continue
        if name == "git":
            gdir, sub, j = cwd, None, 0
            while j < len(args):
                a = args[j]
                if a == "-C" and j + 1 < len(args):
                    gdir = _expand(args[j + 1], vars_, gdir); j += 2; continue
                if a.startswith("--git-dir=") or a.startswith("--work-tree="):
                    gdir = _expand(a.split("=", 1)[1], vars_, gdir); j += 1; continue
                if a in ("--git-dir", "--work-tree") and j + 1 < len(args):
                    gdir = _expand(args[j + 1], vars_, gdir); j += 2; continue
                if a.startswith("-"):
                    j += 1; continue
                sub = a
                break
            rest = args[j + 1:] if sub else []
            if _in_cs(gdir) and sub:
                prest = [r for r in rest if not r.startswith("-")]
                if sub in GIT_READ:
                    ok = True
                elif sub == "branch":
                    ok = not prest and not any(r in ("-d", "-D", "-m", "-M", "-c", "-C", "-f", "--delete", "--move", "--copy", "--force",
                                                     "-u", "--unset-upstream", "--edit-description") or r.startswith("--set-upstream")
                                               for r in rest)
                elif sub == "tag":
                    ok = not rest or (("-l" in rest or "--list" in rest) and not any(r in ("-d", "-a", "-s", "-f", "-m", "--delete") for r in rest))
                elif sub == "remote":
                    ok = not rest or rest[0] in ("-v", "--verbose", "show", "get-url")
                elif sub == "config":
                    ok = any(r in ("--get", "--get-all", "--list", "-l", "--get-regexp") for r in rest)
                elif sub == "stash":
                    ok = rest[:1] in (["list"], ["show"])
                else:
                    ok = False
                if not ok:
                    return f"`git {sub}` would change a repository inside a read-only folder"
            continue
        if name == "sqlite3":
            if any(_in_cs(p) for p in paths) and "-readonly" not in args:
                return "sqlite3 opens a database inside a read-only folder without -readonly"
            continue
        if name == "find":
            if any(_in_cs(p) for p in paths) or here:
                if any(a in ("-delete", "-exec", "-execdir", "-ok", "-okdir", "-fprint", "-fprintf", "-fls") for a in args):
                    return "`find` with -delete/-exec inside a read-only folder"
            continue
        if name in ("sed", "perl", "ruby", "gsed") and any(a == "-i" or a.startswith("-i") or a == "--in-place" for a in args):
            if any(_in_cs(p) for p in paths) or here:
                return f"`{name} -i` edits files inside a read-only folder"
            continue
        if name == "tee":
            if any(_in_cs(p) for p in paths):
                return "`tee` writes inside a read-only folder"
            continue
        if name == "dd":
            for a in args:
                if a.startswith("of=") and _in_cs(_expand(a[3:], vars_, cwd)):
                    return "`dd of=` writes inside a read-only folder"
            continue
        if name in ("tar", "bsdtar", "gtar"):
            flags = "".join(a.lstrip("-") for a in args if a.startswith("-") or (args and a == args[0] and not os.path.sep in a))
            dest = cwd
            for j, a in enumerate(args):
                if a in ("-C", "--directory") and j + 1 < len(args):
                    dest = _expand(args[j + 1], vars_, cwd)
            if ("x" in flags or "--extract" in args) and _in_cs(dest):
                return "`tar` would extract into a read-only folder"
            if "c" in flags or "--create" in args:
                for j, a in enumerate(args):
                    if (a == "-f" or (a.startswith("-") and a.endswith("f") and not a.startswith("--"))) and j + 1 < len(args):
                        if _in_cs(_expand(args[j + 1], vars_, cwd)):
                            return "`tar` would write an archive inside a read-only folder"
            continue
        if name in ("unzip", "7z", "7za"):
            if "-l" in args or "-t" in args or (name != "unzip" and pos[:1] in (["l"], ["t"])):
                continue
            dest = cwd
            for j, a in enumerate(args):
                if a == "-d" and j + 1 < len(args):
                    dest = _expand(args[j + 1], vars_, cwd)
            if _in_cs(dest):
                return f"`{name}` would extract into a read-only folder"
            continue
        if name in ("gzip", "gunzip", "bzip2", "bunzip2", "xz", "unxz", "zstd", "unzstd", "pigz"):
            if not any(a in ("-c", "--stdout", "-l", "--list", "-t", "--test") for a in args) and any(_in_cs(p) for p in paths):
                return f"`{name}` would change files inside a read-only folder"
            continue
        if name in ("curl", "wget"):
            for j, a in enumerate(args):
                if a in ("-o", "--output", "-O", "--output-document", "-P", "--directory-prefix") and j + 1 < len(args):
                    if a != "-O" or name == "wget":
                        if _in_cs(_expand(args[j + 1], vars_, cwd)):
                            return f"`{name}` would save inside a read-only folder"
            if here and ("-O" in args or "--remote-name" in args or name == "wget"):
                return f"`{name}` would save inside a read-only folder"
            continue
        if name == "xattr":
            if any(a in ("-w", "-d", "-c") for a in args) and any(_in_cs(p) for p in paths):
                return "`xattr` would change files inside a read-only folder"
            continue
        if name in WRITE_ARGS:
            if any(_in_cs(p) for p in paths):
                return f"`{name}` would change files inside a read-only folder"
            continue
        if name in WRITE_DEST:
            dest = None
            for j, a in enumerate(args):
                if a in ("-t", "--target-directory") and j + 1 < len(args):
                    dest = _expand(args[j + 1], vars_, cwd)
            if dest is None and len(paths) >= (1 if name == "ln" and len(paths) == 1 else 2):
                dest = paths[-1] if not (name == "ln" and len(paths) == 1) else cwd
            if dest and _in_cs(dest):
                return f"`{name}` would write inside a read-only folder"
            continue
        if here and name not in READ_ONLY:
            return f"`{name}` runs inside a read-only folder, where anything it writes would land"
    return None


def hook():
    try:
        ev = json.load(sys.stdin)
    except Exception:
        return 0
    if ev.get("tool_name") != "Bash":
        return 0
    cmd = (ev.get("tool_input") or {}).get("command") or ""
    try:
        why = cs_write(cmd, ev.get("cwd") or None)
    except Exception:
        why = None
    if why:
        print(f"Blocked: {why}. " + CS_MSG, file=sys.stderr)
        return 2
    if "ssh" not in cmd:
        return 0
    names = _cluster_names()
    for host, remote in _ssh_calls(cmd):
        if host not in names:
            continue
        if not remote.strip():
            print("Opening an interactive shell on the cluster login node is not allowed. " + MSG, file=sys.stderr)
            return 2
        why = check(remote)
        if why:
            print(f"Blocked: {why}. " + MSG, file=sys.stderr)
            return 2
    return 0


if __name__ == "__main__":
    if "--hook" in sys.argv:
        sys.exit(hook())
    if "--cs" in sys.argv:
        a = [x for x in sys.argv[1:] if x != "--cs"]
        print(cs_write(" ".join(a)) or "ok")
        sys.exit(0)
    r = check(" ".join(sys.argv[1:]))
    print(r or "ok")
