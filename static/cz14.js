/* Dou Hua — v1.5.4: Settings → Permissions, Network, Credentials, Storage and Usage laid out as Claude Science
   lays them out. What each page lists is this app's own: Claude Science's allowances are read from its preferences
   (never changed there); what you revoke or add here is kept in this app's settings. */
(function(){
"use strict";
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
const A = (n, sz = 16) => (typeof aic === "function" ? aic(n, sz) : "");
const fs = b => b == null ? "—" : b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(0) + " KB" : b < 1073741824 ? (b / 1048576).toFixed(1) + " MB" : (b / 1073741824).toFixed(1) + " GB";
const num = n => n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);
const sw = (on, attrs = "", dis = false) => `<button type="button" role="switch" aria-checked="${!!on}" class="k11sw ${on ? "on" : ""}" ${dis ? "disabled" : ""} ${attrs}><i></i></button>`;
const chip = (t, cls = "") => `<span class="k11chip ${cls}">${t}</span>`;
const btn = (t, attrs = "") => `<button type="button" class="k11btn" ${attrs}>${t}</button>`;
const caret = `<span class="k14car">${A("CaretDown", 16)}</span>`;
const selbox = (label, attrs = "") => `<button type="button" class="k11sel k14sel" ${attrs}><span>${label}</span>${caret}</button>`;
const wrap = (body, html) => { body.innerHTML = `<div class="k11 k14">${html}</div>`; return body.firstElementChild; };
const home = p => String(p || "").replace(/^(\/Users\/[^/]+|[A-Za-z]:[\\/]Users[\\/][^\\/]+)/, "~");
const head = (t, d, right = "") => `<div class="k14gh"><div class="tx"><div class="h">${t}</div>${d ? `<div class="d">${d}</div>` : ""}</div>${right}</div>`;
const resetIn = t => { const s = Math.max(0, t - Date.now() / 1000); if (s >= 86400) { const d = Math.floor(s / 86400); return d + " day" + (d === 1 ? "" : "s"); } const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} hr ${m} min` : `${Math.max(1, m)} min`; };
const agoS = t => { const s = Math.max(0, Math.round(Date.now() / 1000 - t)); return s < 60 ? s + "s ago" : s < 3600 ? Math.floor(s / 60) + "m ago" : s < 86400 ? Math.floor(s / 3600) + "h ago" : Math.floor(s / 86400) + "d ago"; };
const ago = t => { const m = Math.max(0, (Date.now() / 1000 - t) / 60); return m < 60 ? Math.max(1, Math.round(m)) + "m ago" : m < 1440 ? Math.round(m / 60) + "h ago" : Math.round(m / 1440) + " day" + (Math.round(m / 1440) === 1 ? "" : "s") + " ago"; };
const ok = async (title, html, label) => (typeof CS9 === "object" && CS9.confirm) ? CS9.confirm(title, html, label, {danger: true}) : true;

/* ---------------------------------------------------------------- Permissions */
const GROUPS = [
  ["files", "Files", "Folders Claude may work in"],
  ["mcp", "Connector tools", "Per-tool decisions for MCP connectors"],
  ["registry", "Registry writes", "Agent / skill registry changes that persist across sessions"],
  ["local", "Local compute", "Code that runs on this Mac without asking"],
  ["compute", "Compute", "Remote hosts where jobs run without asking"],
  ["remote", "Remote files", "Host directories Claude may download from without asking"],
  ["creds", "Credentials", "Stored credentials Claude may read without asking. Code that a chat loaded earlier, even from a data file, may be able to read them too."]];
let permFilter = "all";
CZ_RENDER.permissions = async body => {
  const [g, cl] = await Promise.all([api("/api/grants").catch(() => ({items: []})), api("/api/cluster").catch(() => null)]);
  const ws = (typeof WS_PATH !== "undefined" && WS_PATH) || "";
  const items = [{group: "files", label: home(ws), rw: "read + write", scope: "App"},
                 {group: "files", label: "~/.claude-science", rw: "read only", scope: "Protected"}];
  if (cl && cl.alias && cl.scratch) items.push({group: "files", label: `${cl.alias}:${cl.scratch}/csv-jobs`, rw: "read + write", scope: "Cluster"});
  items.push(...g.items.filter(x => x.group === "files"));
  const sg = (window.SDgrants && SDgrants.get()) || {};
  if (typeof RS === "object" && RS.auto) items.push({group: "local", label: "bash", detail: "any call", scope: "Global", sd: "auto"});
  items.push(...g.items.filter(x => x.group !== "files"));
  (sg.sess || []).forEach(id => items.push({group: "local", label: "bash", detail: "any call", scope: "Session: " + (id === S.root && S.meta && (S.meta.title || S.meta.name) || "a conversation"), sd: "sess", sid: id}));
  (sg.proj || []).forEach(id => items.push({group: "local", label: "bash", detail: "any call", scope: "Project: " + id, sd: "proj", sid: id}));
  if (cl && cl.alias) items.push({group: "compute", label: cl.alias, detail: "Slurm jobs only, never on the login node", scope: "Global", fixed: true});
  const shown = items.filter(x => permFilter === "all" || x.group === permFilter);
  const counts = Object.fromEntries(GROUPS.map(([k]) => [k, items.filter(x => x.group === k).length]));
  const revocable = x => !!(x.id || x.sd);
  const line = x => `<div class="k14it"><span class="k14lab"><span class="p" title="${e(x.label)}">${e(x.group === "mcp" ? x.label : x.label)}</span>${x.group === "mcp" ? `<span class="k14sep">›</span><span class="p2">${e(x.detail)}</span>` : x.rw ? chip(e(x.rw)) : x.detail ? `<span class="k14dt" title="${e(x.detail)}">${e(x.detail)}</span>` : ""}</span>` +
    `<span class="k14scope">${chip(e(x.scope).replace(/^(Project|Session):/, '<span class="k14sk">$1:</span>'))}</span>${revocable(x) ? `<button type="button" class="k14x" data-rv="${e(x.id || "")}" data-sd="${e(x.sd || "")}" data-sid="${e(x.sid || "")}" aria-label="Revoke">${A("X", 14)}</button>` : `<span class="k14x0"></span>`}</div>`;
  const root = wrap(body,
    `<section class="k11sec">` +
      `<div class="k11row"><div class="tx"><div class="h">Auto mode on for new sessions</div><div class="d k14long">Claude Code runs commands on this Mac and submits jobs to your SSH cluster without asking you first. Turn it off and Claude only reads and answers, and asks before it runs anything. The same switch is in the Auto menu under the message box.</div></div>${sw(typeof RS === "object" && RS.auto, 'id="k14auto"')}</div>` +
      `<div class="k11warn k14warn" role="note">${A("Warning", 20)}<span>Auto mode is a convenience layer, not a security boundary. Claude Code may run a command a person would have questioned. By turning it on, you accept responsibility for what runs without an explicit prompt.</span></div>` +
      `<div class="k11row"><div class="tx"><div class="h">Computation on cluster login nodes</div><div class="d k14long">Never allowed. Work on the cluster goes to compute nodes as Slurm jobs; a guard stops any command that would compute on a login node, even in auto mode.</div></div>${chip("Always on")}</div>` +
      `<div class="k11row"><div class="tx"><div class="h">Claude Science records</div><div class="d k14long">Always read-only. Claude can read your sessions, files and memories in ~/.claude-science, but can never change or delete them. Pins, renames and deletions you make here are kept in this app only.</div></div>${chip("Protected", "ok")}</div>` +
    `</section>` +
    `<div class="k14bar">${selbox(permFilter === "all" ? `All (${items.length})` : `${GROUPS.find(x => x[0] === permFilter)[1]} (${counts[permFilter]})`, 'id="k14pf"')}</div>` +
    GROUPS.filter(([k]) => shown.some(x => x.group === k)).map(([k, t, d]) => {
      const its = shown.filter(x => x.group === k);
      return `<section class="k11sec k14grp">${head(t, d, its.some(revocable) ? btn("Revoke all", `data-rva="${k}"`) : "")}${its.map(line).join("")}</section>`;
    }).join(""));
  const revoke = async list => {
    const ids = list.filter(x => x.id).map(x => x.id);
    if (ids.length) await apost("/api/grants_revoke", {ids});
    list.forEach(x => { if (x.sd === "auto"){ RS.auto = false; saveRS(); if (typeof syncComposer === "function") syncComposer(); }
      else if (x.sd === "sess" && window.SDgrants) SDgrants.set("sess", x.sid, false);
      else if (x.sd === "proj" && window.SDgrants) SDgrants.set("proj", x.sid, false); });
    CZ_RENDER.permissions(body);
  };
  root.querySelector("#k14auto").onclick = ev => { RS.auto = !RS.auto; saveRS(); if (typeof syncComposer === "function") syncComposer(); CZ_RENDER.permissions(body); };
  root.querySelector("#k14pf").onclick = ev => csMenu(ev.currentTarget, [{t: `All (${items.length})`, check: permFilter === "all", fn: () => { permFilter = "all"; CZ_RENDER.permissions(body); }}, "-",
    ...GROUPS.filter(([k]) => counts[k]).map(([k, t]) => ({t: `${t} (${counts[k]})`, check: permFilter === k, fn: () => { permFilter = k; CZ_RENDER.permissions(body); }}))]);
  root.querySelectorAll("[data-rva]").forEach(b => b.onclick = async () => {
    const list = shown.filter(x => x.group === b.dataset.rva && revocable(x));
    if (await ok("Revoke all?", `Claude will ask again before it uses ${list.length === 1 ? "this" : "these " + list.length}. Claude Science's own records aren't changed.`, "Revoke all")) revoke(list);
  });
  root.querySelectorAll("[data-rv],[data-sd]").forEach(b => { if (!b.classList.contains("k14x")) return; b.onclick = () => {
    const x = shown.find(y => (b.dataset.rv && y.id === b.dataset.rv) || (b.dataset.sd && y.sd === b.dataset.sd && (y.sid || "") === b.dataset.sid));
    if (x) revoke([x]);
  }; });
};

/* ---------------------------------------------------------------- Network */
CZ_RENDER.network = async body => {
  const [ui, dm] = await Promise.all([api("/api/ui").catch(() => ({})), api("/api/domains").catch(() => ({groups: [], allowed: []}))]);
  const open = CZ_RENDER._netOpen || (CZ_RENDER._netOpen = new Set());
  const root = wrap(body,
    `<section class="k11sec">${head("Connection", "")}<div class="d" style="margin:6px 0 14px">${ui.proxy ? "Through a proxy" : "Connected directly"}</div>` +
      `<div class="t" style="margin-bottom:6px">Proxy address</div><div class="k11inrow"><input class="k11in" id="k14px" placeholder="http://proxy.example.com:8080" value="${e(ui.proxy || "")}"><button type="button" class="k11btn ghost" id="k14pxc">Clear</button><button type="button" class="k11btn ghost" id="k14pxs" disabled>Save</button></div>` +
      `<div class="d" style="margin-top:6px;max-width:400px">Leave blank to connect directly. If set, Claude's runs from this app go through this proxy.</div>` +
      `<div class="k11row" style="margin-top:22px"><div class="tx"><div class="t">Package mirror</div><div class="d" id="k14pmd">${ui.pip_index ? e(ui.pip_index) : "Not configured — packages come from the public hosts (pypi.org, conda.anaconda.org)"}</div></div>${btn("Configure", 'id="k14pm"')}</div><div id="k14pmf"></div></section>` +
    `<section class="k11sec">${head("Dou Hua domains", "This list tells Claude which sites its code may download data from without asking you; for any other site it asks first. It guides Claude Code and isn't a network filter: code that runs on this Mac or on your cluster can reach other sites, and code can send what it reads to any account on an allowed site that takes uploads, such as GitHub.")}` +
      dm.groups.map(g => `<div class="k14dg${open.has(g.key) ? " open" : ""}" data-g="${e(g.key)}"><button type="button" class="k14dgx" aria-expanded="${open.has(g.key)}" aria-label="Show domains">${A("CaretRight", 16)}</button>` +
        `<div class="tx"><div class="t">${e(g.label)} <span class="k14n">${g.domains.length}</span></div><div class="d">${e(g.summary)}</div>` +
        `<div class="k14dl">${g.domains.map(d => `<span>${e(d)}</span>`).join("")}</div></div>${sw(g.on, `data-gs="${e(g.key)}" aria-label="${e(g.label)}"`, g.locked)}</div>`).join("") + `</section>` +
    `<section class="k11sec">${head("Allowed domains", "Add a domain to let Claude's code fetch data or call APIs from it without asking each time.",
        `<span class="k14btns">${dm.allowed.length ? `<button type="button" class="k11btn ghost" id="k14dclr">${A("Trash", 16)}Clear all</button>` : ""}${btn(`${A("Add", 16)}Add domain`, 'id="k14dadd"')}</span>`)}` +
      `<div id="k14dform"></div>` +
      (dm.allowed.length ? dm.allowed.map(d => `<div class="k14dom"><span>${e(d)}</span><button type="button" class="k14x" data-dr="${e(d)}" aria-label="Remove ${e(d)}">${A("X", 14)}</button></div>`).join("") : `<div class="d" style="padding:8px 0">No domains added.</div>`) + `</section>`);
  const save = p => apost("/api/ui", p).then(() => { if (typeof UISET === "object") Object.assign(UISET, p); CZ_RENDER.network(body); });
  const px = root.querySelector("#k14px");
  px.oninput = () => { root.querySelector("#k14pxs").disabled = px.value.trim() === (ui.proxy || ""); };
  root.querySelector("#k14pxs").onclick = () => save({proxy: px.value.trim()});
  root.querySelector("#k14pxc").onclick = () => save({proxy: ""});
  root.querySelector("#k14pm").onclick = () => { const f = root.querySelector("#k14pmf"); if (f.innerHTML){ f.innerHTML = ""; return; }
    f.innerHTML = `<div class="k11inrow" style="margin-top:6px"><input class="k11in" id="k14pmi" placeholder="https://pypi.example.org/simple" value="${e(ui.pip_index || "")}">${btn("Save", 'id="k14pms"')}</div>`;
    f.querySelector("#k14pms").onclick = () => save({pip_index: f.querySelector("#k14pmi").value.trim()}); };
  root.querySelectorAll(".k14dgx").forEach(b => b.onclick = () => { const k = b.closest("[data-g]").dataset.g; open.has(k) ? open.delete(k) : open.add(k); CZ_RENDER.network(body); });
  root.querySelectorAll("[data-gs]").forEach(b => b.onclick = async () => { if (b.disabled) return; await apost("/api/domains", {group: b.dataset.gs, on: b.getAttribute("aria-checked") !== "true"}); CZ_RENDER.network(body); });
  root.querySelectorAll("[data-dr]").forEach(b => b.onclick = async () => { await apost("/api/domains", {remove: b.dataset.dr}); CZ_RENDER.network(body); });
  const clr = root.querySelector("#k14dclr");
  clr && (clr.onclick = async () => { if (await ok("Clear all domains?", `Claude will ask again before its code downloads from these ${dm.allowed.length} sites. Claude Science's own records aren't changed.`, "Clear all")){ await apost("/api/domains", {clear: true}); CZ_RENDER.network(body); } });
  root.querySelector("#k14dadd").onclick = () => {
    const f = root.querySelector("#k14dform"); if (f.innerHTML){ f.innerHTML = ""; return; }
    f.innerHTML = `<div class="k11inrow" style="margin:8px 0 4px"><input class="k11in" id="k14din" placeholder="data.example.org" autocomplete="off" spellcheck="false">${btn("Add", 'id="k14dgo" disabled')}</div><div class="k14err" id="k14derr" hidden></div>`;
    const i = f.querySelector("#k14din"), go = f.querySelector("#k14dgo"); i.focus();
    i.oninput = () => { go.disabled = !i.value.trim(); };
    const add = async () => { try { await apost("/api/domains", {add: i.value}); CZ_RENDER.network(body); } catch (x) { const er = f.querySelector("#k14derr"); er.hidden = false; er.textContent = x.message; } };
    go.onclick = add; i.onkeydown = ev => { if (ev.key === "Enter" && !ev.isComposing){ ev.preventDefault(); if (!go.disabled) add(); } };
  };
};

