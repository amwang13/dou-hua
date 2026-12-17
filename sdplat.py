"""Dou Hua — what differs between macOS and Windows, in one place.
Every function does the Mac thing on a Mac (as the app always did) and the Windows thing on Windows."""
import json
import os
import re
import shutil
import subprocess
import sys

IS_WIN = os.name == "nt"
OS_NAME = "Windows" if IS_WIN else "macOS"
COMPUTER = "PC" if IS_WIN else "Mac"


# ------------------------------------------------------------------ child processes
if IS_WIN:
    # The server runs without a console (pythonw). Without this every ssh/git/claude it starts would flash a
    # black console window. A call that wants a window (open_terminal) passes its own creationflags.
    _NO_WINDOW = 0x08000000
    _Popen_init = subprocess.Popen.__init__

    def _popen_init(self, *a, **kw):
        if not kw.get("creationflags"):
            kw["creationflags"] = _NO_WINDOW
        kw.pop("start_new_session", None)          # POSIX only
        return _Popen_init(self, *a, **kw)
    subprocess.Popen.__init__ = _popen_init


def python_exe():
    """The Python that runs this app, for commands Claude Code types (never pythonw: its output would be lost)."""
    p = sys.executable or "python3"
    if IS_WIN and os.path.basename(p).lower() == "pythonw.exe":
        q = os.path.join(os.path.dirname(p), "python.exe")
        if os.path.exists(q):
            p = q
    return p


def fwd(p):
    """A path written the way both Git Bash and Python on Windows accept it (C:/Users/...)."""
    return str(p).replace("\\", "/") if IS_WIN else str(p)


def pid_alive(pid):
    if pid <= 0:
        return False
    if IS_WIN:      # os.kill(pid, 0) on Windows would send Ctrl+C to it: ask tasklist instead
        try:
            out = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/FO", "CSV", "/NH"], capture_output=True, text=True, timeout=5).stdout
            return f'"{pid}"' in out
        except Exception:
            return False
    try:
        os.kill(pid, 0)
        return True
    except PermissionError:
        return True
    except OSError:
        return False


def proc_name(pid):
    if IS_WIN:
        try:
            out = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/FO", "CSV", "/NH"], capture_output=True, text=True, timeout=5).stdout
            m = re.match(r'"([^"]+)"', out.strip())
            return m.group(1) if m else ""
        except Exception:
            return ""
    try:
        return subprocess.run(["ps", "-o", "comm=", "-p", str(pid)], capture_output=True, text=True, timeout=5).stdout
    except Exception:
        return ""


def kill_tree(pid):
    """Stop a process and what it started (Claude Code and the commands it is running)."""
    if IS_WIN:
        subprocess.run(["taskkill", "/T", "/F", "/PID", str(pid)], capture_output=True, timeout=20)
        return
    import signal
    try:
        os.killpg(os.getpgid(pid), signal.SIGTERM)
    except Exception:
        os.kill(pid, signal.SIGTERM)


def computer_name():
    if IS_WIN:
        return os.environ.get("COMPUTERNAME", "") or __import__("platform").node()
    try:
        n = subprocess.run(["scutil", "--get", "ComputerName"], capture_output=True, text=True, timeout=5).stdout.strip()
    except Exception:
        n = ""
    return n or os.uname().nodename.split(".")[0]


def mem_total():
    if IS_WIN:
        import ctypes

        class MS(ctypes.Structure):
            _fields_ = [("len", ctypes.c_ulong), ("load", ctypes.c_ulong), ("total", ctypes.c_ulonglong), ("avail", ctypes.c_ulonglong),
                        ("tp", ctypes.c_ulonglong), ("ap", ctypes.c_ulonglong), ("tv", ctypes.c_ulonglong), ("av", ctypes.c_ulonglong),
                        ("ave", ctypes.c_ulonglong)]
        m = MS(); m.len = ctypes.sizeof(MS)
        ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
        return int(m.total), int(m.total - m.avail)
    total = int(subprocess.run(["sysctl", "-n", "hw.memsize"], capture_output=True, text=True).stdout.strip() or 0)
    return total, 0


