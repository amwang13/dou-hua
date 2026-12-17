#!/usr/bin/env python3
"""Run work on the SSH/Slurm cluster set up in Dou Hua (e.g. UCLA Hoffman2) without asking each time.

Used by Claude Code inside the Dou Hua app. Every job gets its own
directory under  <scratch>/csv-jobs/<local id>/  holding job.sh, cmd.sh, inputs,
slurm-<id>.out and ./out/ (copied back by `fetch`).  A local record of every job
is kept in workspace/jobs.json so the app's Compute panel can show it.

  h2.py probe                                  check the connection, quota, queue
  h2.py run "<shell cmd>"                      a LIGHT command on the login node (ls, squeue, head…); anything that computes is refused
  h2.py submit [options] (--cmd "<shell>" | --script file.sh) [--upload f ...]
        --name NAME   --cpus 4  --mem 16G  --time 04:00:00  --gpus 0
        --qos pi_shared24|highp   --env <conda env on Hoffman2>   --constraint X
        --session <key>   (set automatically by the app)
  h2.py status [ID]        one job, or all recent jobs (state from squeue/sacct)
  h2.py wait ID [--timeout 540] [--every 30]   block until the job ends (≤ 9 min per call; call again)
  h2.py log ID [--lines 80]                    tail of slurm-<id>.out
  h2.py fetch ID [--dest DIR]                  copy the job's ./out/ back (default workspace/outputs/jobs/ID/)
  h2.py cancel ID
"""
import argparse
import json
import os
import re
import secrets
import shlex
import subprocess
import sys
import time

APP = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, APP)
WS = os.environ.get("CSV_HOME") or os.path.join(APP, "workspace")
JOBS = os.path.join(WS, "jobs.json")
try:
    import features
    _C = features.cluster_info() or {}
except Exception:
    _C = {}
HOST = os.environ.get("H2_HOST") or _C.get("alias") or ""
SCRATCH = os.environ.get("H2_SCRATCH") or _C.get("scratch") or ""
ACCOUNT = os.environ.get("H2_ACCOUNT") or _C.get("account") or ""
IS_H2 = bool(_C.get("hoffman2"))
ROOT = f"{SCRATCH}/csv-jobs" if SCRATCH else "csv-jobs"
CTL = os.path.expanduser("~/.ssh/csv-cm-%r@%h-%p")
SSH = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=20", "-o", "ServerAliveInterval=15",
       "-o", "ControlMaster=auto", "-o", f"ControlPath={CTL}", "-o", "ControlPersist=15m"]
# Windows' OpenSSH has no connection sharing: every call logs in with the SSH key on its own
CTL_OPT = [] if os.name == "nt" else ["-o", f"ControlPath={CTL}"]
if os.name == "nt":
    SSH = SSH[:7]
MAX_ACTIVE = int(os.environ.get("H2_MAX_ACTIVE") or _C.get("max_jobs") or 100)


def ssh(cmd, timeout=90, stdin=None):
    if not HOST:
        die("No SSH compute host is set up. In Dou Hua: Customize → Compute → Connect a cluster. (Or set H2_HOST / H2_SCRATCH.)")
    try:
        r = subprocess.run(SSH + [HOST, cmd], input=stdin, capture_output=True, text=True, timeout=timeout)
        return r.returncode, r.stdout, r.stderr
    except subprocess.TimeoutExpired:
        return 124, "", f"ssh timed out after {timeout}s (the Hoffman2 login node is sometimes slow; retry later)"


def load():
    try:
        return json.load(open(JOBS))
    except Exception:
        return []


def save(jobs):
    os.makedirs(WS, exist_ok=True)
    tmp = JOBS + ".tmp"
    json.dump(jobs, open(tmp, "w"), indent=1)
    os.replace(tmp, JOBS)


def find(jobs, key):
    for j in jobs:
        if key in (j["id"], str(j.get("slurm_id"))):
            return j
    sys.exit(f"no job {key}")


def die(msg, rc=1):
    print(msg, file=sys.stderr)
    sys.exit(rc)


def cmd_probe(a):
    rc, out, err = ssh("hostname; echo; squeue --me -h -o '%i %j %T %M %R' | head -20; echo; "
                       "/u/local/bin/myquota 2>/dev/null | tail -n 4 || true", timeout=90)
    print(out or err)
    sys.exit(rc)


def cmd_run(a):
    import loginguard
    why = loginguard.check(a.command)
    if why:
        die(f"refused: {why}. {loginguard.MSG}")
    rc, out, err = ssh(f"bash -lc {shlex.quote(a.command)}", timeout=a.timeout)
    sys.stdout.write(out[-60000:])
    sys.stderr.write(err[-4000:])
    sys.exit(rc)