/* ---------------------------------------------------------------- Credentials, as Claude Science lays them out:
   a list of services and custom keys; Connect opens the service's own form as a page (Settings › Credentials › GitHub);
   AWS, Google Cloud and Azure keep several profiles. Keys are kept in the macOS Keychain / Windows Credential Manager. */
const CRED_ICON = {aws: "Cloud", github: "GitBranch", gcp: "Cloud", literature: "Globe", azure: "Cloud", modal: "Lightning", nvidia: "Globe", openalex: "Book"};
const CRED_LAB = {github: "GitHub", aws: "AWS", gcp: "Google Cloud", azure: "Microsoft Azure", modal: "Modal", nvidia: "NVIDIA API", generic: "Custom", literature: "Literature access (journals, etc.)", openalex: "OpenAlex"};
const CRED_MULTI = new Set(["aws", "gcp", "azure"]);
const NV_KEY = "NVIDIA_API_KEY";
const REACH_B = "Comma-separated. Code in every project can reach these without asking, and through them can send your data to buckets you don’t control.";
const REACH_A = "Once an account is saved, code in every project can reach all of it without asking, and through it may be able to send your data to accounts you don’t control.";
const lnk = (href, t) => `<a class="k14a" href="${href}" target="_blank" rel="noreferrer">${t}</a>`;
let credFilter = "all";
const credOpen = t => {
  const prov = t.type === "edit" ? t.cred.provider : t.provider;
  const title = t.type === "edit" ? (t.cred.provider === "generic" && t.cred.name !== NV_KEY ? t.cred.name : CRED_MULTI.has(prov) ? t.cred.name : CRED_LAB[prov === "generic" && t.cred.name === NV_KEY ? "nvidia" : prov]) : CRED_LAB[prov];
  openCustomize("credentials", {title, cred: t});
};
const credBack = () => { const b = document.getElementById("czb"); if (b && !b.disabled) b.click(); else openCustomize("credentials"); };
async function credDelete(c, after){
  if (!await ok("Delete Credential", `Are you sure you want to delete <span class="k14mono">${e(c.name)}</span>? This credential will no longer be available.`, "Delete")) return;
  await apost("/api/cred_delete", {id: c.id}).catch(() => null);
  after();
}
CZ_RENDER.credentials = async (body, sub) => {
  if (sub && sub.cred) return credPage(body, sub.cred);
  const c = await api("/api/creds").catch(() => ({services: [], items: [], custom: []}));
  const rerender = () => CZ_RENDER.credentials(body);
  const nCustom = c.custom.length, nSvc = c.services.length;
  const svcRow = s => `<div class="k14sv" role="button" tabindex="0" data-sv="${e(s.key)}"><span class="k14ci">${A(CRED_ICON[s.key] || "Key", 16)}</span><span class="t">${e(s.label)}</span>` +
    (s.target.type === "form" ? btn("Connect", `data-go="${e(s.key)}"`) : s.target.type === "instances" ? `<span class="k14cnt">${s.target.count} profile${s.target.count === 1 ? "" : "s"}</span>` : btn("Disconnect", `data-dis="${e(s.target.id)}"`)) + `</div>`;
  const cusRow = x => `<div class="k14sv k14cu" role="button" tabindex="0" data-ed="${e(x.id)}"><span class="t">${e(x.name)}</span>${x.masked_preview ? `<span class="k14mk">${e(x.masked_preview)}</span>` : ""}<button type="button" class="k14tr" data-del="${e(x.id)}" title="Delete" aria-label="Delete">${A("Trash", 16)}</button></div>`;
  const secS = first => `<section class="k11sec k14csec${first ? "" : " k14more"}">${head("Services", "API keys and tokens for services Claude uses on your behalf — stored encrypted on your computer. A conversation that a web page or file misleads could work out a short password: use long random keys where you can")}${c.services.map(svcRow).join("")}</section>`;
  const secC = first => `<section class="k11sec k14csec${first ? "" : " k14more"}">${head("Custom", "Keys you added for other services. A conversation that a web page or file misleads could work out a short password: use long random keys where you can")}${nCustom ? c.custom.map(cusRow).join("") : `<div class="k14emp">Add a custom credential to store a key for any other service</div>`}</section>`;
  const root = wrap(body,
    `<div class="k14bar">${selbox(credFilter === "all" ? `All (${nSvc + nCustom})` : credFilter === "services" ? `Services (${nSvc})` : `Custom (${nCustom})`, 'id="k14cf"')}<span class="sp"></span>${btn(`${A("Add", 16)}Add`, 'id="k14cadd"')}</div>` +
    (credFilter === "services" ? secS(true) : credFilter === "custom" ? secC(true) : nCustom ? secC(true) + secS(false) : secS(true) + secC(false)));
  root.querySelector("#k14cf").onclick = ev => csMenu(ev.currentTarget, [
    {t: `All (${nSvc + nCustom})`, check: credFilter === "all", fn: () => { credFilter = "all"; rerender(); }}, "-",
    {t: `Services (${nSvc})`, check: credFilter === "services", fn: () => { credFilter = "services"; rerender(); }},
    {t: `Custom (${nCustom})`, check: credFilter === "custom", fn: () => { credFilter = "custom"; rerender(); }}]);
  root.querySelector("#k14cadd").onclick = () => credOpen({type: "form", provider: "generic"});
  const byId = id => c.items.find(x => x.id === id);
  const openSvc = k => { const s = c.services.find(x => x.key === k); if (!s) return;
    if (s.target.type === "form") credOpen({type: "form", provider: k});
    else if (s.target.type === "instances") credOpen({type: "instances", provider: k});
    else { const x = byId(s.target.id); x && credOpen({type: "edit", cred: x}); } };
  const act = (el, fn) => { el.onclick = fn; el.onkeydown = ev => { if (ev.target === el && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); fn(); } }; };
  root.querySelectorAll("[data-sv]").forEach(r => act(r, () => openSvc(r.dataset.sv)));
  root.querySelectorAll("[data-ed]").forEach(r => act(r, () => { const x = byId(r.dataset.ed); x && credOpen({type: "edit", cred: x}); }));
  root.querySelectorAll("[data-go]").forEach(b => b.onclick = ev => { ev.stopPropagation(); credOpen({type: "form", provider: b.dataset.go}); });
  root.querySelectorAll("[data-dis],[data-del]").forEach(b => b.onclick = ev => { ev.stopPropagation(); const x = byId(b.dataset.dis || b.dataset.del); x && credDelete(x, rerender); });
};

