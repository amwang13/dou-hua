/* Dou Hua — v11: Customize pages laid out like Claude Science's (section heading 15px/580,
   muted 13px/17px descriptions, 36×20 switches, 32px controls, chips, the amber caution box). What each page
   says and does is this app's own: Claude Code runs the analyses, ~/.claude-science stays read-only. */
(function(){
"use strict";
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
const ic = n => (typeof icon === "function" ? icon(n) : "");
const fs = b => b == null ? "—" : b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(0) + " KB" : b < 1073741824 ? (b / 1048576).toFixed(1) + " MB" : (b / 1073741824).toFixed(1) + " GB";
const num = n => n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);
const sw = (on, attrs = "", dis = false) => `<button type="button" role="switch" aria-checked="${on}" class="k11sw ${on ? "on" : ""}" ${dis ? "disabled" : ""} ${attrs}><i></i></button>`;
const row = (t, d, right = "", head = true) => `<div class="k11row"><div class="tx"><div class="${head ? "h" : "t"}">${t}</div>${d ? `<div class="d">${d}</div>` : ""}</div>${right}</div>`;
const sec = (inner, cls = "") => `<section class="k11sec ${cls}">${inner}</section>`;
const warn = t => `<div class="k11warn" role="note"><svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M236.8 188.09 149.35 36.22a24.76 24.76 0 0 0-42.7 0L19.2 188.09a23.51 23.51 0 0 0 0 23.72A24.35 24.35 0 0 0 40.55 224h174.9a24.35 24.35 0 0 0 21.33-12.19 23.51 23.51 0 0 0 .02-23.72Zm-13.87 15.71a8.5 8.5 0 0 1-7.48 4.2H40.55a8.5 8.5 0 0 1-7.48-4.2 7.59 7.59 0 0 1 0-7.72l87.45-151.87a8.75 8.75 0 0 1 15 0l87.45 151.87a7.59 7.59 0 0 1-.04 7.72ZM120 144v-40a8 8 0 0 1 16 0v40a8 8 0 0 1-16 0Zm20 36a12 12 0 1 1-12-12 12 12 0 0 1 12 12Z"/></svg><div>${t}</div></div>`;
const chip = (t, cls = "") => `<span class="k11chip ${cls}">${t}</span>`;
const btn = (t, attrs = "") => `<button type="button" class="k11btn" ${attrs}>${t}</button>`;
const selbox = (label, attrs = "") => `<button type="button" class="k11sel" ${attrs}><span>${label}</span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="m213.66 101.66-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z"/></svg></button>`;
const wrap = (body, html) => { body.innerHTML = `<div class="k11">${html}</div>`; return body.firstElementChild; };
const home = p => String(p || "").replace(/^(\/Users\/[^/]+|[A-Za-z]:[\\/]Users[\\/][^\\/]+)/, "~");

/* ---------------------------------------------------------------- Permissions */
CZ_RENDER.permissions = async body => {
  const cl = await api("/api/cluster").catch(() => null);
  const ws = (typeof WS_PATH !== "undefined" && WS_PATH) || "";
  const files = [[ws, "read + write", "App"], ["~/.claude-science", "read only", "Protected"]];
  if (cl && cl.alias && cl.scratch) files.push([`${cl.alias}:${cl.scratch}/csv-jobs`, "read + write", "Cluster"]);
  const root = wrap(body,
    sec(row("Auto mode", "Claude Code runs commands on this Mac and submits jobs to your SSH cluster without asking you first. Turn it off and Claude only reads and answers. The same switch is in the Auto menu under the message box.", sw(!!RS.auto, 'id="k11auto"')) +
      warn("Auto mode is a convenience, not a security boundary. Claude Code may run a command a person would have questioned. By turning it on, you accept responsibility for what runs without an explicit prompt.") +
      row("Computation on cluster login nodes", "Never allowed. Work on the cluster goes to compute nodes as Slurm jobs; a guard stops any command that would compute on a login node, even in auto mode.", chip("Always on")) +
      row("Claude Science records", "Always read-only. Claude can read your sessions, files and memories in ~/.claude-science, but can never change or delete them. Pins, renames and deletions you make here are kept in this app only.", chip("Protected", "ok"))) +
    sec(`<div class="k11bar">${selbox(`All (${files.length})`, "disabled")}</div>` +
      row("Files", "Folders Claude Code works in from this app", "", true) +
      files.map(([p, a, s]) => `<div class="k11li"><span class="p" title="${e(p)}">${e(home(p))}</span>${chip(a)}<span class="sp"></span>${chip(s)}</div>`).join("")));
  root.querySelector("#k11auto").onclick = ev => { RS.auto = !RS.auto; saveRS(); const b = ev.currentTarget; b.classList.toggle("on", RS.auto); b.setAttribute("aria-checked", RS.auto); if (typeof syncComposer === "function") syncComposer(); };
};

/* ---------------------------------------------------------------- Storage */
CZ_RENDER.storage = async body => {
  const ws = (typeof WS_PATH !== "undefined" && WS_PATH) || "";
  const root = wrap(body,
    sec(row("Data location", "Where this app keeps its conversations, outputs and memories on this Mac", "") +
      `<div class="k11path"><span class="mono">${e(home(ws))}</span></div><div class="k11path"><span class="mono">~/.claude-science</span>${chip("read only")}<span class="d">Claude Science's records, read in place</span></div>`) +
    sec(row("Disk usage", "", "") + `<div id="k11du" class="d">Scanning…</div>`) +
    sec(row("Cloud storage", "Browse and manage bucket connections", btn("Go to Credentials", 'id="k11gocred"')) +
      `<div class="d" style="margin-top:12px">No cloud storage configured. Claude Code uses the cloud command-line tools (aws, gcloud, gsutil) signed in on this Mac.</div>`));
  root.querySelector("#k11gocred").onclick = () => openCustomize("credentials");
  const poll = async () => {
    const r = await api("/api/disk").catch(() => null); const el = root.querySelector("#k11du"); if (!el || !document.contains(el)) return;
    if (!r || r.scanning){ setTimeout(poll, 1500); return; }
    const used = r.disk && r.free != null ? r.disk - r.free : null;
    el.className = "";
    el.innerHTML = (r.items || []).map(x => `<div class="k11li"><span class="p">${e(x.label)}</span><span class="d mono" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e(home(x.path))}</span><span class="t num">${fs(x.bytes)}</span></div>`).join("") +
      (used != null ? `<div class="k11meter"><div style="width:${Math.min(100, used / r.disk * 100).toFixed(1)}%"></div></div><div class="d">${fs(r.free)} free of ${fs(r.disk)} on this Mac</div>` : "");
  };
  poll();
};

/* ---------------------------------------------------------------- Credentials */
CZ_RENDER.credentials = async body => {
  const [cl, md, eps] = await Promise.all([api("/api/cluster").catch(() => null), api("/api/modal").catch(() => null), api("/api/endpoints").catch(() => [])]);
  const svc = [
    ["SSH cluster", cl && cl.alias ? `${e(cl.alias)} · key sign-in` : "No cluster connected", cl && cl.alias, "compute"],
    ["Modal", md && (md.connected || md.ok) ? "Signed in with the modal command-line tool" : "Not signed in", !!(md && (md.connected || md.ok)), "compute"],
    ["NVIDIA API", (eps || []).length ? `${eps.length} endpoint${eps.length === 1 ? "" : "s"}` : "No endpoints", (eps || []).length > 0, "compute"],
    ["GitHub", "git and gh use the sign-in already set up on this Mac", null, ""],
    ["Claude", "Claude Code's own sign-in (Customize → General)", true, "general"]];
  const root = wrap(body,
    `<div class="k11bar">${selbox(`All (${svc.length})`, "disabled")}</div>` +
    sec(row("Services", "Sign-ins Claude Code can use on your behalf. Keys stay with the tools that own them: this app keeps only the NVIDIA endpoint keys you add, on this Mac.", "") +
      svc.map(([n, d, on, go]) => `<div class="k11li"><span class="k11ico">${ic(n === "GitHub" ? "code" : n === "Claude" ? "user" : "cpu")}</span><div class="tx"><div class="t">${e(n)}</div><div class="d">${d}</div></div>${on == null ? "" : on ? chip("Connected", "ok") : btn("Connect", `data-go="${go}"`)}</div>`).join("")));
  root.querySelectorAll("[data-go]").forEach(b => b.onclick = () => openCustomize(b.dataset.go));
};

/* ---------------------------------------------------------------- Network */
CZ_RENDER.network = async body => {
  const ui = Object.assign({}, typeof UISET === "object" ? UISET : {}, await api("/api/ui").catch(() => ({})));
  const root = wrap(body,
    sec(row("Connection", "", "") + `<div class="d" style="margin:6px 0 10px">${ui.proxy ? "Through a proxy" : "Connected directly"}</div>` +
      `<div class="t" style="margin-bottom:6px">Proxy address</div><div class="k11inrow"><input class="k11in" id="k11px" placeholder="http://proxy.example.com:8080" value="${e(ui.proxy || "")}">${btn("Clear", 'id="k11pxc" class="k11btn ghost"')}${btn("Save", 'id="k11pxs"')}</div>` +
      `<div class="d" style="margin-top:6px">Leave blank to connect directly. If set, Claude's runs from this app go through this proxy.</div>` +
      `<div class="k11row" style="margin-top:14px"><div class="tx"><div class="t">Package mirror</div><div class="d" id="k11pmd">${ui.pip_index ? e(ui.pip_index) : "Not configured — packages come from the public hosts (pypi.org)"}</div></div>${btn("Configure", 'id="k11pm"')}</div><div id="k11pmf"></div>`) +
    sec(row("Domains", "Claude Code in this app isn't limited to a list of domains: web search and page fetches follow Claude Code's own permission settings. Compute nodes on your cluster usually reach the internet over HTTPS.", "")));
  const save = p => apost("/api/ui", p).then(() => { if (typeof UISET === "object") Object.assign(UISET, p); CZ_RENDER.network(body); });
  root.querySelector("#k11pxs").onclick = () => save({proxy: root.querySelector("#k11px").value.trim()});
  root.querySelector("#k11pxc").onclick = () => save({proxy: ""});
  root.querySelector("#k11pm").onclick = () => { const f = root.querySelector("#k11pmf"); if (f.innerHTML){ f.innerHTML = ""; return; }
    f.innerHTML = `<div class="k11inrow" style="margin-top:6px"><input class="k11in" id="k11pmi" placeholder="https://pypi.example.org/simple" value="${e(ui.pip_index || "")}">${btn("Save", 'id="k11pms"')}</div>`;
    f.querySelector("#k11pms").onclick = () => save({pip_index: f.querySelector("#k11pmi").value.trim()}); };
};

/* ---------------------------------------------------------------- Usage */
const CAT_COL = {prose: "rgb(42,120,214)", tools: "rgb(40,170,120)", memory: "rgb(226,110,160)", review: "rgb(232,96,52)", other: "rgb(160,196,240)"};
let usageDays = 7;
CZ_RENDER.usage = async body => {
  const [acct, u] = await Promise.all([api("/api/account").catch(() => ({})), api("/api/tokens", {days: usageDays}).catch(() => null)]);
  const tot = (u && u.total) || 0;
  let a0 = 0; const R = 54, C = 2 * Math.PI * R;
  const arcs = (u ? u.cats : []).filter(c => c.tokens > 0).map(c => { const f = c.tokens / tot, len = f * C; const s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${CAT_COL[c.key]}" stroke-width="12" stroke-dasharray="${Math.max(0, len - 1.5)} ${C}" stroke-dashoffset="${-a0}" transform="rotate(-90 70 70)"/>`; a0 += len; return s; }).join("");
  const pct = v => tot ? (v / tot * 100 >= 9.95 ? Math.round(v / tot * 100) : (v / tot * 100).toFixed(1)) + "%" : "0%";
  wrap(body,
    sec(`<div class="k11row c"><div class="tx"><div class="h">Plan ${acct.subscriptionType ? chip(e(acct.subscriptionType[0].toUpperCase() + acct.subscriptionType.slice(1))) : ""}</div><div class="d">Limits and usage credits for your Claude plan are on claude.ai.</div></div><a class="k11lnk u" href="https://claude.ai/settings/usage" target="_blank" rel="noreferrer">Manage on claude.ai</a></div>`) +
    sec(`<div class="k11row c"><div class="tx"><div class="h">Where tokens go ${chip("Local estimate")}</div></div><div class="k11seg" id="k11days">${[[1, "24h"], [7, "7 days"], [30, "30 days"]].map(([d, l]) => `<button type="button" data-d="${d}" class="${d === usageDays ? "on" : ""}">${l}</button>`).join("")}</div></div>` +
      (u ? `<div class="k11donut"><svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--k11-track)" stroke-width="12"/>${arcs}</svg><div class="c"><b>${u.sessions}</b><span>sessions</span></div>
        <div class="lg">${u.cats.map(c => `<div class="k11lg"><i style="background:${CAT_COL[c.key]}"></i><span>${e(c.label)}</span><span class="sp"></span><span class="num">${pct(c.tokens)}</span></div>`).join("")}<div class="d" style="margin-top:6px">${num(tot)} tokens from this app's Claude Code transcripts</div></div></div>` : `<div class="d">No usage found.</div>`)) +
    sec(`<div class="k11row c"><div class="tx"><div class="h">By session</div></div><span class="d">last ${usageDays === 1 ? "24 hours" : usageDays + " days"}</span></div>` +
      (u && u.by_session.length ? u.by_session.slice(0, 20).map(s => `<div class="k11li"><span class="p" title="${e(s.title)}">${e(s.title)}</span><span class="sp"></span>${s.kind === "memory" ? chip("memory") : ""}<span class="t num">${num(s.tokens)}</span></div>`).join("") : `<div class="d">Nothing in this period.</div>`)));
  body.querySelector("#k11days").onclick = ev => { const b = ev.target.closest("[data-d]"); if (!b) return; usageDays = +b.dataset.d; CZ_RENDER.usage(body); };
};

/* ---------------------------------------------------------------- General */
const FONTS = {sans: "", system: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", sans-serif'};
function applyFont(){ const f = localStorage.getItem("csv.font") || "sans"; document.documentElement.classList.toggle("k11sysfont", f === "system"); }
applyFont();
CZ_RENDER.general = async body => {
  const [acct, orgs] = await Promise.all([api("/api/account").catch(() => ({})), api("/api/orgs").catch(() => [])]);
  const mdl = (typeof UISET === "object" && UISET.default_model) || (typeof LATEST === "object" ? LATEST.opus : "claude-opus-5-6");
  const mname = id => ((typeof MODELS !== "undefined" ? MODELS : []).find(m => m[0] === id) || [id, id])[1];
  const mode = document.documentElement.dataset.mode === "dark" ? "dark" : "light", font = localStorage.getItem("csv.font") || "sans";
  const cur = orgs.find(o => o.id === S.org) || orgs[0] || {};
  const root = wrap(body,
    sec(`<div class="h" style="margin-bottom:8px">Account</div>` +
      row(e(acct.email || "Claude Code is not signed in"), acct.loggedIn ? `${e((acct.subscriptionType || "").replace(/^./, c => c.toUpperCase()))} plan · Claude Code runs the analyses in this app` : "Sign in from the setup screen to ask Claude", acct.loggedIn ? chip("Signed in", "ok") : btn("Set up", 'id="k11setup"'), false) +
      row("Organization", e(acct.orgName || ""), acct.orgId ? `<span class="k11id mono">${e(acct.orgId)}</span>` : "", false) +
      row("Access previously saved Claude Science work on this computer", `Claude Science records from ${orgs.length} account${orgs.length === 1 ? "" : "s"} on this Mac; you're viewing ${e(cur.name || (cur.projects || []).filter(Boolean).slice(0, 2).join(", ") || "the current one")}.`, orgs.length > 1 ? btn("Review", 'id="k11orgs"') : "", false)) +
    sec(`<div class="h" style="margin-bottom:8px">Model</div>` +
      row("Default model", "Set as your default for new conversations. Reasoning effort is set for each model from the same menu.", `<label class="k11sel"><select id="k11mdl">${(typeof MODELS !== "undefined" ? MODELS : []).map(m => `<option value="${m[0]}" ${m[0] === mdl ? "selected" : ""}>${e(m[1])}</option>`).join("")}</select><span>${e(mname(mdl))}</span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="m213.66 101.66-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z"/></svg></label>`, false) +
      row("Reviewer model", "Used for the check after Claude answers, when Auto-review is on.", `<label class="k11sel"><select id="k11rv"><option value="">Default</option>${(typeof MODELS !== "undefined" ? MODELS : []).map(m => `<option value="${m[0]}" ${m[0] === RS.reviewer ? "selected" : ""}>${e(m[1])}</option>`).join("")}</select><span>${e(RS.reviewer ? mname(RS.reviewer) : "Default")}</span><svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="m213.66 101.66-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z"/></svg></label>`, false)) +
    sec(`<div class="h" style="margin-bottom:8px">Appearance</div>` +
      row("Theme", "", `<div class="k11seg" id="k11th"><button type="button" data-m="light" class="${mode === "light" ? "on" : ""}">Light</button><button type="button" data-m="dark" class="${mode === "dark" ? "on" : ""}">Dark</button></div>`, false) +
      row("Font", "", `<div class="k11seg" id="k11ft"><button type="button" data-f="sans" class="${font === "sans" ? "on" : ""}">Anthropic Sans</button><button type="button" data-f="system" class="${font === "system" ? "on" : ""}">System</button></div>`, false) +
      row("Show hidden sessions", "Sessions hidden in Claude Science, and ones you deleted here", sw(!!($("#hidden") || {}).checked, 'id="k11hid"'), false)) +
    sec(`<div class="h" style="margin-bottom:8px">About</div>` +
      row("Version", `Dou Hua <span id="k11ver">${e(typeof APP_VERSION !== "undefined" && APP_VERSION ? "v" + APP_VERSION : "")}</span> · an independent viewer for your Claude Science records`, "", false)) +
    sec(`<div class="h" style="margin-bottom:8px">Diagnostics</div>` +
      row("Logs", "The server's log, for troubleshooting. It has file paths from this Mac.", `<a class="k11btn" href="/api/logs" download="science-desk.log">Download logs</a>`, false)));
  root.querySelector("#k11mdl").onchange = ev => { if (typeof saveUI === "function") saveUI({default_model: ev.target.value}); CZ_RENDER.general(body); if (typeof syncComposer === "function") syncComposer(); };
  root.querySelector("#k11rv").onchange = ev => { RS.reviewer = ev.target.value; saveRS(); CZ_RENDER.general(body); };
  root.querySelector("#k11th").onclick = ev => { const b = ev.target.closest("[data-m]"); if (!b) return; setTheme(b.dataset.m); CZ_RENDER.general(body); };
  root.querySelector("#k11ft").onclick = ev => { const b = ev.target.closest("[data-f]"); if (!b) return; localStorage.setItem("csv.font", b.dataset.f); applyFont(); CZ_RENDER.general(body); };
  root.querySelector("#k11hid").onclick = () => { const h = $("#hidden"); if (h){ h.checked = !h.checked; loadSessions(true); } CZ_RENDER.general(body); };
  const oz = root.querySelector("#k11orgs"); if (oz) oz.onclick = ev => {
    const items = orgs.map((o, i) => ({k: o.id, t: (i === 0 ? "Current account" : "Previous account") + (o.id === S.org ? " ✓" : ""), sub: (o.projects || []).filter(Boolean).slice(0, 3).join(", ")}));
    if (window.CS10 && CS10.menu) CS10.menu(ev.currentTarget, items.map(x => ({t: x.t, note: undefined, fn: () => { const sel = $("#org"); if (sel){ sel.value = x.k; sel.onchange && sel.onchange({target: sel}); } CZ_RENDER.general(body); }})));
  };
  const su = root.querySelector("#k11setup"); if (su) su.onclick = () => { if (typeof openSetup === "function") openSetup(); };
};

/* ---------------------------------------------------------------- Connectors */
CZ_RENDER.connectors = async body => {
  const list = await api("/api/mcp").catch(() => []);
  const root = wrap(body,
    `<div class="k11bar">${selbox(`All (${list.length})`, "disabled")}<span class="sp"></span><label class="k11search">${ic("search")}<input id="k11cq" placeholder="Search connectors…"></label>${btn(`${ic("plus")} Add connector`, 'id="k11cadd"')}</div>` +
    sec(row("Claude Code connectors", "MCP servers set up for Claude Code on this Mac. Claude uses them in this app's conversations.", "") +
      `<div id="k11cl">${list.length ? list.map(c => `<div class="k11li" data-n="${e(c.name.toLowerCase())}"><span class="k11ico">${ic("plug")}</span><span class="p">${e(c.name)}</span>${chip(c.scope === "app" ? "this app" : "all projects")}<span class="sp"></span><span class="d mono">${e(c.type)} · ${e(c.target)}</span></div>`).join("") : `<div class="d" style="margin-top:8px">None yet.</div>`}</div><div id="k11chelp"></div>`) +
    sec(row("Research databases", "Claude reaches PubMed, NCBI, Ensembl, UniProt, ChEMBL, BioMart and other public databases straight from code, so they work without a connector. Some ask for a contact email: set it in Settings → General. For anything else, add a connector above.", "")));
  root.querySelector("#k11cq").oninput = ev => { const q = ev.target.value.trim().toLowerCase(); root.querySelectorAll("#k11cl [data-n]").forEach(r => r.hidden = q && !r.dataset.n.includes(q)); };
  root.querySelector("#k11cadd").onclick = () => { const h = root.querySelector("#k11chelp"); h.innerHTML = h.innerHTML ? "" : `<div class="d" style="margin-top:10px">Add one in a terminal: <code>claude mcp add &lt;name&gt; -- &lt;command&gt;</code> or <code>claude mcp add --transport http &lt;name&gt; &lt;url&gt;</code>. It shows up here and in new conversations.</div>`; };
};

/* ---------------------------------------------------------------- Specialists */
CZ_RENDER.specialists = async body => {
  const sp = (typeof loadSpecialists === "function" ? await loadSpecialists().catch(() => []) : []).filter(x => x.name !== "OPERON");
  const root = wrap(body,
    `<div class="k11bar">${selbox(`All (${sp.length + 1})`, "disabled")}<span class="sp"></span><label class="k11search">${ic("search")}<input id="k11sq" placeholder="Search specialists…"></label></div>` +
    sec(row("Your specialist agents", "Ones you made, here or in Claude Science. Pick one for a conversation from the Auto menu under the message box.", `<button class="czbtn" id="k11new">New specialist</button>`) +
      `<div id="k11sl">${sp.length ? sp.map(x => `<div class="k11li" data-n="${e((x.display_name || x.name).toLowerCase())}"><span class="k11ico">${ic("agent")}</span><span class="p">${e(x.display_name || x.name)}</span><span class="sp"></span>${x.from === "app" ? `<button class="czlink" data-spedit="${e(x.name)}">Edit</button>` : ""}${sw(RS.specialist === x.name, `data-sp="${e(x.name)}"`)}</div>`).join("") : `<div class="d">None yet.</div>`}</div>`) +
    sec(row("Built-in", "", "") + `<div class="k11li"><span class="k11ico">${ic("check")}</span><span class="p">Reviewer</span><span class="sp"></span>${sw(!!RS.autoReview, 'id="k11rvw"')}</div>`));
  root.querySelectorAll("[data-sp]").forEach(t => t.onclick = () => { RS.specialist = RS.specialist === t.dataset.sp ? "" : t.dataset.sp; saveRS(); CZ_RENDER.specialists(body); });
  const nb = root.querySelector("#k11new"); if (nb) nb.onclick = () => window.specialistDialog && specialistDialog(null);
  root.querySelectorAll("[data-spedit]").forEach(t => t.onclick = () => { const x = sp.find(y => y.name === t.dataset.spedit); if (x && window.specialistDialog) specialistDialog(x); });
  root.querySelector("#k11rvw").onclick = () => { RS.autoReview = !RS.autoReview; saveRS(); CZ_RENDER.specialists(body); };
  root.querySelector("#k11sq").oninput = ev => { const q = ev.target.value.trim().toLowerCase(); root.querySelectorAll("#k11sl [data-n]").forEach(r => r.hidden = q && !r.dataset.n.includes(q)); };
};

/* ---------------------------------------------------------------- reopen on the last page, as Claude Science does */
const _open = openCustomize;
openCustomize = function(sec, sub, noHist){
  if (!sec || sec === "__last") sec = localStorage.getItem("csv.czlast") || "skills";
  try { localStorage.setItem("csv.czlast", sec); } catch (err) {}
  return _open(sec, sub, noHist);
};
})();
