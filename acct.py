"""Account, organizations, earlier saved work and project settings for Dou Hua.

Nothing here writes to ~/.claude-science: names Claude Science shows are read from its small JSON files,
everything this app changes (project names, instructions, new projects) is kept in the app's own folder.
"""
import json
import os
import re
import secrets
import time

import cs

APP = os.path.dirname(os.path.abspath(__file__))
WS = os.environ.get("CSV_HOME") or os.path.join(APP, "workspace")
ORGS_FILE = os.path.join(WS, ".orgs_known.json")
PROJ_FILE = os.path.join(WS, ".projects.json")
SPEC_FILE = os.path.join(WS, ".specialists.json")
SPEC_EN_FILE = os.path.join(os.path.dirname(SPEC_FILE), ".specialists-enabled.json")


def _load(p, default):
    try:
        with open(p) as f:
            return json.load(f)
    except Exception:
        return default


def _save(p, d):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = p + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(tmp, p)


# ---------------------------------------------------------------- organizations
def _oauth_account():
    """The non-secret part of Claude Code's sign-in record (~/.claude.json)."""
    try:
        d = json.load(open(os.path.expanduser("~/.claude.json")))
        oa = d.get("oauthAccount") or {}
        return {k: oa.get(k) for k in ("emailAddress", "displayName", "organizationUuid", "organizationName",
                                       "organizationType", "seatTier")}
    except Exception:
        return {}


def plan_label(org):
    """Claude Science's rule for the plan line under an organization (tct in its client)."""
    caps = org.get("capabilities") or []
    rt = org.get("raven_type")
    if rt == "enterprise":
        return "Enterprise"
    if rt == "team" or "raven" in caps:
        return "Team"
    if "claude_pro" in caps:
        return "Pro"
    if "claude_max" in caps:
        return "Max"
    return "Free"


def _is_team(org):
    return org.get("raven_type") is not None or "raven" in (org.get("capabilities") or [])


def _from_subscription(sub, otype):
    """Turn Claude Code's subscriptionType / organizationType into the same shape as a claude.ai org."""
    s = (sub or "").lower()
    t = (otype or "").lower()
    if s == "enterprise" or "enterprise" in t:
        return {"raven_type": "enterprise", "capabilities": ["raven"]}
    if s == "team" or "team" in t:
        return {"raven_type": "team", "capabilities": ["raven"]}
    if s == "max" or "max" in t:
        return {"raven_type": None, "capabilities": ["claude_max"]}
    if s == "pro" or "pro" in t:
        return {"raven_type": None, "capabilities": ["claude_pro"]}
    return {"raven_type": None, "capabilities": []}