def cmd_submit(a):
    jobs = load()
    active = [j for j in jobs if j.get("state") in ("PENDING", "RUNNING", "CONFIGURING", "submitted")]
    if len(active) >= MAX_ACTIVE:
        die(f"concurrent job limit reached ({MAX_ACTIVE} active); wait for some to finish")
    if not (a.cmd or a.script):
        die("give --cmd or --script")
    body = a.cmd if a.cmd else open(a.script).read()
    jid = time.strftime("%m%d-%H%M%S-") + secrets.token_hex(2)
    wd = f"{ROOT}/{jid}"
    name = re.sub(r"[^\w.-]", "_", a.name or "csv")[:40]
    part = []
    qos = a.qos or ("pi_shared24" if IS_H2 else "")
    partition = a.partition or ((ACCOUNT if qos == "highp" else "pi_shared") if IS_H2 else "")
    if partition:
        part.append(f"#SBATCH --partition={partition}")
    if qos:
        part.append(f"#SBATCH --qos={qos}")
    if a.account:
        part.append(f"#SBATCH --account={a.account}")
    hdr = ["#!/bin/bash", f"#SBATCH --job-name={name}", *part,
           f"#SBATCH --cpus-per-task={a.cpus}", f"#SBATCH --mem={a.mem}", f"#SBATCH --time={a.time}",
           f"#SBATCH --chdir={wd}", f"#SBATCH --output={wd}/slurm-%j.out"]
    if a.gpus:
        hdr.append(f"#SBATCH --gres=gpu:{a.gpus}")
    if a.constraint:
        hdr.append(f"#SBATCH --constraint={a.constraint}")
    if a.exclude:
        hdr.append(f"#SBATCH --exclude={a.exclude}")
    act = ""
    if a.env:
        act = (f'set +eu; source "$HOME/miniconda3/etc/profile.d/conda.sh" 2>/dev/null || true\n'
               f'conda activate {shlex.quote(a.env)} || {{ echo "conda env {a.env} not found"; exit 3; }}\n')
    job = "\n".join(hdr) + f"""
export OMP_NUM_THREADS=${{SLURM_CPUS_PER_TASK:-1}} MKL_NUM_THREADS=${{SLURM_CPUS_PER_TASK:-1}} OPENBLAS_NUM_THREADS=${{SLURM_CPUS_PER_TASK:-1}}
mkdir -p out
echo "[csv] start $(date -Is) on $(hostname)"
{act}rc=0; bash -eo pipefail ./cmd.sh || rc=$?
echo "[csv] end $(date -Is) rc=$rc"
echo $rc > .exit_code
exit $rc
"""
    rc, out, err = ssh(f"mkdir -p {wd}/out && cat > {wd}/cmd.sh && chmod +x {wd}/cmd.sh", stdin=body, timeout=90)
    if rc:
        die(f"could not create the job directory: {err or out}")
    rc, out, err = ssh(f"cat > {wd}/job.sh", stdin=job, timeout=90)
    for f in a.upload or []:
        if not os.path.exists(f):
            die(f"upload: {f} not found")
        r = subprocess.run(["scp", "-q", "-r", "-o", "BatchMode=yes", *CTL_OPT, f, f"{HOST}:{wd}/"],
                           capture_output=True, text=True, timeout=1800)
        if r.returncode:
            die(f"upload of {f} failed: {r.stderr}")
    rc, out, err = ssh(f"cd {wd} && sbatch --parsable job.sh", timeout=120)
    if rc or not out.strip():
        die(f"sbatch failed: {(err or out).strip()}")
    sid = out.strip().split(";")[0]
    rec = {"id": jid, "slurm_id": sid, "name": name, "workdir": wd, "state": "PENDING", "submitted": time.time(),
           "cpus": a.cpus, "mem": a.mem, "time": a.time, "gpus": a.gpus, "qos": qos, "host": HOST, "env": a.env,
           "session": a.session or os.environ.get("CSV_SESSION", ""), "cmd": body[:4000]}
    jobs = load()
    jobs.append(rec)
    save(jobs)
    print(json.dumps({"id": jid, "slurm_id": sid, "workdir": wd, "state": "PENDING"}))


def refresh(jobs, only=None):
    live = [j for j in jobs if (only is None or j is only) and j.get("state") not in ("COMPLETED", "FAILED", "CANCELLED", "TIMEOUT", "OUT_OF_MEMORY", "NODE_FAIL")]
    if not live:
        return
    ids = ",".join(str(j["slurm_id"]) for j in live)
    rc, out, err = ssh(f"sacct -n -X -P -j {ids} -o JobID,State,Elapsed,NodeList,ExitCode 2>/dev/null; "
                       f"squeue -h -j {ids} -o '%i|%T|%M|%R' 2>/dev/null", timeout=90)
    if rc == 124:
        return
    seen = {}
    for line in out.splitlines():
        p = line.split("|")
        if len(p) >= 4:
            seen[p[0]] = p
    for j in live:
        p = seen.get(str(j["slurm_id"]))
        if p:
            j["state"] = p[1].split()[0]
            j["elapsed"] = p[2]
            j["node"] = p[3]
            if len(p) > 4:
                j["exit"] = p[4]
            j["checked"] = time.time()