def load_avg(cores):
    try:
        return round(min(cores, os.getloadavg()[0]), 1)
    except (AttributeError, OSError):
        return 0


def dir_size(p):
    """Bytes in a folder (du on a Mac; walked in Python on Windows)."""
    if not os.path.exists(p):
        return None
    if not IS_WIN:
        try:
            r = subprocess.run(["du", "-sk", p], capture_output=True, text=True, timeout=600)
            return int(r.stdout.split()[0]) * 1024
        except Exception:
            return None
    tot = 0
    for root, dirs, files in os.walk(p):
        for f in files:
            try:
                tot += os.lstat(os.path.join(root, f)).st_size
            except OSError:
                pass
    return tot


def disk_free(p):
    du = shutil.disk_usage(p)
    return du.free, du.total


def choose_folder(prompt="Choose a folder Claude can use"):
    """The system's own folder picker; '' when cancelled."""
    if IS_WIN:
        ps = ("Add-Type -AssemblyName System.Windows.Forms;"
              "$f = New-Object System.Windows.Forms.FolderBrowserDialog;"
              f"$f.Description = '{prompt}'; $f.ShowNewFolderButton = $true;"
              "$o = New-Object System.Windows.Forms.Form -Property @{TopMost = $true};"
              "if ($f.ShowDialog($o) -eq 'OK') { [Console]::OutputEncoding = [Text.Encoding]::UTF8; $f.SelectedPath }")
        r = subprocess.run(["powershell", "-NoProfile", "-STA", "-Command", ps], capture_output=True, text=True, timeout=600)
        return r.stdout.strip() if r.returncode == 0 else ""
    r = subprocess.run(["osascript", "-e", f'POSIX path of (choose folder with prompt "{prompt}")'], capture_output=True, text=True, timeout=600)
    return r.stdout.strip() if r.returncode == 0 else ""


def to_trash(fp):
    """Moves a file to the Trash (Mac) or the Recycle Bin (Windows), where it can be restored."""
    if IS_WIN:
        ps = ("Add-Type -AssemblyName Microsoft.VisualBasic;"
              "[Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($env:SD_TRASH_PATH, 'OnlyErrorDialogs', 'SendToRecycleBin')")
        env = dict(os.environ, SD_TRASH_PATH=fp)
        r = subprocess.run(["powershell", "-NoProfile", "-Command", ps], capture_output=True, text=True, timeout=60, env=env)
        if r.returncode != 0 or os.path.exists(fp):
            raise OSError((r.stderr or "could not move it to the Recycle Bin").strip()[-200:])
        return
    trash = os.path.expanduser("~/.Trash")
    os.makedirs(trash, exist_ok=True)
    base, ext = os.path.splitext(os.path.basename(fp)); dest = os.path.join(trash, base + ext); k = 1
    while os.path.exists(dest):
        dest = os.path.join(trash, f"{base} {k}{ext}"); k += 1
    shutil.move(fp, dest)