def known_orgs(acct):
    """The organizations of the signed-in account, as the account menu lists them.

    The organization Claude Code is signed in to comes live from `claude auth status`; others are remembered
    from earlier sign-ins (and from Claude Science's own record of its signed-in organization), since listing
    an account's organizations needs a claude.ai session this app does not use."""
    store = _load(ORGS_FILE, {"orgs": {}})
    orgs = store.setdefault("orgs", {})
    changed = False
    cur = acct.get("orgId") if acct.get("loggedIn") else None
    if cur:
        oa = _oauth_account()
        shape = _from_subscription(acct.get("subscriptionType"), oa.get("organizationType"))
        entry = {"uuid": cur, "name": acct.get("orgName") or oa.get("organizationName") or cur, **shape,
                 "email": acct.get("email"), "seen_at": int(time.time() * 1000)}
        old = orgs.get(cur) or {}
        if {k: old.get(k) for k in ("name", "raven_type", "capabilities", "email")} != \
                {k: entry.get(k) for k in ("name", "raven_type", "capabilities", "email")}:
            orgs[cur] = {**old, **entry}
            changed = True
    try:
        ao = json.load(open(os.path.join(cs.ROOT, "active-org.json")))
        u, n = ao.get("org_uuid"), ao.get("org_name")
        if u and n and u not in orgs:
            orgs[u] = {"uuid": u, "name": n, "raven_type": None, "capabilities": [], "seen_at": int(time.time() * 1000),
                       "plan_unknown": True}
            changed = True
    except Exception:
        pass
    # every organization Claude Science was signed in to has a folder under orgs/ named by its id: list those too
    # (an organization with no name on record is a personal one; its plan stays unknown until seen)
    try:
        for u in os.listdir(os.path.join(cs.ROOT, "orgs")):
            if len(u) == 36 and u.count("-") == 4 and u not in orgs:
                orgs[u] = {"uuid": u, "name": None, "raven_type": None, "capabilities": [], "seen_at": int(time.time() * 1000),
                           "plan_unknown": True, "from_cs_folder": True}
                changed = True
    except Exception:
        pass
    if changed:
        _save(ORGS_FILE, store)
    email = acct.get("email")
    # only the account that is signed in now (or the one whose orgs were remembered)
    lst = [o for o in orgs.values() if not email or not o.get("email") or o.get("email") == email]
    lst.sort(key=lambda o: (not _is_team(o), (o.get("name") or "").lower()))
    personal = [o for o in lst if not _is_team(o)]
    out = []
    for o in lst:
        name = o.get("name") or ("Personal" if not _is_team(o) else o["uuid"])
        label = "Personal" if (not _is_team(o) and len(personal) <= 1) else name
        out.append({"uuid": o["uuid"], "name": name, "label": label, "team": _is_team(o),
                    "plan": None if o.get("plan_unknown") else plan_label(o), "current": o["uuid"] == cur})
    return out


def remember_orgs(lst, email=None):
    """Record organizations seen elsewhere (uuid, name, raven_type, capabilities)."""
    store = _load(ORGS_FILE, {"orgs": {}})
    orgs = store.setdefault("orgs", {})
    for o in lst:
        if not o.get("uuid"):
            continue
        orgs[o["uuid"]] = {**orgs.get(o["uuid"], {}), "uuid": o["uuid"], "name": o.get("name") or o["uuid"],
                           "raven_type": o.get("raven_type"), "capabilities": o.get("capabilities") or [],
                           "email": email or orgs.get(o["uuid"], {}).get("email"), "seen_at": int(time.time() * 1000)}
        orgs[o["uuid"]].pop("plan_unknown", None)
    _save(ORGS_FILE, store)


def cs_active_org():
    try:
        return json.load(open(os.path.join(cs.ROOT, "active-org.json"))).get("org_uuid")
    except Exception:
        return None


def earlier_work(current):
    """Folders of Claude Science work saved on this Mac under other sign-ins (Settings → General → Review)."""
    out = []
    for oid in cs.list_orgs_ids():
        if oid == current:
            continue
        try:
            c = cs.conn(oid)
            # counted the way Claude Science's Review dialog counts: the example project is left out
            projs = c.execute("select count(*) from projects where archived_at is null and id!='proj_example'").fetchone()[0]
            latest = c.execute("select name from projects where archived_at is null and id!='proj_example' "
                               "and coalesce(name,'')!='' order by updated_at desc limit 1").fetchone()
            sess = c.execute("select count(*) from frames where parent_frame_id is null and coalesce(project_id,'')!='proj_example' "
                             "and coalesce(conversation_type,'')!='uploads'").fetchone()[0]
            arts = c.execute("select count(*) from artifacts where coalesce(project_id,'')!='proj_example'").fetchone()[0]
            sd = os.path.join(cs.ORGS_DIR, oid, "skills")      # skills you wrote carry an .authorship file
            try:
                skills = sum(1 for n in os.listdir(sd) if os.path.isfile(os.path.join(sd, n, ".authorship")))
            except OSError:
                skills = 0
            last = c.execute("select max(updated_at) from frames").fetchone()[0] or 0
        except Exception as e:
            out.append({"id": oid, "error": str(e)[:200]})
            continue
        out.append({"id": oid, "projects": projs, "latest_project": latest[0] if latest else None,
                    "sessions": sess, "artifacts": arts, "skills": skills, "last_active": last})
    out.sort(key=lambda o: -(o.get("last_active") or 0))
    return out