// one field of a form; a saved secret shows masked, typing replaces it, Reset brings the saved one back (as Claude Science's fields do)
function credField(f, init){
  const id = "k14f_" + f.k, masked = init != null && init !== "" ? String(init) : "";
  const mono = f.mono !== false ? " k14mono" : "";
  const hint = f.hint ? `<p class="k14fh">${f.hint}</p>` : "";
  const nofill = 'autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore data-form-type="other"';
  if (f.area) return `<div class="f" data-f="${f.k}"><label for="${id}">${e(f.label)}</label><textarea id="${id}" class="m13in${mono} k14ta" rows="${f.area}" placeholder="${e(f.ph || "")}" ${nofill}>${e(masked)}</textarea><p class="k14fh" data-hint>${f.hint || ""}</p></div>`;
  if (f.secret) return `<div class="f" data-f="${f.k}" data-mask="${e(masked)}"><label for="${id}">${e(f.label)}</label><div class="k14pw"><input id="${id}" class="m13in${mono}" type="password" value="${e(masked)}" placeholder="${e(f.ph || "")}" ${nofill}>` +
    `<button type="button" class="k14rs" hidden>Reset</button><button type="button" class="k14eye" aria-label="Show value" aria-pressed="false">${A("Eye", 16)}</button></div>${hint}</div>`;
  return `<div class="f" data-f="${f.k}" data-mask="${f.maskText ? e(masked) : ""}"><label for="${id}">${e(f.label)}</label><input id="${id}" class="m13in${mono}" value="${e(masked)}" placeholder="${e(f.ph || "")}" ${f.dis ? "disabled" : ""} ${f.max ? `maxlength="${f.max}"` : ""} ${nofill}>${hint}</div>`;
}
function wireField(box, onChange){
  box.querySelectorAll(".f[data-f]").forEach(fd => {
    const i = fd.querySelector("input,textarea"), m = fd.dataset.mask || "";
    fd._masked = !!m; fd._dirty = false;
    const rs = fd.querySelector(".k14rs"), eye = fd.querySelector(".k14eye");
    i.addEventListener("input", () => {
      if (fd._masked){ const v = i.value; i.value = v.startsWith(m) ? v.slice(m.length) : v.length < m.length ? "" : v; fd._masked = false; fd._dirty = true; if (rs) rs.hidden = false; }
      onChange();
    });
    if (rs) rs.onclick = () => { i.value = m; fd._masked = true; fd._dirty = false; rs.hidden = true; onChange(); };
    if (eye) eye.onclick = () => { const show = i.type === "password"; i.type = show ? "text" : "password"; eye.setAttribute("aria-pressed", show); eye.setAttribute("aria-label", show ? "Hide value" : "Show value"); eye.innerHTML = A(show ? "EyeSlash" : "Eye", 16); };
  });
}
// value typed by the user (empty when the saved value is still shown), whether anything is there, whether it was cleared
const fv = (box, k) => { const fd = box.querySelector(`.f[data-f="${k}"]`); if (!fd || fd.hidden) return {real: "", has: false, dirty: false};
  const i = fd.querySelector("input,textarea"); return fd._masked ? {real: "", has: true, dirty: false} : {real: i.value.trim(), has: !!i.value.trim(), dirty: !!fd._dirty && !i.value.trim()}; };