def open_terminal(setup_dir, name, mac_script, win_script):
    """Runs a fixed script in a new Terminal (Mac) or PowerShell (Windows) window: the person types passwords
    there, never into this app."""
    os.makedirs(setup_dir, exist_ok=True)
    if IS_WIN:
        p = os.path.join(setup_dir, f"{name}.ps1")
        with open(p, "w", encoding="utf-8-sig") as f:
            f.write("$Host.UI.RawUI.WindowTitle = 'Dou Hua'\nClear-Host\n" + win_script +
                    "\nWrite-Host ''\nRead-Host 'Press Enter to close this window'\n")
        subprocess.Popen(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", p], creationflags=0x00000010)  # new console
        return p
    p = os.path.join(setup_dir, f"{name}.command")
    with open(p, "w") as f:
        f.write("#!/bin/zsh\nclear\n" + mac_script + '\necho\nread -k1 "?Press any key to close this window…"\n')
    os.chmod(p, 0o700)
    subprocess.Popen(["open", "-a", "Terminal", p])
    return p


def claude_candidates():
    if IS_WIN:
        la, ad = os.environ.get("LOCALAPPDATA", ""), os.environ.get("APPDATA", "")
        return ["~/.local/bin/claude.exe", os.path.join(la, "Programs", "claude", "claude.exe"),
                os.path.join(ad, "npm", "claude.cmd"), "~/.claude/local/claude.exe"]
    return ["~/.local/bin/claude", "~/.claude/local/claude", "/opt/homebrew/bin/claude", "/usr/local/bin/claude",
            "~/.npm-global/bin/claude", "~/.bun/bin/claude", "~/.volta/bin/claude"]


# ------------------------------------------------------------------ stored keys (Settings → Credentials)
KC_SERVICE = "Science Desk"


def _wincred():
    import ctypes
    from ctypes import wintypes

    class CREDENTIAL(ctypes.Structure):
        _fields_ = [("Flags", wintypes.DWORD), ("Type", wintypes.DWORD), ("TargetName", wintypes.LPWSTR),
                    ("Comment", wintypes.LPWSTR), ("LastWritten", wintypes.FILETIME), ("CredentialBlobSize", wintypes.DWORD),
                    ("CredentialBlob", ctypes.POINTER(ctypes.c_char)), ("Persist", wintypes.DWORD),
                    ("AttributeCount", wintypes.DWORD), ("Attributes", ctypes.c_void_p), ("TargetAlias", wintypes.LPWSTR),
                    ("UserName", wintypes.LPWSTR)]
    a = ctypes.WinDLL("advapi32", use_last_error=True)
    a.CredReadW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, ctypes.POINTER(ctypes.POINTER(CREDENTIAL))]
    a.CredWriteW.argtypes = [ctypes.POINTER(CREDENTIAL), wintypes.DWORD]
    a.CredDeleteW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD]
    a.CredFree.argtypes = [ctypes.c_void_p]
    return ctypes, a, CREDENTIAL


def cred_set(name, value):
    """Keeps a key in the macOS Keychain or the Windows Credential Manager (never in a file)."""
    if IS_WIN:
        ctypes, a, CREDENTIAL = _wincred()
        blob = str(value).encode("utf-16-le")
        c = CREDENTIAL()
        c.Type = 1                     # CRED_TYPE_GENERIC
        c.TargetName = f"{KC_SERVICE}:{name}"
        c.UserName = str(name)
        c.CredentialBlobSize = len(blob)
        c.CredentialBlob = ctypes.cast(ctypes.create_string_buffer(blob, len(blob)), ctypes.POINTER(ctypes.c_char))
        c.Persist = 2                  # CRED_PERSIST_LOCAL_MACHINE: this user, this PC
        if not a.CredWriteW(ctypes.byref(c), 0):
            raise ValueError("Windows did not save the key (error %d)" % ctypes.get_last_error())
        return
    r = subprocess.run(["security", "add-generic-password", "-U", "-s", KC_SERVICE, "-a", name, "-w", str(value)],
                       capture_output=True, text=True, timeout=20)
    if r.returncode != 0:
        raise ValueError("The Keychain did not save the key: " + (r.stderr or "").strip()[-200:])


def cred_get(name):
    if IS_WIN:
        ctypes, a, CREDENTIAL = _wincred()
        p = ctypes.POINTER(CREDENTIAL)()
        if not a.CredReadW(f"{KC_SERVICE}:{name}", 1, 0, ctypes.byref(p)):
            return None
        try:
            c = p.contents
            return ctypes.string_at(c.CredentialBlob, c.CredentialBlobSize).decode("utf-16-le")
        finally:
            a.CredFree(p)
    r = subprocess.run(["security", "find-generic-password", "-s", KC_SERVICE, "-a", name, "-w"], capture_output=True, text=True, timeout=20)
    return r.stdout.rstrip("\n") if r.returncode == 0 else None


def cred_delete(name):
    if IS_WIN:
        ctypes, a, _ = _wincred()
        a.CredDeleteW(f"{KC_SERVICE}:{name}", 1, 0)
        return
    subprocess.run(["security", "delete-generic-password", "-s", KC_SERVICE, "-a", str(name)], capture_output=True, timeout=20)


# Each saved credential is one item: "sd1:" + base64(JSON of its fields). Written through stdin, never on a command line.
_WIN_CHUNK = 1200          # characters per Windows credential blob (the blob limit is 2560 bytes of UTF-16)