# ---------------------------------------------------------------- projects (this app's edits and new projects)
def _pstore():
    d = _load(PROJ_FILE, {})
    d.setdefault("local", [])
    d.setdefault("overlay", {})
    return d


def project_overlay():
    return _pstore()["overlay"]


def local_projects(include_deleted=False):
    return [p for p in _pstore()["local"] if include_deleted or not (p.get("deleted") or p.get("deleted_at"))]


_FLAGS = (("pinned", "pinned_at"), ("archived", "archived_at"), ("deleted", "deleted_at"))


def set_project_flags(body):
    """Pin, archive or delete a project in this app. A Claude Science project is only marked here (its records
    aren't touched); a project made in this app is changed in place. Undo by sending the flag as false."""
    pid = str(body.get("id") or "")
    if not re.match(r"^[\w-]{1,64}$", pid):
        raise ValueError("Bad project id.")
    d = _pstore()
    now = int(time.time() * 1000)
    if pid.startswith("lp_"):
        tgt = next((p for p in d["local"] if p["id"] == pid), None)
        if tgt is None:
            raise ValueError("No such project.")
    else:
        tgt = d["overlay"].setdefault(pid, {})
    for k, f in _FLAGS:
        if k in body:
            if body[k]:
                tgt[f] = now
            else:
                tgt.pop(f, None)
    tgt.pop("deleted", None)
    _save(PROJ_FILE, d)
    return {"ok": True}


def deleted_project_ids():
    d = _pstore()
    return ({pid for pid, o in d["overlay"].items() if o.get("deleted_at")} |
            {p["id"] for p in d["local"] if p.get("deleted") or p.get("deleted_at")})


def apply_project_overlay(projects):
    ov = project_overlay()
    out = []
    for p in projects:
        o = ov.get(p.get("id")) or {}
        q = dict(p)
        for k in ("name", "description", "instructions", "pinned_at", "archived_at", "deleted_at"):
            if k in o:
                q[k] = o[k]
        out.append(q)
    return out


def save_project(org, body):
    """Create a project in this app, or change a project's name, description or instructions."""
    name = str(body.get("name") or "").strip()[:255]
    desc = str(body.get("description") or "")[:4000]
    instr = str(body.get("instructions") or "")[:20000]
    pid = str(body.get("id") or "")
    d = _pstore()
    now = int(time.time() * 1000)
    if not pid:
        if not name:
            raise ValueError("A project needs a name.")
        pid = "lp_" + secrets.token_hex(6)
        d["local"].append({"id": pid, "name": name, "description": desc, "instructions": instr,
                           "created_at": now, "updated_at": now, "local": True})
    elif pid.startswith("lp_"):
        for p in d["local"]:
            if p["id"] == pid:
                p.update(name=name or p["name"], description=desc, instructions=instr, updated_at=now)
                break
        else:
            raise ValueError("No such project.")
    else:
        if not re.match(r"^[\w-]{1,64}$", pid):
            raise ValueError("Bad project id.")
        d["overlay"].setdefault(pid, {}).update(name=name, description=desc, instructions=instr, updated_at=now)
    _save(PROJ_FILE, d)
    return {"id": pid}


def project_info(org, pid):
    """Name, description and instructions for one project, with this app's edits applied."""
    if not pid:
        return None
    if pid.startswith("lp_"):
        return next((p for p in local_projects() if p["id"] == pid), None)
    try:
        r = cs.conn(org).execute("select id, name, description, context from projects where id=?", (pid,)).fetchone()
    except Exception:
        r = None
    base = {"id": pid, "name": r["name"] if r else "", "description": (r["description"] if r else "") or "",
            "instructions": (r["context"] if r else "") or ""}
    o = project_overlay().get(pid) or {}
    for k in ("name", "description", "instructions"):
        if k in o:
            base[k] = o[k]
    return base