const tv = (box, k) => { const i = box.querySelector(`#k14f_${k}`); return i ? i.value.trim() : ""; };

async function credPage(body, t){
  const all = await api("/api/creds").catch(() => ({items: []}));
  if (t.type === "instances") return credInstances(body, t.provider, all);
  let cred = t.type === "edit" ? (all.items.find(x => x.id === t.cred.id) || t.cred) : null;
  const edit = !!cred, prov = edit ? (cred.provider === "generic" && cred.name === NV_KEY ? "nvidia" : cred.provider) : t.provider;
  const mf = (cred && cred.masked_fields) || {};
  const F = (k, label, o = {}) => ({k, label, ...o});
  let auth = prov === "gcp" ? (cred && cred.credential_type === "hmac_key" ? "hmac_key" : "service_account_json") : prov === "azure" ? (cred && cred.credential_type === "connection_string" ? "connection_string" : "client_secret") : null;
  const nameF = ph => credField(F("name", "Name", {mono: false, ph, hint: "Shown to Claude as the profile name"}), edit ? cred.name : CRED_LAB[prov] === "Microsoft Azure" ? "Microsoft Azure" : CRED_LAB[prov]);
  const seg = segs => `<div class="f"><label>Authentication</label><div class="h13seg${edit ? " k14lock" : ""}" role="radiogroup" aria-label="Authentication">${segs.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${auth === v}" class="${auth === v ? "on" : ""}">${l}</button>`).join("")}</div></div>`;
  const P = s => `<p class="k14fp">${s}</p>`;
  let html = "";
  if (prov === "github"){
    html = (edit ? "" : `<div id="k14ghp"></div>`) + credField(F("token", "Personal access token", {secret: true, ph: "ghp_… or github_pat_…", hint: `Classic, fine-grained, and OAuth tokens all work. Create one at ${lnk("https://github.com/settings/tokens", "github.com/settings/tokens")}`}), cred && cred.masked_preview);
  } else if (prov === "aws"){
    html = nameF("e.g. AWS Production") + credField(F("access_key_id", "Access key ID", {ph: "AKIA…", maskText: true}), mf.access_key_id) +
      credField(F("secret_access_key", "Secret access key", {secret: true, ph: "Secret access key"}), mf.secret_access_key) +
      credField(F("region", "Region", {ph: "us-east-1"}), cred && cred.region) +
      credField(F("buckets", "S3 buckets", {mono: false, ph: "bucket-one, bucket-two", hint: REACH_B}), cred && (cred.buckets || []).join(", ")) +
      `<div id="k14ep"${mf.endpoint ? " hidden" : ""}><button type="button" class="k14lk" id="k14epb">Using an S3-compatible provider?</button></div>` +
      `<div id="k14epf"${mf.endpoint ? "" : " hidden"}>${credField(F("endpoint", "S3-compatible endpoint", {ph: "https://…", hint: "For Oracle Cloud, MinIO, Cloudflare R2, and other S3-compatible providers. Leave empty for AWS. This address needs its own allow; the bucket names above open AWS addresses."}), mf.endpoint)}</div>`;
  } else if (prov === "gcp"){
    html = nameF("e.g. Google Cloud Production") + seg([["service_account_json", "Service account JSON"], ["hmac_key", "HMAC key"]]) +
      `<div data-auth="service_account_json">${credField(F("service_account_json", "Service account key", {area: 6, ph: "Paste the JSON key file contents", hint: `From ${lnk("https://console.cloud.google.com/iam-admin/serviceaccounts", "IAM → Service Accounts")} → Keys → Add key → JSON`}), auth === "service_account_json" ? cred && cred.masked_preview : "")}</div>` +
      `<div data-auth="hmac_key">${credField(F("access_key_id", "Access key", {ph: edit ? "(leave blank to keep current)" : "GOOG1EXAMPLE…", hint: "From Cloud Storage → Settings → Interoperability", maskText: true}), auth === "hmac_key" ? mf.access_key_id : "")}` +
        credField(F("secret_access_key", "Secret", {secret: true, ph: edit ? "(leave blank to keep current)" : "Secret"}), auth === "hmac_key" ? mf.secret_access_key : "") +
        credField(F("project_id", "Project ID", {hint: "Needed for bucket listing"}), auth === "hmac_key" ? mf.project_id : "") + `</div>` +
      credField(F("buckets", "GCS buckets", {mono: false, ph: "bucket-one, bucket-two", hint: REACH_B}), cred && (cred.buckets || []).join(", "));
  } else if (prov === "azure"){
    html = nameF("e.g. Microsoft Azure Production") + seg([["client_secret", "Service principal"], ["connection_string", "Connection string"]]) +
      `<div data-auth="connection_string">${credField(F("connection_string", "Connection string", {secret: true, ph: "DefaultEndpointsProtocol=https;AccountName=…;AccountKey=…", hint: "From Azure Portal → your storage account → Access keys"}), mf.connection_string)}</div>` +
      `<div data-auth="client_secret">${credField(F("tenant_id", "Tenant ID", {ph: "Directory (tenant) ID", hint: `From ${lnk("https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade", "Microsoft Entra → App registrations")}`}), mf.tenant_id)}` +
        credField(F("client_id", "Client ID", {ph: "Application (client) ID"}), mf.client_id) +
        credField(F("client_secret", "Client secret", {secret: true, ph: "Client secret value"}), mf.client_secret) +
        credField(F("subscription_id", "Subscription ID"), mf.subscription_id) +
        credField(F("region", "Storage account", {hint: REACH_A}), cred && cred.region) + `</div>` +
      credField(F("buckets", "Blob containers", {mono: false, ph: "container-one, container-two", hint: " "}), cred && (cred.buckets || []).join(", "));
  } else if (prov === "modal"){
    html = credField(F("token_id", "Token ID", {ph: "ak-…", maskText: true}), mf.token_id) +
      credField(F("token_secret", "Token secret", {secret: true, ph: "as-…", hint: `Find both under ${lnk("https://modal.com/settings/tokens", "modal.com → Settings → API Tokens")}, or run <code>modal token new</code>`}), mf.token_secret);
  } else if (prov === "nvidia"){
    html = P(`Saved as the credential <code>NVIDIA_API_KEY</code> — used by NVIDIA BioNeMo managed model endpoints for image pulls and hosted NIM APIs.`) +
      credField(F("value", "API key", {secret: true, ph: "nvapi-…", hint: `Keys start with <code>nvapi-</code> — get one at ${lnk("https://build.nvidia.com/", "build.nvidia.com")}`}), cred && cred.masked_preview);
  } else if (prov === "openalex"){
    html = P(`OpenAlex requires an API key on every request. Keys are free: create an OpenAlex account and copy your key from ${lnk("https://openalex.org/settings/api", "openalex.org/settings/api")}. Used by the Literature Graph connector and literature-review skills.`) +
      credField(F("api_key", "API key", {secret: true, ph: "Paste your OpenAlex API key", hint: "The free tier includes $1/day of usage, plenty for literature work."}), mf.api_key) +
      `<div class="k14val">${btn("Validate", 'id="k14oav" disabled')}<span id="k14oar"></span></div>`;
  } else if (prov === "literature"){
    const KEYS = [["elsevier_api_key", "Elsevier API key", "https://dev.elsevier.com"], ["elsevier_inst_token", "Elsevier institutional token", null, "Full text requires an institutional subscription"],
      ["springer_api_key", "Springer Nature API key", "https://dev.springernature.com"], ["semantic_scholar_api_key", "Semantic Scholar API key", "https://www.semanticscholar.org/product/api"],
      ["ncbi_api_key", "NCBI API key", null, "Raises PubMed rate limits from 3 to 10 requests per second"], ["core_api_key", "CORE API key", "https://core.ac.uk/api-keys/register"]];
    const kh = (l, h) => l ? `Get a key at ${lnk(l, new URL(l).host)}${h ? ". " + h : ""}` : h;
    html = `<p class="k14fp k14fp4">Claude can already search open-access literature. Add publisher keys or an institutional proxy to reach paywalled full text.</p>` +
      `<div class="k14grp"><div class="k14sh"><div class="h">Publisher keys</div><div class="d">Every key is independent — add the ones you have</div></div>` +
      KEYS.map(([k, l, u, h]) => credField(F(k, l, {secret: true, mono: false, hint: kh(u, h)}), mf[k])).join("") + `</div>` +
      `<div class="k14grp"><div class="k14sh"><div class="h">Institutional proxy</div><div class="d">For content your library subscribes to</div></div>` +
      credField(F("ezproxy_url", "EZproxy URL", {mono: false, ph: "https://login.ezproxy.myuni.edu/login?url=", hint: "If you use your university VPN, you may already have access — try without a proxy first"}), mf.ezproxy_url) +
      credField(F("ezproxy_cookie", "Session cookie", {secret: true, mono: false, ph: "Paste session cookie value", hint: "Sign in to your library's EZproxy, then copy the ezproxy cookie value from your browser's developer tools"}), mf.ezproxy_cookie) +
      `<p class="k14fp k14fp4">Check your library's text and data mining policy. Dou Hua limits requests to one per second and identifies itself in every request.</p></div>`;
  } else {   // custom
    html = credField(F("name", "Name", {ph: "ENV_VAR_NAME", max: 128, dis: edit, hint: "Claude sees this as an environment variable with this name"}), edit ? cred.name : "") +
      credField(F("value", "Value", {secret: true, mono: false, ph: "Secret value"}), cred && cred.masked_preview);
  }
  const root = wrap(body, `<div class="k14form">${html}<p class="k14ferr" id="k14fe" hidden></p>` +
    `<div class="k14fb"><button type="button" class="k11btn ghost" id="k14fc">Cancel</button><button type="button" class="k11btn pri" id="k14fs" disabled>${edit ? "Update" : "Save"}</button></div></div>`);
  const box = root.querySelector(".k14form"), save = root.querySelector("#k14fs"), err = root.querySelector("#k14fe");
  const showAuth = () => { box.querySelectorAll("[data-auth]").forEach(d => { d.hidden = d.dataset.auth !== auth; d.querySelectorAll(".f").forEach(f => f.hidden = d.hidden); });
    const bh = prov === "azure" && box.querySelector('[data-f="buckets"] .k14fh'); if (bh) bh.textContent = auth === "connection_string" ? "Comma-separated. " + REACH_A : "Comma-separated. This list doesn’t limit access."; };
  showAuth();
  box.querySelectorAll(".h13seg button").forEach(b => b.onclick = () => { if (edit) return; auth = b.dataset.v; box.querySelectorAll(".h13seg button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); }); showAuth(); valid(); });
  let jsonErr = null;
  const valid = () => {
    if (prov === "gcp" && auth === "service_account_json"){   // check the pasted key as it's typed
      const r = fv(box, "service_account_json"), h = box.querySelector('[data-f="service_account_json"] [data-hint]'); jsonErr = null;
      if (r.real){ try { const j = JSON.parse(r.real); if (j.type !== "service_account") jsonErr = 'JSON must have type "service_account"'; else if (!j.project_id || !j.client_email || !j.private_key) jsonErr = "Missing required fields (project_id, client_email, private_key)";
          else h.innerHTML = `<span class="k14okj">${A("Check", 16)} ${e(j.project_id)} — ${e(j.client_email)}</span>`; } catch { jsonErr = "Invalid JSON"; } }
      if (jsonErr) h.innerHTML = `<span class="k14bad">${e(jsonErr)}</span>`;
      else if (!r.real) h.innerHTML = `From ${lnk("https://console.cloud.google.com/iam-admin/serviceaccounts", "IAM → Service Accounts")} → Keys → Add key → JSON`;
    }
    const nm = tv(box, "name"), has = k => fv(box, k).has;
    let okk = true;
    if (prov === "github" || prov === "nvidia" || prov === "openalex") okk = edit || has(prov === "github" ? "token" : prov === "nvidia" ? "value" : "api_key");
    else if (prov === "aws") okk = !!nm && (edit || has("access_key_id") || has("secret_access_key"));
    else if (prov === "gcp") okk = !!nm && (auth === "service_account_json" ? !jsonErr && has("service_account_json") : (edit ? !!fv(box, "access_key_id").real === !!fv(box, "secret_access_key").real : has("access_key_id") && has("secret_access_key")));
    else if (prov === "azure") okk = !!nm && (auth === "connection_string" ? edit || has("connection_string") : edit || (!!tv(box, "tenant_id") && !!tv(box, "client_id") && has("client_secret")));
    else if (prov === "modal") okk = edit || (has("token_id") && has("token_secret"));
    else if (prov === "literature") okk = edit || [...box.querySelectorAll(".f[data-f]")].some(f => has(f.dataset.f));
    else okk = edit || (!!nm && has("value"));
    save.disabled = !okk;
    const oav = root.querySelector("#k14oav"); if (oav) oav.disabled = !fv(box, "api_key").real;
  };
  wireField(box, valid);
  const ni = box.querySelector("#k14f_name"); if (ni && prov === "generic" && !edit) ni.addEventListener("input", () => { const p = ni.selectionStart; ni.value = ni.value.toUpperCase().replace(/[^A-Z0-9_]/g, ""); ni.setSelectionRange(p, p); valid(); });
  (box.querySelector("input:not([disabled]),textarea") || {}).focus?.();
  const epb = root.querySelector("#k14epb"); epb && (epb.onclick = () => { root.querySelector("#k14ep").hidden = true; root.querySelector("#k14epf").hidden = false; root.querySelector("#k14f_endpoint").focus(); });
  root.querySelector("#k14fc").onclick = credBack;
  const oav = root.querySelector("#k14oav");
  oav && (oav.onclick = async () => { const r = root.querySelector("#k14oar"); oav.disabled = true; oav.textContent = "Validating…"; r.className = ""; r.textContent = "";
    const x = await apost("/api/cred_openalex", {api_key: fv(box, "api_key").real}).catch(er => ({valid: null, message: String(er.message || er)}));
    oav.textContent = "Validate"; oav.disabled = false; r.className = x.valid === true ? "ok" : x.valid === false ? "bad" : ""; r.textContent = x.message || ""; });
  if (prov === "github" && !edit) ghProbe(root.querySelector("#k14ghp"), credBack);
  valid();
  save.onclick = async () => {
    const creds = {}, put = k => { const r = fv(box, k); if (r.real) creds[k] = r.real; else if (r.dirty && edit) creds[k] = null; };
    const list = k => tv(box, k).split(",").map(s => s.trim()).filter(Boolean);
    const b = edit ? {id: cred.id} : {provider: prov === "nvidia" ? "generic" : prov};
    if (prov === "github") put("token");
    else if (prov === "aws"){ put("access_key_id"); put("secret_access_key"); creds.endpoint = tv(box, "endpoint") || (edit && mf.endpoint ? null : undefined); Object.assign(b, {name: tv(box, "name"), region: tv(box, "region"), buckets: list("buckets"), credential_type: edit ? undefined : "access_key"}); }
    else if (prov === "gcp"){ if (auth === "service_account_json") put("service_account_json"); else { put("access_key_id"); put("secret_access_key"); creds.project_id = tv(box, "project_id") || (edit && mf.project_id ? null : undefined); }
      Object.assign(b, {name: tv(box, "name"), buckets: list("buckets"), credential_type: auth}); }
    else if (prov === "azure"){ if (auth === "connection_string") put("connection_string"); else { ["tenant_id", "client_id", "subscription_id"].forEach(k => { const v = tv(box, k); if (v) creds[k] = v; else if (edit && mf[k]) creds[k] = null; }); put("client_secret"); b.region = tv(box, "region"); }
      Object.assign(b, {name: tv(box, "name"), buckets: list("buckets"), credential_type: auth}); }
    else if (prov === "modal"){ put("token_id"); put("token_secret"); }
    else if (prov === "nvidia"){ if (!edit){ b.name = NV_KEY; b.description = "NVIDIA API key for BioNeMo NIM (image pulls and hosted NIM APIs)"; } const r = fv(box, "value"); if (r.real) b.value = r.real; }
    else if (prov === "openalex") put("api_key");
    else if (prov === "literature"){ box.querySelectorAll(".f[data-f]").forEach(f => { if (f.dataset.f !== "ezproxy_url") put(f.dataset.f); }); const u = tv(box, "ezproxy_url"); if (u) creds.ezproxy_url = u; else if (edit && mf.ezproxy_url) creds.ezproxy_url = null; }
    else { if (!edit) b.name = tv(box, "name"); const r = fv(box, "value"); if (r.real) b.value = r.real; }
    Object.keys(creds).forEach(k => creds[k] === undefined && delete creds[k]);
    b.credentials = creds;
    save.disabled = true; save.textContent = "Saving…"; err.hidden = true;
    try {
      await apost("/api/cred_save", b);
      box.querySelectorAll("input,textarea").forEach(i => i.value = "");
      if (prov === "modal"){ const m = await api("/api/modal").catch(() => ({})); if (!m.connected && await CS9.confirm("Enable Modal compute?", "Your Modal token is saved. Enable Modal compute to run GPU jobs on your Modal account.", "Enable", {cancel: "Not now"})) await apost("/api/modal_check", {}).catch(() => null); return openCustomize("credentials"); }
      credBack();
      if (!edit && CRED_MULTI.has(prov)) setTimeout(() => credOpen({type: "instances", provider: prov}), 0);
    } catch (x) { err.hidden = false; err.textContent = x.message || "Failed to save credential"; save.textContent = edit ? "Update" : "Save"; valid(); }
  };
}

async function ghProbe(el, onUsed){
  const d = await api("/api/cred_gh_probe").catch(() => null);
  if (!el || !document.contains(el) || !d) return;
  if (!d.found){
    if (d.reason === "already_configured") return;
    el.innerHTML = `<div class="k14gh0">No GitHub token detected on this machine (checked <code>gh auth token</code> and <code>git credential fill</code>). If you authenticate with SSH keys, run <code>gh auth login</code> once on this host and it’ll appear here — or paste a token below.</div>`;
    return;
  }
  const via = d.source === "gh" ? "gh auth token" : "git credential fill";
  el.innerHTML = `<div class="k14gh1"><div class="t">${A("GitBranch", 16)}Detected on this machine</div><div class="v"><span class="k14mono">${e(d.masked_preview)}</span>${d.login ? `<span class="s">· ${e(d.login)}</span>` : ""}<span class="s">· via <code>${via}</code></span></div>` +
    `<div class="n">Claude’s code gets this token as <code>$GITHUB_TOKEN</code> only when it asks and you approve. That code can push to any repository the token allows.</div><div class="k14ghe" hidden></div><div class="b">${btn("Use this credential", 'id="k14ghu"')}</div></div>`;
  const u = el.querySelector("#k14ghu");
  u.onclick = async () => { u.disabled = true; u.textContent = "Adding…";
    try { await apost("/api/cred_gh_use", {}); onUsed(); } catch (x) { const er = el.querySelector(".k14ghe"); er.hidden = false; er.textContent = x.message || "Failed to add host credential"; u.disabled = false; u.textContent = "Use this credential"; } };
}

function credInstances(body, prov, all){
  const mine = all.items.filter(x => x.provider === prov);
  if (!mine.length) return openCustomize("credentials");
  const root = wrap(body, `<div class="k14ib"><button type="button" class="k11btn pri" id="k14ia">${A("Add", 16)}Add</button></div>` +
    mine.map(x => `<div class="k14sv k14cu" role="button" tabindex="0" data-ed="${e(x.id)}"><div class="t2"><div class="t">${e(x.name)}</div>${x.masked_preview ? `<div class="k14mk">${e(x.masked_preview)}</div>` : ""}</div><button type="button" class="k14tr" data-del="${e(x.id)}" title="Delete" aria-label="Delete">${A("Trash", 16)}</button></div>`).join(""));
  root.querySelector("#k14ia").onclick = () => credOpen({type: "form", provider: prov});
  root.querySelectorAll("[data-ed]").forEach(r => r.onclick = () => { const x = mine.find(y => y.id === r.dataset.ed); x && credOpen({type: "edit", cred: x}); });
  root.querySelectorAll("[data-del]").forEach(b => b.onclick = ev => { ev.stopPropagation(); const x = mine.find(y => y.id === b.dataset.del); x && credDelete(x, () => openCustomize("credentials", {title: CRED_LAB[prov], cred: {type: "instances", provider: prov}}, true)); });
}

/* ---------------------------------------------------------------- Storage */
CZ_RENDER.storage = async body => {
  const ws = (typeof WS_PATH !== "undefined" && WS_PATH) || "";
  const root = wrap(body,
    `<section class="k11sec">${head("Data location", "Where Dou Hua keeps your conversations, outputs and memories on this Mac")}` +
      `<div class="k14loc"><div class="t">${e(ws)}</div><div class="d">default location</div></div>` +
      `<div class="k14loc"><div class="t">${e((ws.match(/^(\/Users\/[^/]+|[A-Za-z]:\/Users\/[^/]+)/) || ["~"])[0] + "/.claude-science")} ${chip("read only")}</div><div class="d">Claude Science's records, read in place and never changed</div></div></section>` +
    `<section class="k11sec">${head("Disk usage", "")}<div id="k14du" class="d">Scanning…</div></section>` +
    `<section class="k11sec">${head("Cloud storage", "Browse and manage bucket connections", btn("Go to Credentials", 'id="k14gocred"'))}` +
      `<div class="d" style="margin-top:12px;max-width:400px">No cloud storage configured. Claude Code uses the cloud command-line tools (aws, gcloud, gsutil) signed in on this Mac; sign in to one in the Credentials tab.</div></section>`);
  root.querySelector("#k14gocred").onclick = () => openCustomize("credentials");
  const poll = async () => {
    const r = await api("/api/disk").catch(() => null); const el = root.querySelector("#k14du"); if (!el || !document.contains(el)) return;
    if (!r){ setTimeout(poll, 3000); return; }
    const used = r.disk && r.free != null ? r.disk - r.free : null;
    el.className = "";
    el.innerHTML = (r.items || []).map(x => `<div class="k11li"><span class="p">${e(x.label)}</span><span class="d mono" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e(home(x.path))}</span><span class="t num">${x.bytes != null ? fs(x.bytes) + (x.pending ? " …" : "") : x.pending ? '<span class="d">Calculating…</span>' : "—"}</span></div>`).join("") +
      (used != null ? `<div class="k11meter"><div style="width:${Math.min(100, used / r.disk * 100).toFixed(1)}%"></div></div><div class="d">${fs(r.free)} free of ${fs(r.disk)} on this Mac</div>` : "") +
      (r.scanning ? `<div class="d" style="margin-top:6px">${r.at ? "Showing sizes measured " + agoS(r.at) + "; updating…" : "Large folders can take a minute or two to measure."}</div>`
                  : r.at ? `<div class="d" style="margin-top:6px">Measured ${agoS(r.at)}</div>` : "");
    if (r.scanning) setTimeout(poll, 1500);
  };
  poll();
};

/* ---------------------------------------------------------------- Usage */
const COL = {prose: "rgb(42,120,214)", tools: "rgb(40,170,120)", memory: "rgb(226,110,160)", review: "rgb(232,96,52)", other: "rgb(160,196,240)"};
const LAB = {prose: "Assistant prose", tools: "Tool calls", memory: "Memory extraction", review: "Reviewer", other: "Other auxiliary"};
let usageDays = 7;
CZ_RENDER.usage = async body => {
  const [acct, u] = await Promise.all([api("/api/account").catch(() => ({})), api("/api/tokens", {days: usageDays}).catch(() => null)]);
  const tot = (u && u.total) || 0;
  let a0 = 0; const R = 54, C = 2 * Math.PI * R;
  const arcs = (u ? u.cats : []).filter(c => c.tokens > 0).map(c => { const len = c.tokens / tot * C; const s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${COL[c.key]}" stroke-width="12" stroke-dasharray="${Math.max(0, len - 1.5)} ${C}" stroke-dashoffset="${-a0}" transform="rotate(-90 70 70)"/>`; a0 += len; return s; }).join("");
  const pct = (v, t = tot) => t ? (v / t * 100 >= 9.95 ? Math.round(v / t * 100) : (v / t * 100).toFixed(1)) + "%" : "0%";
  const mshort = m => String(m || "").replace(/^claude-/, "").replace(/-\d{8}$/, "");
  const plan = acct.plan || (acct.subscriptionType ? acct.subscriptionType[0].toUpperCase() + acct.subscriptionType.slice(1) : "");
  const sessRow = s => { const st = Object.values(s.cats).reduce((a, b) => a + b, 0) || 1;
    return `<button type="button" class="k14us" data-sid="${e(s.id)}"><div class="k14ust"><span class="p" title="${e(s.title)}">${e(s.title)}</span>${s.model ? chip(e(mshort(s.model))) : ""}<span class="k14ago">· ${ago(s.last)}</span><span class="sp"></span><span class="k14pt">${pct(s.cats.tools || 0, st)} tools</span><span class="k14chev">${A("CaretRight", 14)}</span></div>` +
      `<div class="k14bar2">${["prose", "tools", "other", "review", "memory"].filter(k => s.cats[k]).map(k => `<i style="flex:${s.cats[k]};background:${COL[k]}"></i>`).join("")}</div>` +
      `<div class="k14usd">${["prose", "tools", "other", "review", "memory"].filter(k => s.cats[k]).map(k => `<div class="k11lg"><i style="background:${COL[k]}"></i><span>${e(LAB[k])}</span><span class="sp"></span><span class="num">${num(s.cats[k])} · ${pct(s.cats[k], st)}</span></div>`).join("")}</div></button>`; };
  const root = wrap(body,
    `<section class="k11sec k14cr"><div class="k14lh"><h3>Usage credits</h3><span class="k14off" id="k14cr"></span></div>` +
      `<a class="k14ml" href="https://claude.ai/settings/usage" target="_blank" rel="noreferrer">Manage usage credits on claude.ai</a></section>` +
    `<section class="k11sec k14pl"><div class="k14lh"><h3>Plan limits</h3>${plan ? chip(e(plan)) : ""}<span class="sp"></span>` +
      `<button type="button" class="k14rf" id="k14rf" aria-label="Refresh usage" data-tip="Refresh usage">${A("ArrowClockwise", 16)}</button></div>` +
      `<div id="k14lims"></div>` +
      `<div class="k14plf"><a class="k14ml" href="https://claude.ai/settings/usage" target="_blank" rel="noreferrer">Manage on claude.ai</a><span class="sp"></span><span id="k14upd"></span></div></section>` +
    `<section class="k11sec"><div class="k11row c"><div class="tx"><div class="h">Where tokens go ${chip("Local estimate")}</div></div><div class="k11seg" id="k14days">${[[1, "24h"], [7, "7 days"], [30, "30 days"]].map(([d, l]) => `<button type="button" data-d="${d}" class="${d === usageDays ? "on" : ""}">${l}</button>`).join("")}</div></div>` +
      (u ? `<div class="k11donut"><svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--k11-track)" stroke-width="12"/>${arcs}</svg><div class="c"><b>${u.sessions}</b><span>sessions</span></div>
        <div class="lg">${u.cats.map(c => `<div class="k11lg"><i style="background:${COL[c.key]}"></i><span>${e(c.label)}${c.key === "prose" || c.key === "tools" ? ` ${chip("est")}` : ""}</span><span class="sp"></span><span class="num">${pct(c.tokens)}</span></div>`).join("")}<div class="d" style="margin-top:6px">${num(tot)} tokens from this app's Claude Code transcripts</div></div></div>` : `<div class="d">No usage found.</div>`) + `</section>` +
    `<section class="k11sec k14bys"><div class="k11row c"><div class="tx"><div class="h">By session</div></div><span class="d">last ${usageDays === 1 ? "24 hours" : usageDays + " days"} · click a row for detail</span></div>` +
      (u && u.by_session.length ? u.by_session.slice(0, 30).map(sessRow).join("") : `<div class="d">Nothing in this period.</div>`) + `</section>` +
    `<div class="k14note">The prose / tool-call split is an estimate: each reply reports one billed total, split here by the kind of content it holds. Background runs (memory extraction, reviews) are counted on their own. Token counts include cached input.</div>`);
  const lims = (d, busy) => {
    const box = root.querySelector("#k14lims"); if (!box) return;
    const w = d.windows || {};
    const rows = [["five_hour", "Current session"], ["seven_day", "Weekly — all models"], ["seven_day_opus", "Weekly — Opus"], ["seven_day_sonnet", "Weekly — Sonnet"]].filter(([k]) => w[k]);
    box.innerHTML = rows.length ? rows.map(([k, l]) => { const x = w[k]; const p = x.utilization != null ? Math.round(x.utilization * 100) : (x.status === "rejected" ? 100 : 0);
      return `<div class="k14lim"><div class="k14lt"><span class="n">${l}</span><span class="v">${p}%${x.resets_at ? " · resets in " + resetIn(x.resets_at) : ""}</span></div><div class="k14trk${x.status === "rejected" ? " full" : ""}"><i style="width:${Math.min(100, p)}%"></i></div></div>`; }).join("")
      : `<div class="d k14lw">${busy ? "Checking your plan's limits…" : d.error ? e(d.error) : "No limits read yet. Click refresh to check."}</div>`;
    const cr = root.querySelector("#k14cr"); if (cr) cr.textContent = d.overage ? (/^allowed/.test(d.overage) ? "On" : "Off") : "";
    upd = d.at || 0; tick();
  };
  let upd = 0; const tick = () => { const u = root.querySelector("#k14upd"); if (!u || !document.body.contains(u)) return clearInterval(tm); u.textContent = upd ? "Updated " + agoS(upd) : ""; };
  const tm = setInterval(tick, 5000);
  const refresh = async () => { const b = root.querySelector("#k14rf"); b.classList.add("spin"); b.disabled = true;
    try { const d = await apost("/api/limits_refresh", {}); lims(d); window.SDLimits?.set(d); } catch (er) { lims({error: String(er.message || er)}); } finally { b.classList.remove("spin"); b.disabled = false; } };
  root.querySelector("#k14rf").onclick = refresh;
  api("/api/limits").then(d => { if (!d.windows || Date.now() / 1000 - (d.at || 0) > 60) { lims(d, true); refresh(); } else lims(d); }).catch(() => lims({}));
  root.querySelector("#k14days").onclick = ev => { const b = ev.target.closest("[data-d]"); if (!b) return; usageDays = +b.dataset.d; CZ_RENDER.usage(body); };
  root.querySelectorAll(".k14us").forEach(b => b.onclick = () => { b.classList.toggle("open"); b.setAttribute("aria-expanded", b.classList.contains("open")); });
};
})();

// ---- usage meter beside the gear (5-hour window, 7-day window, this conversation's context), like Claude Code's status line
(() => {
  const E = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const resetIn = t => { const s = Math.max(0, t - Date.now() / 1000); if (s >= 86400) { const d = Math.floor(s / 86400); return d + " day" + (d === 1 ? "" : "s"); } const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} hr ${m} min` : `${Math.max(1, m)} min`; };
  const agoS = t => { const s = Math.max(0, Math.round(Date.now() / 1000 - t)); return s < 60 ? s + "s ago" : s < 3600 ? Math.floor(s / 60) + "m ago" : s < 86400 ? Math.floor(s / 3600) + "h ago" : Math.floor(s / 86400) + "d ago"; };
  const kfmt = n => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + "M" : n >= 1000 ? Math.round(n / 1000) + "k" : String(n);
  const lvl = p => p >= 95 ? " hi" : p >= 80 ? " warn" : "";
  let LIM = {}, CTX = {}, ctxKey = null;
  const pctOf = w => w ? (w.utilization != null ? Math.round(w.utilization * 100) : (w.status === "rejected" ? 100 : null)) : null;
  function el() {
    let b = document.getElementById("sdlim");
    const foot = document.querySelector(".sidebar .sfoot"); if (!foot) return null;
    if (!b) {
      b = document.createElement("button"); b.type = "button"; b.id = "sdlim"; b.className = "sdlim"; b.setAttribute("aria-label", "Usage");
      const gear = foot.querySelector("#settings"); (gear ? gear.nextSibling : null) ? foot.insertBefore(b, gear.nextSibling) : foot.appendChild(b);
      b.onclick = () => { if (typeof openCustomize === "function") openCustomize("usage"); };
      const card = document.createElement("div"); card.id = "sdlimc"; card.className = "sdlimc"; document.body.appendChild(card);
      b.onmouseenter = () => { renderCard(); const r = b.getBoundingClientRect(); card.style.left = Math.max(8, r.left - 40) + "px"; card.style.bottom = (innerHeight - r.top + 8) + "px"; card.classList.add("on"); };
      b.onmouseleave = () => card.classList.remove("on");
    }
    return b;
  }
  function render() {
    const b = el(); if (!b) return;
    const w = LIM.windows || {};
    const g = (lab, p) => p == null ? "" : `<span class="g${lvl(p)}"><span class="l">${lab}</span><span class="b"><i style="width:${Math.min(100, p)}%"></i></span><span class="p">${p}%</span></span>`;
    const c = CTX && CTX.window ? Math.round(Math.min(100, CTX.used / CTX.window * 100)) : null;
    const R = 6, C = 2 * Math.PI * R;
    const ring = c == null ? "" : `<span class="g c${lvl(c)}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="${R}" fill="none" class="t" stroke-width="2.5"/><circle cx="8" cy="8" r="${R}" fill="none" class="f" stroke-width="2.5" stroke-dasharray="${C * c / 100} ${C}" transform="rotate(-90 8 8)"/></svg><span class="p">${c}%</span></span>`;
    const five = pctOf(w.five_hour), seven = pctOf(w.seven_day);
    b.innerHTML = g("5h", five) + g("7d", seven) + ring;
    b.hidden = five == null && seven == null && c == null;
    if (document.getElementById("sdlimc")?.classList.contains("on")) renderCard();
  }
  function renderCard() {
    const card = document.getElementById("sdlimc"); if (!card) return;
    const w = LIM.windows || {};
    const row = (l, x) => { const p = pctOf(x); return p == null ? "" : `<div class="r"><span class="n">${l}</span><span class="v">${p}%${x.resets_at ? " · resets in " + resetIn(x.resets_at) : ""}</span></div><div class="trk${lvl(p)}"><i style="width:${Math.min(100, p)}%"></i></div>`; };
    const c = CTX && CTX.window ? Math.min(100, CTX.used / CTX.window * 100) : null;
    card.innerHTML = `<div class="h">Plan limits</div>` + (row("Current session", w.five_hour) + row("Weekly — all models", w.seven_day) || `<div class="d">Not read yet.</div>`) +
      (c != null ? `<div class="h2">Context in this conversation</div><div class="r"><span class="n">${kfmt(CTX.used)} of ${kfmt(CTX.window)} tokens</span><span class="v">${c < 1 && c > 0 ? "<1" : Math.round(c)}% used</span></div><div class="trk${lvl(c)}"><i style="width:${c}%"></i></div>` +
        `<div class="d">Claude Code compacts the conversation automatically when it gets close to full, so you can keep going.</div>` : "") +
      `<div class="f">${LIM.at ? "Updated " + agoS(LIM.at) : ""}<span>Click for details</span></div>`;
  }
  async function pollLimits(auto) { try { LIM = await api("/api/limits", auto ? {auto: 1} : {}); } catch (e) {} render(); }
  async function pollCtx() {
    const hm = location.hash.match(/^#\/s\/([^/?&]+)/); const key = hm ? decodeURIComponent(hm[1]) : null;
    if (key !== ctxKey) { ctxKey = key; CTX = {}; }
    if (key) { try { CTX = await api("/api/context", {key}); } catch (e) { CTX = {}; } }
    render();
  }
  window.SDLimits = { set: d => { LIM = d || {}; render(); }, poll: () => { pollLimits(); pollCtx(); } };
  const start = () => { pollLimits(true); pollCtx(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else setTimeout(start, 300);
  addEventListener("hashchange", () => setTimeout(pollCtx, 400));
  addEventListener("focus", () => { pollLimits(true); pollCtx(); });
  setInterval(() => { if (!document.hidden) { pollLimits(true); pollCtx(); } }, 60000);
  setInterval(() => { if (!document.hidden && document.getElementById("sdlimc")?.classList.contains("on")) renderCard(); }, 5000);
  if (typeof consumeRun === "function") {
    const cr0 = consumeRun;
    consumeRun = async function (...a) { try { return await cr0.apply(this, a); } finally { setTimeout(() => window.SDLimits.poll(), 800); } };
  }
})();

// ---- file paths in replies: shown in full, click to show the file in Finder / File Explorer
(() => {
  const RX = /^(?:~\/|\/(?:Users|home|Volumes|private|tmp|mnt)\/|[A-Za-z]:\/|\.?\/?outputs\/)[^<>\n`*?|"]*[^\s<>\n`*?|"]$/;
  const full = t => { t = t.trim(); if (/^\.?\/?outputs\//.test(t)) return (typeof WS_PATH === "string" ? WS_PATH : "") + "/" + t.replace(/^\.?\//, ""); return t; };
  const FILE = /^[\w][\w.\-]*\.[A-Za-z0-9]{1,6}$/;
  const near = (a, b) => { let x = b; for (let i = 0; i < 5 && x; i++) { x = x.parentElement; if (x && x.contains(a)) return true; } return false; };
  function mark(root) {
    (root.querySelectorAll ? root.querySelectorAll("code:not(.sdp)") : []).forEach(c => {
      if (c.closest("pre,textarea,[contenteditable],.sdlimc")) return;
      const t = (c.textContent || "").trim();
      if (FILE.test(t)) {       // a bare file name listed under a folder named just before it in the same reply
        const all = [...document.querySelectorAll("code.sdp")].filter(d => d.dataset.p.endsWith("/") && (d.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) && near(d, c));
        const d = all[all.length - 1];
        if (d) { const p = d.dataset.p + t; c.classList.add("sdp"); c.dataset.p = p; c.title = p + "\nClick to show in Finder"; }
        return;
      }
      if (t.length < 4 || t.length > 500 || !RX.test(t) || /\s-{1,2}\w/.test(t)) return;
      const p = full(t);
      c.classList.add("sdp"); c.dataset.p = p; c.title = p + "\nClick to show in Finder";
      if (p !== t) c.textContent = p;
    });
  }
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.tagName === "CODE") mark(n.parentElement || n); else mark(n); } })
    .observe(document.documentElement, {childList: true, subtree: true});
  document.addEventListener("DOMContentLoaded", () => mark(document));
  document.addEventListener("click", async e => {
    const c = e.target.closest && e.target.closest("code.sdp"); if (!c || getSelection().toString()) return;
    e.preventDefault(); e.stopPropagation();
    try { await apost("/api/reveal", {path: c.dataset.p}); }
    catch (er) { c.classList.add("miss"); c.title = c.dataset.p + "\nNot found on this computer"; setTimeout(() => c.classList.remove("miss"), 1500); }
  }, true);
})();