def _raw_set(name, text):
    if IS_WIN:
        _raw_del(name)
        if len(text) <= _WIN_CHUNK:
            return cred_set(name, text)
        parts = [text[i:i + _WIN_CHUNK] for i in range(0, len(text), _WIN_CHUNK)]
        for i, part in enumerate(parts):
            cred_set(f"{name}#{i}", part)
        return cred_set(name, f"sdn:{len(parts)}")
    if not re.fullmatch(r"[\w:.#-]{1,120}", name) or not re.fullmatch(r"[\w:+/=.-]*", text):
        raise ValueError("Unexpected characters in a stored key")
    r = subprocess.run(["security", "-i"], input=f'add-generic-password -U -s "{KC_SERVICE}" -a "{name}" -w {text}\n',
                       capture_output=True, text=True, timeout=20)
    if _raw_get(name) != text:
        raise ValueError("The Keychain did not save the key: " + ((r.stderr or r.stdout or "").strip()[-200:] or "unknown error"))


def _raw_get(name):
    v = cred_get(name)
    if IS_WIN and v and v.startswith("sdn:"):
        try:
            return "".join(cred_get(f"{name}#{i}") or "" for i in range(int(v[4:])))
        except ValueError:
            return None
    return v


def _raw_del(name):
    if IS_WIN:
        v = cred_get(name)
        if v and v.startswith("sdn:"):
            try:
                for i in range(int(v[4:])):
                    cred_delete(f"{name}#{i}")
            except ValueError:
                pass
    cred_delete(name)


def secret_put(name, fields):
    import base64
    _raw_set(name, "sd1:" + base64.b64encode(json.dumps(fields).encode()).decode())


def secret_get(name):
    """The fields of a saved credential, or None. A key saved by an older version reads as {"value": ...}."""
    import base64
    v = _raw_get(name)
    if v is None:
        return None
    if v.startswith("sd1:"):
        try:
            return json.loads(base64.b64decode(v[4:]).decode())
        except Exception:
            return None
    return {"value": v}


def secret_del(name):
    _raw_del(name)


def git_cred_helper(account):
    """git config value: a credential helper that hands the saved GitHub token to git itself."""
    return f'!"{fwd(python_exe())}" "{fwd(os.path.abspath(__file__))}" gitcred {account}'


def cred_read_hint():
    """How Claude Code reads one field of a stored credential without showing it."""
    return f'`"{fwd(python_exe())}" "{fwd(os.path.abspath(__file__))}" get ID FIELD`'


def reveal(p):
    """Show a file or folder in Finder / File Explorer, selected."""
    if IS_WIN:
        subprocess.Popen(["explorer", "/select," + os.path.normpath(p)])
    else:
        subprocess.Popen(["open", "-R", p])


if __name__ == "__main__":      # sdplat.py get ID [FIELD]: prints one stored value, for a program that needs it
    if len(sys.argv) in (3, 4) and sys.argv[1] == "get":
        d = secret_get(sys.argv[2])
        if d is None:
            sys.exit("no key stored under that id")
        f = sys.argv[3] if len(sys.argv) == 4 else ("value" if "value" in d else next(iter(d), None))
        v = d.get(f) if f else None
        if v is None:
            sys.exit("that credential has no field " + str(f) + "; it has: " + ", ".join(d))
        sys.stdout.write(v if isinstance(v, str) else json.dumps(v))
    elif len(sys.argv) == 4 and sys.argv[1] == "gitcred":
        # git credential helper (sdplat.py gitcred ID get): answers git, not the terminal, for https://github.com only
        if sys.argv[3] != "get":
            sys.exit(0)            # store / erase: the token is managed in Settings → Credentials
        req = dict(l.split("=", 1) for l in sys.stdin.read().splitlines() if "=" in l)
        if req.get("protocol", "https") != "https" or req.get("host", "github.com") != "github.com":
            sys.exit(0)
        d = secret_get(sys.argv[2]) or {}
        if d.get("token"):
            sys.stdout.write("username=x-access-token\npassword=" + d["token"] + "\n")
    else:
        sys.exit("usage: sdplat.py get ID [FIELD]")