def cs_defaults(org):
    """Settings Claude Science already has (read only), used where this app has none of its own."""
    d = {"flag_switch": True, "notif_inapp": True, "notif_sound": True, "notif_desktop": True,
         "pinned_across": True, "use_intent": "commercial"}
    try:
        cp = json.load(open(os.path.join(cs.ROOT, "carried-preferences.json"))).get("values", {})
        if cp.get("operon-subagent-model"):
            d["subagent_model"] = cp["operon-subagent-model"]
        ns = json.loads(cp.get("operon-notification-settings") or "{}")
        d.update(notif_sound=bool(ns.get("soundEnabled", True)), notif_desktop=bool(ns.get("desktopEnabled", True)),
                 notif_inapp=bool(ns.get("toastEnabled", True)))
    except Exception:
        pass
    if org:
        try:
            pr = json.load(open(os.path.join(cs.ORGS_DIR, org, "preferences.json")))
            if pr.get("reviewerModel"):
                d["reviewer_model"] = pr["reviewerModel"]
        except Exception:
            pass
        try:
            c = cs.conn(org)
            r = c.execute("select intent from use_intent_declarations order by created_at desc limit 1").fetchone()
            if r and r[0]:
                d["use_intent"] = "noncommercial" if "non" in r[0] else "commercial"
            r = c.execute("select decision, email from contact_email_decisions order by created_at desc limit 1").fetchone()
            if r and r[0]:
                d["contact_decision"] = r[0]
            if r and r[0] == "allowed" and r[1]:
                d["contact_email"] = r[1]
        except Exception:
            pass
    return d


# ---------------------------------------------------------------- specialists made in this app
def local_specialists():
    d = _load(SPEC_FILE, [])
    return [x for x in d if isinstance(x, dict) and x.get("name")] if isinstance(d, list) else []


def spec_enabled_overrides():
    """Specialists from Claude Science switched on or off here; Claude Science's own records stay untouched."""
    d = _load(SPEC_EN_FILE, {})
    return d if isinstance(d, dict) else {}


def set_specialist_enabled(name, on):
    name = str(name or "")
    if not name:
        raise ValueError("No such specialist.")
    if name.startswith("ls_"):
        d = local_specialists()
        cur = next((x for x in d if x["name"] == name), None)
        if cur is None:
            raise ValueError("No such specialist.")
        cur["enabled"] = bool(on); _save(SPEC_FILE, d)
    else:
        d = spec_enabled_overrides(); d[name] = bool(on); _save(SPEC_EN_FILE, d)
    return {"ok": True}


def save_specialist(body):
    """Create or change a specialist: a name, a one-line description and the instructions Claude follows."""
    name = str(body.get("name") or "")
    disp = re.sub(r"\s+", " ", str(body.get("display_name") or "")).strip()[:80]
    desc = re.sub(r"\s+", " ", str(body.get("description") or "")).strip()[:300]
    instr = str(body.get("instructions") or "").strip()[:20000]
    if not disp:
        raise ValueError("Give the specialist a name.")
    if not instr:
        raise ValueError("Write the instructions the specialist should follow.")
    d = local_specialists()
    now = int(time.time() * 1000)
    if name:
        cur = next((x for x in d if x["name"] == name), None)
        if cur is None:
            raise ValueError("No such specialist.")
        cur.update(display_name=disp, description=desc, instructions=instr, updated_at=now)
    else:
        name = "ls_" + secrets.token_hex(5)
        d.append({"name": name, "display_name": disp, "description": desc, "instructions": instr, "enabled": True,
                  "created_at": now, "updated_at": now})
    _save(SPEC_FILE, d)
    return {"name": name}


def delete_specialist(name):
    d = local_specialists()
    n = [x for x in d if x["name"] != name]
    if len(n) == len(d):
        raise ValueError("No such specialist.")
    _save(SPEC_FILE, n)
    return {"ok": True}


def specialist_instructions(org, name):
    """(display name, instructions) for a specialist from this app or from Claude Science, or None."""
    if str(name).startswith("ls_"):
        x = next((x for x in local_specialists() if x["name"] == name), None)
        return (x["display_name"], x["instructions"]) if x else None
    try:
        r = cs.conn(org).execute("select display_name, system_prompt from user_agents where name=?", (name,)).fetchone()
        return (r[0], r[1]) if r else None
    except Exception:
        return None