def cmd_status(a):
    jobs = load()
    if a.id:
        j = find(jobs, a.id)
        refresh(jobs, j)
        save(jobs)
        print(json.dumps(j, indent=1))
        return
    refresh(jobs)
    save(jobs)
    for j in jobs[-30:]:
        print(f"{j['id']}  slurm {j['slurm_id']:>9}  {j['state']:<10} {j.get('elapsed', ''):>10}  {j['name']}")


def cmd_wait(a):
    t0 = time.time()
    while True:
        jobs = load()
        j = find(jobs, a.id)
        refresh(jobs, j)
        save(jobs)
        if j["state"] not in ("PENDING", "RUNNING", "CONFIGURING", "COMPLETING", "submitted"):
            print(json.dumps({"id": j["id"], "state": j["state"], "elapsed": j.get("elapsed"), "exit": j.get("exit")}))
            return
        if time.time() - t0 > a.timeout:
            print(json.dumps({"id": j["id"], "state": j["state"], "elapsed": j.get("elapsed"),
                              "note": "still running; call `h2.py wait` again"}))
            return
        time.sleep(a.every)


def cmd_log(a):
    j = find(load(), a.id)
    rc, out, err = ssh(f"tail -n {int(a.lines)} {j['workdir']}/slurm-{j['slurm_id']}.out 2>&1 || true", timeout=90)
    print(out or err)


def cmd_fetch(a):
    jobs = load()
    j = find(jobs, a.id)
    dest = a.dest or os.path.join(WS, "outputs", "jobs", j["id"])
    os.makedirs(dest, exist_ok=True)
    r = subprocess.run(["scp", "-q", "-r", "-o", "BatchMode=yes", *CTL_OPT,
                        f"{HOST}:{j['workdir']}/out/.", dest], capture_output=True, text=True, timeout=3600)
    subprocess.run(["scp", "-q", "-o", "BatchMode=yes", *CTL_OPT,
                    f"{HOST}:{j['workdir']}/slurm-{j['slurm_id']}.out", dest], capture_output=True, timeout=600)
    if r.returncode:
        die(f"fetch failed: {r.stderr}")
    j["fetched"] = os.path.relpath(dest, WS)
    save(jobs)
    files = []
    for d, _, fs in os.walk(dest):
        files += [os.path.relpath(os.path.join(d, f), WS) for f in fs]
    print("\n".join(sorted(files)) or "(no files in ./out)")


def cmd_cancel(a):
    jobs = load()
    j = find(jobs, a.id)
    rc, out, err = ssh(f"scancel {j['slurm_id']}; sleep 2; squeue -h -j {j['slurm_id']} -o %T", timeout=90)
    j["state"] = "CANCELLED" if not out.strip() else out.strip()
    save(jobs)
    print(j["state"])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="c", required=True)
    sp.add_parser("probe")
    p = sp.add_parser("run"); p.add_argument("command"); p.add_argument("--timeout", type=int, default=60)
    p = sp.add_parser("submit")
    p.add_argument("--name"); p.add_argument("--cmd"); p.add_argument("--script")
    p.add_argument("--cpus", type=int, default=4); p.add_argument("--mem", default="16G")
    p.add_argument("--time", default="04:00:00"); p.add_argument("--gpus", type=int, default=0)
    p.add_argument("--qos", help="Slurm QOS (Hoffman2 default: pi_shared24; highp for >24 h)")
    p.add_argument("--partition"); p.add_argument("--account")
    p.add_argument("--env"); p.add_argument("--constraint"); p.add_argument("--exclude")
    p.add_argument("--upload", nargs="*"); p.add_argument("--session")
    p = sp.add_parser("status"); p.add_argument("id", nargs="?")
    p = sp.add_parser("wait"); p.add_argument("id"); p.add_argument("--timeout", type=int, default=540); p.add_argument("--every", type=int, default=30)
    p = sp.add_parser("log"); p.add_argument("id"); p.add_argument("--lines", type=int, default=80)
    p = sp.add_parser("fetch"); p.add_argument("id"); p.add_argument("--dest")
    p = sp.add_parser("cancel"); p.add_argument("id")
    a = ap.parse_args()
    globals()["cmd_" + a.c](a)


if __name__ == "__main__":
    main()
