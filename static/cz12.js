/* Dou Hua — v12: Settings → General laid out as Claude Science's (Account, Model, Notifications,
   Licensing, Appearance, Contact email, About, Diagnostics), the "Access previously saved work" dialog,
   tooltips on the window's icon buttons, composer labels, "Where you left off", notifications when a
   session finishes, System theme and response font, and the [ shortcut for the sidebar. */
(function(){
"use strict";
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
const A = (n, sz = 20, o) => (typeof aic === "function" ? aic(n, sz, o) : "");
const sw = (on, attrs = "") => `<button type="button" role="switch" aria-checked="${!!on}" class="k11sw ${on ? "on" : ""}" ${attrs}><i></i></button>`;
const row = (t, d, right = "", cls = "") => `<div class="k11row ${cls}"><div class="tx"><div class="t">${t}</div>${d ? `<div class="d">${d}</div>` : ""}</div>${right}</div>`;
const sec = (title, inner) => `<section class="k11sec"><div class="h k12h">${title}</div>${inner}</section>`;
const btn = (t, attrs = "") => `<button type="button" class="k11btn" ${attrs}>${t}</button>`;
const caret = `<svg width="14" height="14" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="m213.66 101.66-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z"/></svg>`;
const ALLM = () => (typeof MODELS !== "undefined" ? MODELS : []).concat(typeof MORE_MODELS !== "undefined" ? MORE_MODELS : []);
const mname = id => (ALLM().find(m => m[0] === id) || [id, id || "Default"])[1];
const ago = ms => {
  if (!ms) return "";
  const s = (Date.now() - ms) / 1000;
  if (s < 90) return "just now";
  const u = [[60, "minute"], [3600, "hour"], [86400, "day"], [2592000, "month"], [31536000, "year"]];
  let k = 0; while (k + 1 < u.length && s >= u[k + 1][0]) k++;
  const n = Math.max(1, Math.round(s / u[k][0])); return `${n} ${u[k][1]}${n === 1 ? "" : "s"} ago`;
};
const save = p => { if (typeof UISET === "object") Object.assign(UISET, p); return apost("/api/ui", p).catch(() => {}); };

/* ---------------------------------------------------------------- theme and response font */
const mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
function themePref(){ return localStorage.getItem("csv.theme") || "system"; }
function applyTheme(){
  const p = themePref(), m = p === "system" ? (mq && mq.matches ? "dark" : "light") : p;
  document.documentElement.dataset.mode = m; localStorage.setItem("csv.mode", m);
}
if (mq) mq.addEventListener("change", () => { if (themePref() === "system") applyTheme(); });
// setTheme (the old light/dark switch) now records the choice; "system" follows macOS
setTheme = function(m){ localStorage.setItem("csv.theme", m); applyTheme(); };
if (!localStorage.getItem("csv.theme")) localStorage.setItem("csv.theme", "system");
applyTheme();
function fontPref(){ const f = localStorage.getItem("csv.font") || "sans"; return f === "system" || f === "serif" ? f : "sans"; }
function applyFont12(){
  const f = fontPref(), h = document.documentElement;
  h.classList.toggle("k11sysfont", f === "system"); h.classList.toggle("k12serif", f === "serif");
}
applyFont12();

/* ---------------------------------------------------------------- small pickers (Claude Science's combobox look) */
function pick(anchor, opts, cur, onPick, {search = false, width} = {}){
  const draw = q => opts.filter(o => !q || (o.t + " " + (o.sub || "")).toLowerCase().includes(q)).map(o =>
    `<div class="mi k12opt${o.v === cur ? " on" : ""}" data-k="${e(o.v)}"><span class="tx"><span>${e(o.t)}</span>${o.sub ? `<span class="s">${e(o.sub)}</span>` : ""}</span>${o.v === cur ? `<span class="chk">${A("Check", 20)}</span>` : ""}</div>` +
    (o.sepAfter ? '<div class="sep"></div>' : "")).join("") || `<div class="k12none">No matches</div>`;
  const m = CS9.menuOpen(anchor, (search ? `<div class="k12srch"><input placeholder="Search models…" aria-label="Search models"></div>` : "") + `<div class="k12opts">${draw("")}</div>`,
    {align: "right", width: width || Math.max(anchor.getBoundingClientRect().width, 220), cls: "k12pick", onClick: k => onPick(k)});
  const inp = m.querySelector(".k12srch input");
  if (inp){ setTimeout(() => inp.focus(), 20); inp.addEventListener("input", () => { m.querySelector(".k12opts").innerHTML = draw(inp.value.trim().toLowerCase()); }); inp.addEventListener("mousedown", ev => ev.stopPropagation()); }
  return m;
}
const modelOpts = () => {
  const main = (typeof MODELS !== "undefined" ? MODELS : []).map((m, i, a) => ({v: m[0], t: m[1], sub: m[2], sepAfter: i === a.length - 1}));
  return main.concat((typeof MORE_MODELS !== "undefined" ? MORE_MODELS : []).map(m => ({v: m[0], t: m[1]})));
};

/* About → Check for updates. There is no update server: the check looks for a newer "Dou Hua vX.Y.Z.zip"
   saved on this Mac (Downloads, Desktop, Documents), which is how new versions reach people. */
let UPD = (() => { try { return JSON.parse(localStorage.getItem("csv.upd") || "null"); } catch (_) { return null; } })();
const lastChecked = () => {
  if (!UPD || !UPD.checked_at) return "Not checked yet";
  const m = Math.floor((Date.now() - UPD.checked_at) / 60000);
  return "Last checked " + (m < 1 ? "just now" : m < 60 ? m + "m ago" : m < 1440 ? Math.floor(m / 60) + "h ago" : Math.floor(m / 1440) + "d ago");
};
const updMsg = () => !UPD ? "" : UPD.latest
  ? (window.IS_MAC === false
    ? `Dou Hua ${e(UPD.latest)} is saved in ${e((UPD.path || "").split(/[\\/]/).slice(-2, -1)[0] || "this PC")}. Close this window, unzip it, and put its “Dou Hua” folder in place of the old one; your work stays.`
    : `Dou Hua ${e(UPD.latest)} is saved in ${e((UPD.path || "").split("/").slice(-2, -1)[0] || "this Mac")}. Quit this app, open that zip, and put the new app in place of this one.`)
  : "You're up to date.";
async function checkUpdates(){
  const r = await api("/api/update_check").catch(() => null);
  if (r){ UPD = r; try { localStorage.setItem("csv.upd", JSON.stringify(r)); } catch (_) {} }
  return r;
}
/* ---------------------------------------------------------------- Settings → General */
CZ_RENDER.general = async body => {
  const [a, ui] = await Promise.all([CS9.accountInfo(true), api("/api/ui").catch(() => ({}))]);
  if (typeof UISET === "object") Object.assign(UISET, ui);
  const U = typeof UISET === "object" ? UISET : ui;
  const dm = U.default_model || "claude-sonnet-5-5";
  const de = (U.effort_by_model || {})[dm] || U.default_effort || "high";
  const ver = typeof APP_VERSION !== "undefined" && APP_VERSION ? APP_VERSION : "";
  const intent = U.use_intent === "noncommercial" ? "noncommercial" : "commercial";
  const font = fontPref(), theme = themePref();
  const FONTS = {serif: "Anthropic Serif", sans: "Anthropic Sans", system: "System"}, THEMES = {system: "System", light: "Light", dark: "Dark"};
  const modelChip = (id, k) => `<span class="k12chipsel${id ? "" : " none"}"><button type="button" class="k12cs" role="combobox" aria-label="Model: ${e(id ? mname(id) : "Default")}" data-pk="${k}">${e(id ? mname(id) : "Select a model")}</button>${id ? `<button type="button" class="k12cx" data-clear="${k}" aria-label="Clear selection">${A("X", 16)}</button>` : ""}</span>`;
  const acctRows = a.loggedIn
    ? row(e(a.email || "Signed in"), `${a.plan ? e(a.plan) + " plan" : "Claude Code"}<span class="k12dot">·</span><a class="k12link" href="https://claude.ai/settings/billing" target="_blank" rel="noopener">Manage billing${A("ArrowUpRight", 14)}</a>`,
        btn(`${A("Logout", 16)}Sign out`, 'id="k12out"')) +
      row("Organization", e(a.orgName || ""), a.orgId ? `<button type="button" class="k12id" id="k12id" aria-label="Copy organization ID ${e(a.orgId)}" data-tip="Copy">${e(a.orgId)}</button>` : "")
    : row("Not signed in", "Sign in to Claude Code to ask Claude and run analyses from this app.", btn(`${A("UserCircle", 16)}Sign in`, 'id="k12in"'));
  const contact = (U.contact_email || "").trim();
  // Claude Science's four states: Shared / Declined / Removed / Not set
  const cstate = contact ? "Shared" : U.contact_email_removed ? "Removed" : U.contact_decision === "declined" ? "Declined" : U.contact_decision === "revoked" ? "Removed" : "Not set";
  const root = (() => { body.innerHTML = `<div class="k11 k12">${
    sec("Account", acctRows +
      row("Access previously saved Claude Science work on this computer", "Access Claude Science projects, sessions, and artifacts that were previously saved on this computer under other sign-ins.", btn("Review", 'id="k12rev"'))) +
    sec("Model",
      row("Default model", "Set as your default for new sessions. Reasoning effort is set for each model from the same menu.",
        `<button type="button" class="k12combo" id="k12dm"><span>${e(mname(dm))}</span><span class="k12eff">· ${e(typeof effortName === "function" ? effortName(de) : de)}</span>${caret}</button>`) +
      row("Subagent model", "Model used by subagents when delegation is on.", modelChip(U.subagent_model, "subagent_model")) +
      row("Reviewer model", "Used for background review when work completes.", modelChip(U.reviewer_model, "reviewer_model")) +
      row("Switch models when a message is flagged", "When a safety filter pauses a session, retry it right away on a model that can continue.", sw(U.flag_switch !== false, 'data-b="flag_switch" aria-label="Switch models when a message is flagged"'))) +
    sec("Notifications",
      row("In-app", "Show a notification when a session finishes or needs your input.", sw(U.notif_inapp !== false, 'data-b="notif_inapp" aria-label="In-app notifications"')) +
      row("Sound", "Play a chime with each notification.", sw(U.notif_sound !== false, 'data-b="notif_sound" aria-label="Sound notifications"')) +
      row("Desktop", "Send a system notification.", sw(U.notif_desktop !== false, 'data-b="notif_desktop" aria-label="Desktop notifications"'))) +
    sec("Licensing",
      row("Use intent", "Selects which license notice you see for skills that restrict non-commercial use.") +
      `<div class="k12radios" role="radiogroup" aria-label="Use intent">${[["commercial", "Commercial use (default)", "Resources restricted to non-commercial use will ask you to confirm a commercial license before loading."],
        ["noncommercial", "Non-commercial use", "Declare that your use is non-commercial (academic, personal, or other non-commercial purposes)."]].map(([v, t, d]) =>
        `<button type="button" role="radio" aria-checked="${intent === v}" class="k12radio${intent === v ? " on" : ""}" data-intent="${v}"><span class="rd"></span><span class="tx"><span class="t">${t}</span><span class="d">${d}</span></span></button>`).join("")}</div>`) +
    sec("Appearance",
      row("Response font", "", `<button type="button" class="k12combo" id="k12font"><span>${FONTS[font]}</span>${caret}</button>`, "c") +
      row("Theme", "", `<button type="button" class="k12combo" id="k12theme"><span>${THEMES[theme] || "System"}</span>${caret}</button>`, "c") +
      row("Pinned sessions are visible across projects", "", sw(U.pinned_across !== false, 'data-b="pinned_across" aria-label="Pinned sessions are visible across projects"'), "c") +
      row("Show hidden sessions", "Sessions hidden in Claude Science, and ones you deleted in this app.", sw(!!($("#hidden") || {}).checked, 'id="k12hid" aria-label="Show hidden sessions"'), "c")) +
    sec("Contact email",
      row(`${cstate}${contact ? `<span class="k12em">${e(contact)}</span>` : ""}`,
          (contact ? "Shared" : "When allowed, shared") + " with research data services that ask for a contact email (such as those run by NCBI, EBI, and OurResearch) on requests made on your behalf.",
          `<span class="k12btns">${btn(contact ? "Change" : "Set", 'id="k12ce" aria-expanded="false"')}${contact || cstate === "Declined" ? btn("Remove", 'id="k12cr"') : ""}</span>`, "top wide k12ct") +
      `<div class="k12ced" id="k12ced" hidden><p class="nt">${e(CONTACT_NOTICE)}</p>
        <input type="email" class="k12inp" id="k12cem" placeholder="you@example.com" value="" autocomplete="email" aria-label="Contact email">
        <div class="err" id="k12cerr" hidden></div>
        <div><button type="button" class="k11btn pri" id="k12csave" disabled>Agree &amp; save</button></div></div>`) +
    sec("About",
      `<div class="k12about2"><div class="k12abrow"><div class="tx"><div class="t">Dou Hua <span>${e(ver)}</span></div><div class="d" id="k12lc">${e(lastChecked())}</div></div>` +
        btn(`${A("ArrowClockwise", 16)}Check for updates`, 'id="k12upd"') + `</div>` +
        `<div class="k12ups" id="k12ups">${updMsg()}</div>` +
        `<span class="k12ups"><a href="#" class="k12tr" id="k12tr">Trouble updating?</a></span>` +
      `<div class="k12links"><a href="#" id="k12lic">Third-Party Licenses</a><a href="#" id="k12chg">View changelog${A("ArrowUpRight", 14)}</a></div></div>`) +
    sec("Diagnostics",
      row("Download logs", "Downloads this app’s log for sharing when something goes wrong: start-up messages and errors, with file paths from this Mac. Conversations, searches and your saved credentials aren’t in it. Review it before sharing.",
        `<a class="k11btn" href="/api/logs" download="science-desk.log">${A("Download", 16)}Download logs</a>`))
  }</div>`; return body.firstElementChild; })();
  const rerender = () => CZ_RENDER.general(body);
  const $r = s => root.querySelector(s);
  $r("#k12out") && ($r("#k12out").onclick = () => CS9.signOut ? CS9.signOut() : null);
  $r("#k12in") && ($r("#k12in").onclick = () => CS9.signIn && CS9.signIn());
  $r("#k12id") && ($r("#k12id").onclick = ev => { navigator.clipboard && navigator.clipboard.writeText(a.orgId); const b = ev.currentTarget; b.dataset.tip = "Copied"; });
  $r("#k12rev").onclick = () => reviewDialog();
  const showUpd = () => { $r("#k12lc").textContent = lastChecked(); $r("#k12ups").innerHTML = updMsg(); };
  $r("#k12upd").onclick = async ev => { const b = ev.currentTarget; b.disabled = true; await checkUpdates(); b.disabled = false; showUpd(); };
  $r("#k12tr").onclick = ev => { ev.preventDefault(); typeof CS9 === "object" && CS9.help ? CS9.help("update") : null; };
  if (!UPD || Date.now() - UPD.checked_at > 6 * 3600e3) checkUpdates().then(() => root.isConnected && showUpd());
  $r("#k12dm").onclick = ev => {
    const items = [...(typeof MODELS !== "undefined" ? MODELS : []).map(m => ({t: m[1], sub: m[2], check: dm === m[0], fn: () => { save({default_model: m[0]}); rerender(); syncC(); }})), "-",
      {t: "Reasoning effort", r: typeof effortName === "function" ? effortName(de) : de, kids: () => [
        {note: "Higher effort means more thorough responses, but takes longer and uses your limits faster."},
        ...(typeof EFFORTS !== "undefined" ? EFFORTS : []).map(x => ({t: x[1], badge: x[2], check: de === x[0], fn: () => { save({effort_by_model: Object.assign({}, U.effort_by_model || {}, {[dm]: x[0]})}); rerender(); syncC(); }}))]},
      "-", {t: "More models", kids: () => (typeof MORE_MODELS !== "undefined" ? MORE_MODELS : []).map(m => ({t: m[1], check: dm === m[0], fn: () => { save({default_model: m[0]}); rerender(); syncC(); }}))}];
    csMenu(ev.currentTarget, items, {align: "right"});
  };
  root.querySelectorAll("[data-pk]").forEach(b => b.onclick = ev => { const k = b.dataset.pk; pick(ev.currentTarget, modelOpts(), U[k], v => { save({[k]: v}); rerender(); }, {search: true, width: 260}); });
  root.querySelectorAll("[data-clear]").forEach(b => b.onclick = () => { save({[b.dataset.clear]: ""}); rerender(); });
  root.querySelectorAll("[data-b]").forEach(b => b.onclick = () => {
    const k = b.dataset.b, v = b.getAttribute("aria-checked") !== "true"; save({[k]: v});
    b.classList.toggle("on", v); b.setAttribute("aria-checked", v);
    if (k === "pinned_across" && typeof loadSessions === "function") loadSessions(true);
    if (k === "notif_desktop" && v) desktopNotify("Dou Hua", "Desktop notifications are on.", null, true);
  });
  root.querySelectorAll("[data-intent]").forEach(b => b.onclick = () => { save({use_intent: b.dataset.intent}); rerender(); });
  $r("#k12font").onclick = ev => pick(ev.currentTarget, Object.entries(FONTS).map(([v, t]) => ({v, t})), font, v => { localStorage.setItem("csv.font", v); applyFont12(); rerender(); });
  $r("#k12theme").onclick = ev => pick(ev.currentTarget, Object.entries(THEMES).map(([v, t]) => ({v, t})), theme, v => { setTheme(v); rerender(); });
  $r("#k12hid").onclick = () => { const h = $("#hidden"); if (h){ h.checked = !h.checked; loadSessions(true); } rerender(); };
  {  // Change / Set opens the editor in place, as in Claude Science; "Agree & save" stores it, Remove takes it off at once
    const ed = $r("#k12ced"), inp = $r("#k12cem"), sv = $r("#k12csave"), er = $r("#k12cerr"), ch = $r("#k12ce");
    const valid = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    const upd = () => { sv.disabled = !valid(inp.value.trim()); };
    ch.onclick = () => { const open = ed.hidden; ed.hidden = !open; ch.setAttribute("aria-expanded", String(open)); er.hidden = true; if (open){ upd(); setTimeout(() => inp.focus(), 20); } };
    inp.addEventListener("input", upd);
    inp.addEventListener("keydown", ev => { if (ev.key === "Enter" && !sv.disabled) sv.click(); });
    sv.onclick = async () => {
      sv.disabled = true;
      const r = await save({contact_email: inp.value.trim(), contact_email_removed: false}).catch(x => ({error: String(x.message || x)}));
      if (r && r.error){ er.hidden = false; er.textContent = r.error; upd(); return; }
      rerender();
    };
    $r("#k12cr") && ($r("#k12cr").onclick = () => { save({contact_email: "", contact_email_removed: true}).then(rerender); });
  }
  $r("#k12lic").onclick = ev => { ev.preventDefault(); licensesDialog(); };
  $r("#k12chg").onclick = ev => { ev.preventDefault(); changelogDialog(); };
};
function syncC(){ if (typeof syncComposer === "function") try { syncComposer(); } catch (x) {} }

// what an address is used for here (Claude Science shows its own version of this before you agree)
const CONTACT_NOTICE = `Some research data services (such as those run by NCBI, EBI, and OurResearch) ask for a contact email on API requests so they can reach out about problematic traffic. Dou Hua can give Claude one to send on your behalf — whether the request comes from built-in tools or from code Claude writes for you.

If you provide an address:
- It is saved on this Mac, in Dou Hua's settings.
- It is used as the contact parameter on requests to such services.
- It becomes part of the Claude session's context.
- You can change it at any time; a changed address applies from your next message.
- You can remove it at any time in Settings; after removal it isn't given to Claude in new messages.

If you don't set one, these services are used without an email where possible.`;
function contactDialog(cur, onSave){
  const d = CS9.dialog("Contact email", `<div class="pd12"><label class="lab" for="k12cem">Email</label><input id="k12cem" class="inp" type="email" value="${e(cur)}" placeholder="name@university.edu">
    <p class="hint">Shared with research data services that ask for a contact email (such as those run by NCBI, EBI, and OurResearch) on requests made on your behalf.</p></div>
    <div class="pd12-foot"><button class="cs9-btn" data-no>Cancel</button><button class="cs9-btn primary" data-yes>Save</button></div>`, {width: 440});
  const i = d.querySelector("#k12cem"), y = d.querySelector("[data-yes]");
  const ok = () => { y.disabled = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()); }; i.addEventListener("input", ok); ok(); setTimeout(() => i.focus(), 20);
  d.querySelector("[data-no]").onclick = () => d.remove();
  y.onclick = () => { d.remove(); onSave(i.value.trim()); };
}
function licensesDialog(){
  const L = [["marked", "MIT", "Markdown"], ["DOMPurify", "Apache-2.0 / MPL-2.0", "HTML sanitizing"], ["highlight.js", "BSD-3-Clause", "Code highlighting"],
    ["mammoth", "BSD-2-Clause", "Word documents"], ["SheetJS (xlsx)", "Apache-2.0", "Spreadsheets"], ["pdf.js", "Apache-2.0", "PDF preview"],
    ["unified-latex", "MIT", "LaTeX preview"], ["Anthropic Sans, Anthropic Serif and icons", "Copied from the Claude Science install on this Mac", "Fonts and icons"]];
  CS9.dialog("Third-Party Licenses", `<div class="k12lic">${L.map(([n, l, w]) => `<div class="r"><span class="n">${e(n)}</span><span class="w">${e(w)}</span><span class="l">${e(l)}</span></div>`).join("")}</div>`, {width: 520});
}
async function changelogDialog(){
  const r = await api("/api/changelog").catch(() => ({text: ""}));
  const md = r.text || "No changelog in this copy of the app.";
  const html = window.marked ? (window.DOMPurify ? DOMPurify.sanitize(marked.parse(md)) : e(md)) : `<pre>${e(md)}</pre>`;
  CS9.dialog("Changelog", `<div class="k12md">${html}</div>`, {width: 640});
}

/* ---------------------------------------------------------------- Claude Science's large dialog (22px title, 520 wide) */
function bigDialog(title, body, {width = 520} = {}){
  const s = document.createElement("div"); s.className = "cs9-scrim";
  s.innerHTML = `<div class="dlg12" role="dialog" aria-modal="true" aria-label="${e(title)}" style="width:${width}px"><div class="hd"><h2>${e(title)}</h2><button type="button" class="x" data-x aria-label="Close">${A("X", 20)}</button></div>${body}</div>`;
  document.body.appendChild(s);
  const close = () => { s.remove(); document.removeEventListener("keydown", kd, true); };
  const kd = ev => { if (ev.key === "Escape"){ ev.stopPropagation(); close(); } };
  s.addEventListener("mousedown", ev => { if (ev.target === s) close(); });
  s.querySelector("[data-x]").onclick = close; document.addEventListener("keydown", kd, true);
  s.close = close;
  return s;
}
CS9.bigDialog = bigDialog;

/* ---------------------------------------------------------------- Access previously saved work on this computer */
async function reviewDialog(){
  const r = await api("/api/earlier_work").catch(() => ({folders: []}));
  const cur = r.current, viewing = S.org;
  // other sign-ins' folders, as Claude Science lists them; while one is open here, your own comes first so you can go back
  let list = (r.folders || []).filter(f => f.id !== viewing).map(f => Object.assign({}, f));
  if (viewing !== cur){
    const mine = await api("/api/earlier_work", {current: viewing}).then(x => (x.folders || []).find(f => f.id === cur)).catch(() => null);
    list.unshift(Object.assign({id: cur}, mine || {}, {mine: true}));
  }
  const line = f => [f.projects != null ? `${f.projects} project${f.projects === 1 ? "" : "s"}` : "", f.sessions != null ? `${f.sessions.toLocaleString()} session${f.sessions === 1 ? "" : "s"}` : "",
    f.artifacts != null ? `${f.artifacts.toLocaleString()} artifact${f.artifacts === 1 ? "" : "s"}` : "", f.skills ? `${f.skills} skill${f.skills === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
  const rows = list.length ? list.map(f => `<span class="cb12" role="checkbox" tabindex="0" aria-checked="false" data-id="${e(f.id)}"><span class="bx">${A("Check", 16)}</span>
      <span class="tx"><span class="t">${f.mine ? "Your current sign-in" : "Folder from another sign-in"}</span>${f.latest_project ? `<span class="t">Latest project: ${e(f.latest_project)}</span>` : ""}
      ${line(f) ? `<span class="s">${e(line(f))}</span>` : ""}${f.last_active ? `<span class="s">Last active ${e(ago(f.last_active))}</span>` : ""}${f.error ? `<span class="s">${e(f.error)}</span>` : ""}</span></span>`).join("")
    : `<p class="none">There’s no work saved on this computer under other sign-ins.</p>`;
  const d = bigDialog("Access previously saved work on this computer", `<div class="rv12">
      <p class="lead">Claude Science keeps each sign-in’s work in its own folder on this computer. Choose which other folder you’d like to view.</p>
      <div class="cbs">${rows}</div>
      <p class="note">Dou Hua opens the folder read-only: nothing is copied, moved or changed, and Claude Science keeps working as before. To add this work to your Claude account, use claude.ai/move-claude-science.</p>
      <div class="ft"><button type="button" class="b12" data-no>Cancel</button><button type="button" class="b12 pri" data-yes disabled>View</button></div></div>`);
  let sel = null; const yes = d.querySelector("[data-yes]");
  d.querySelectorAll(".cb12").forEach(o => {
    const toggle = () => { const on = o.getAttribute("aria-checked") !== "true";
      d.querySelectorAll(".cb12").forEach(x => x.setAttribute("aria-checked", "false")); o.setAttribute("aria-checked", String(on)); sel = on ? o.dataset.id : null; yes.disabled = !sel; };
    o.onclick = toggle; o.onkeydown = ev => { if (ev.key === " " || ev.key === "Enter"){ ev.preventDefault(); toggle(); } };
  });
  d.querySelector("[data-no]").onclick = () => d.close();
  yes.onclick = async () => {
    d.close(); if (!sel || sel === S.org) return;
    document.querySelector(".czbox [data-x], .czbox .czx")?.click();
    S.org = sel; localStorage.setItem("csv.org", sel); S.meta = null; S.root = null; S.project = "";
    await CS9.loadProjects(); go("#/"); route();
  };
}
CS9.reviewEarlierWork = reviewDialog;
// while you look at another sign-in's folder, the home page says so (and offers the way back)
new MutationObserver(() => {
  const h = document.querySelector(".cs9-hhead"); if (!h || h.dataset.k12) return; h.dataset.k12 = "1";
  const cur = CS9.acct && CS9.acct.cs_org;
  Promise.resolve(cur || api("/api/earlier_work").then(x => x.current)).then(c => {
    if (!c || c === S.org || !h.isConnected) return;
    h.insertAdjacentHTML("afterend", `<div class="k12viewing">${A("Info", 16)}<span>Viewing work saved on this computer under another sign-in.</span><a href="#" id="k12back">Back to your current folder</a></div>`);
    document.getElementById("k12back").onclick = async ev => { ev.preventDefault(); S.org = c; localStorage.setItem("csv.org", c); S.project = ""; await CS9.loadProjects(); route(); };
  });
}).observe(document.body, {childList: true, subtree: true});

/* ---------------------------------------------------------------- tooltips on the window's icon buttons */
let tipEl = null, tipT = 0;
function hideTip(){ clearTimeout(tipT); if (tipEl){ tipEl.remove(); tipEl = null; } }
function showTip(t){
  if (!t.isConnected || !t.dataset.tip) return; hideTip();
  const el = document.createElement("div"); el.className = "tip12"; el.setAttribute("role", "tooltip");
  if (t.dataset.tipHtml) el.innerHTML = t.dataset.tipHtml; else el.textContent = t.dataset.tip;
  if (t.dataset.tipMax) el.style.maxWidth = t.dataset.tipMax + "px";
  document.body.appendChild(el);
  const r = t.getBoundingClientRect(), tr = el.getBoundingClientRect();
  let y = t.dataset.tipSide === "top" ? r.top - tr.height - 4 : r.bottom + 4;
  if (y < 4) y = r.bottom + 4; if (y + tr.height > innerHeight - 4) y = r.top - tr.height - 4;
  const x = Math.max(4, Math.min(r.left + r.width / 2 - tr.width / 2, innerWidth - tr.width - 4));
  el.style.left = x + "px"; el.style.top = y + "px"; requestAnimationFrame(() => el.classList.add("on")); tipEl = el;
}
document.addEventListener("mouseover", ev => { const t = ev.target.closest && ev.target.closest("[data-tip]"); if (!t) return; clearTimeout(tipT); tipT = setTimeout(() => showTip(t), tipEl ? 0 : 500); }, true);
document.addEventListener("mouseout", ev => { const t = ev.target.closest && ev.target.closest("[data-tip]"); if (t && !t.contains(ev.relatedTarget)) hideTip(); }, true);
["mousedown", "keydown", "scroll", "blur"].forEach(k => window.addEventListener(k, hideTip, true));
function tag(el, text, side){ if (!el || !text) return; el.dataset.tip = text; if (side) el.dataset.tipSide = side; el.removeAttribute("title"); if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", text.replace(/\s*\(.\)$/, "")); }

/* ---------------------------------------------------------------- composer and chrome labels, as Claude Science names them */
function labelChrome(){
  const back = document.querySelector(".side-h a.ibtn"); tag(back, "Back to dashboard", "top");
  tag($("#sidecollapse"), "Collapse sidebar ([)", "top");
  const so = $("#sideopen"); if (so) tag(so, "Expand sidebar (])", "bottom");
  const tm = $("#tmenu"); if (tm && tm.parentElement) tm.parentElement.querySelectorAll("button[aria-label]").forEach(b => tag(b, b.getAttribute("aria-label"), "bottom"));
  const pl = $("#splus"); if (pl){ pl.removeAttribute("title"); pl.setAttribute("aria-label", "Add to message"); }
  const au = $("#sauto"); if (au){ au.removeAttribute("title"); au.setAttribute("aria-label", `Session options, auto mode ${typeof RS === "object" && RS.auto ? "on" : "off"}`); }
  const mb = $("#smodelb"); if (mb){ mb.removeAttribute("title"); mb.setAttribute("aria-label", "Model: " + mb.textContent.replace(/\s+/g, " ").trim()); }
  const mic = $("#smic"); if (mic && !mic.classList.contains("send")){ mic.setAttribute("aria-label", "Start dictation"); mic.title = "Dictate into the focused text field (⌘⇧S) — speak punctuation like “comma” or “period”"; }
  const tb = $("#tobottom"); if (tb){ tb.setAttribute("aria-label", "Scroll to bottom"); tb.title = "Scroll to the bottom of the conversation"; }
}
let lcT = 0; new MutationObserver(() => { clearTimeout(lcT); lcT = setTimeout(labelChrome, 60); }).observe(document.body, {childList: true, subtree: true});
labelChrome();

/* ---------------------------------------------------------------- keyboard: [ and ] fold and open the sidebar, ⌘⇧S dictates */
document.addEventListener("keydown", ev => {
  const t = ev.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if (!typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey && (ev.key === "[" || ev.key === "]")){
    const open = !$("#shell").classList.contains("noside");
    if (ev.key === "[" && open && typeof setSide === "function"){ ev.preventDefault(); setSide(false); }
    else if (ev.key === "]" && !open && typeof setSide === "function"){ ev.preventDefault(); setSide(true); }
  }
  if (ev.metaKey && ev.shiftKey && (ev.key === "s" || ev.key === "S")){ ev.preventDefault(); dictate(); }
});

/* ---------------------------------------------------------------- dictation: the Mac's own, inside the app window */
const BRIDGE = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.sd;
function dictate(){
  const ta = $("#sprompt"); if (ta) ta.focus();
  if (BRIDGE){ BRIDGE.postMessage({cmd: "dictate"}); return; }
  if (typeof toggleMic === "function") toggleMic();
}
document.addEventListener("click", ev => { const m = ev.target.closest && ev.target.closest("#smic"); if (!m || m.classList.contains("send") || !BRIDGE) return; ev.stopImmediatePropagation(); ev.preventDefault(); dictate(); }, true);

/* ---------------------------------------------------------------- notifications when a session finishes or needs you */
let audioCtx = null;
function chime(){
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime;
    [[880, 0], [1318.5, .12]].forEach(([f, d]) => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(.12, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .5); o.connect(g).connect(audioCtx.destination); o.start(t0 + d); o.stop(t0 + d + .55); });
  } catch (x) {}
}
function desktopNotify(title, body, hash, force){
  if (!force && (typeof UISET === "object" ? UISET.notif_desktop : true) === false) return;
  if (BRIDGE) return BRIDGE.postMessage({cmd: "notify", title, body, hash: hash || ""});
  if (!("Notification" in window)) return;
  const go1 = () => { try { const n = new Notification(title, {body}); n.onclick = () => { window.focus(); if (hash) location.hash = hash; }; } catch (x) {} };
  if (Notification.permission === "granted") go1(); else if (Notification.permission !== "denied") Notification.requestPermission().then(p => p === "granted" && go1());
}
function inappNote(text, hash){
  const n = document.createElement("div"); n.className = "note12"; n.innerHTML = `${A("CheckCircle", 20)}<span>${e(text)}</span>${hash ? `<a href="${e(hash)}">Open</a>` : ""}<button type="button" aria-label="Dismiss">${A("X", 16)}</button>`;
  document.body.appendChild(n); requestAnimationFrame(() => n.classList.add("on"));
  const close = () => { n.classList.remove("on"); setTimeout(() => n.remove(), 200); };
  n.querySelector("button").onclick = close; n.querySelector("a") && (n.querySelector("a").onclick = close); setTimeout(close, 6000);
}
function notifyDone(key, name, {failed = false} = {}){
  const U = typeof UISET === "object" ? UISET : {};
  const away = document.hidden || !document.hasFocus() || S.root !== key;
  if (!away) return;
  const title = name || "Session", text = failed ? `${title} stopped with an error` : `${title} finished`, hash = key ? `#/s/${key}` : "";
  if (U.notif_inapp !== false && S.root !== key) inappNote(text, hash);
  if (U.notif_sound !== false) chime();
  if (document.hidden || !document.hasFocus()) desktopNotify("Dou Hua", text, hash);
}
CS9.notifyDone = notifyDone;

/* ---------------------------------------------------------------- runs: notifications, and the safety-filter retry */
if (typeof consumeRun === "function"){
  const _consume = consumeRun;
  consumeRun = async function(starter, opt = {}){
    const key = S.root, name = S.meta && S.meta.name, model = typeof sessModel === "function" ? sessModel() : null;
    let flagged = false, failed = false;
    const wrapped = (on, sig) => starter(ev => { if (ev && ev.type === "flagged") flagged = true; if (ev && (ev.type === "error" || (ev.type === "result" && ev.is_error))) failed = true; return on(ev); }, sig);
    await _consume(wrapped, opt);
    notifyDone(key, name, {failed});
    if (flagged && (typeof UISET === "object" ? UISET.flag_switch : true) !== false && S.root === key && S.lastPrompt && !S.retrying){
      const fb = /^claude-sonnet-/.test(model || "") ? (typeof LATEST === "object" ? LATEST.opus : "claude-opus-5-6") : "claude-sonnet-5-6";
      inappNote(`A safety filter paused the answer — retrying on ${mname(fb)}`, "");
      S.retrying = true; S.modelOverride = fb;
      try { const ta = $("#sprompt"); if (ta){ ta.value = S.lastPrompt; await sessionSend(); } } finally { S.modelOverride = null; S.retrying = false; }
    }
  };
}
if (typeof sessModel === "function"){ const _sm = sessModel; sessModel = function(){ return S.modelOverride || _sm(); }; }
if (typeof sessionSend === "function"){ const _ss = sessionSend; sessionSend = async function(){ const ta = $("#sprompt"); if (ta && ta.value.trim() && !S.srun) S.lastPrompt = ta.value.trim(); return _ss.apply(this, arguments); }; }

/* ---------------------------------------------------------------- a request the session was left waiting on
   Claude Science stops at a request (a command to allow, a usage checkpoint, a question…) and shows a card in place
   of the message box. Dou Hua shows the same card and answers it here: Allow / Keep going hand the step to
   Claude Code in this app (it works on a copy; Claude Science's folder is never changed), Deny / Stop just note it. */
const KIND_LABEL = {ask: "Question", network: "Network", host: "Host files", host_delete: "Host files", artifact_delete: "Artifacts",
  mcp_tool: "Connector", customize_mutation: "Customize", local_exec: "Compute", remote_exec: "Compute", remote_read: "Remote files",
  credential_access: "Credentials", managed_endpoint_register: "Model endpoint", provider_discovery: "Compute", contact_email: "Contact email",
  credential_request: "Credential", ssh_password: "SSH password", usage_checkpoint: "Usage", set_goal: "Goal mode", grant_scan: "Host files",
  share_save: "Host files", skill_license: "License notice", byoc_kernel: "Compute"};
function approvalTitle(q){
  const t = (q.tool || "").toLowerCase();
  if (q.kind === "local_exec" || q.kind === "byoc_kernel") return t === "python" ? "Run Python code?" : t === "r" ? "Run R code?" : t === "bash" || !t ? "Run a shell command?" : `Run ${q.tool}?`;
  if (q.kind === "remote_exec") return `Run a command${q.provider ? ` on ${q.provider}` : ""}?`;
  return KIND_LABEL[q.kind] || "Claude needs your input";
}
function relIn(iso){   // "in 4 days", as Claude Science words a weekly reset
  const t = Date.parse(iso || ""); if (!Number.isFinite(t)) return "";
  const d = t - Date.now(); if (d <= 0) return "soon";
  const h = d / 36e5; if (h < 1) return `in ${Math.max(1, Math.round(d / 6e4))} minutes`;
  if (h < 24) return `in ${Math.round(h)} hour${Math.round(h) === 1 ? "" : "s"}`;
  const n = Math.round(h / 24); return `in ${n} day${n === 1 ? "" : "s"}`;
}
const NOTE = "";
const SCOPES = {once: {label: "Once", verb: "once", hint: "This call only"},
  conversation: {label: "This conversation", verb: "for this conversation", hint: "Until this chat ends"},
  project: {label: "This project", verb: "for this project", hint: "Remembered for this project"},
  always: {label: "Global", verb: "globally", hint: "Remembered across all projects"}};
const SCOPE_DEFAULT = {local_exec: "conversation", byoc_kernel: "conversation", remote_exec: "once"};
const TOOL_NOUN = {python: "Python cells", r: "R cells", bash: "Shell commands", powershell: "PowerShell commands"};
// grants made from a card: this conversation / this project (Global is Auto mode itself)
function grants(){ try { return JSON.parse(localStorage.getItem("csv.grants") || "{}") || {}; } catch (x) { return {}; } }
function setGrant(kind, id, on){ if (!id) return; const g = grants(); const a = new Set(g[kind] || []); on ? a.add(id) : a.delete(id); g[kind] = [...a]; localStorage.setItem("csv.grants", JSON.stringify(g)); }
window.SDgrants = {get: grants, set: setGrant};
window.autoFor = function(){
  if (typeof RS === "object" && RS.auto) return true;
  const g = grants(), m = S.meta || {}, pid = m.project_id || m.projectId || S.project;
  return !!((S.root && (g.sess || []).includes(S.root)) || (pid && (g.proj || []).includes(pid)));
};
function codeView(code){   // numbered lines that wrap, a mark at each wrapped line, as Claude Science shows code
  let parts = String(code).split("\n").map((l, i, a) => i < a.length - 1 ? l + "\n" : l);
  if (parts.length > 1 && parts[parts.length - 1] === "") parts.pop();
  const shown = parts.slice(0, 2000), rest = parts.slice(2000).join("");
  return `${rest ? `<div class="apcn">Only the first 2,000 lines are numbered.</div>` : ""}<div dir="ltr"><pre class="ap12pre" style="max-height:200px"><span class="ap12cl" style="--digits:${String(shown.length).length}ch">${shown.map((l, i) => `<span class="code-line" data-line="${i + 1}">${e(l)}</span>`).join("")}${rest ? `<span class="aprest">${e(rest)}</span>` : ""}</span></pre></div>`;
}
function cardFor(q){
  const lines = String(q.code || "").split("\n");
  const code = q.code ? `<div class="apcd"><button type="button" class="codeh" aria-expanded="true"><span class="apcv" aria-hidden="true">${A("CaretDown", 12)}</span>Code</button><div class="apcb">${codeView(q.code)}</div></div>` : "";
  const btn = (k, label, pri) => `<button type="button" class="ap12b${pri ? " pri" : ""}" data-ap="${k}">${e(label)}</button>`;
  if (q.kind === "usage_checkpoint"){
    const lim = q.claim === "five_hour" ? "5-hour" : "weekly", r = relIn(q.resets_at);
    const msg = q.boundary === "overage" ? `You've reached your ${lim} usage limit.` : `You're approaching your ${lim} usage limit.`;
    return `<div class="ap12 u" role="group" aria-label="Usage checkpoint"><div class="msg">${e(msg)}${r ? ` <span class="dim">Resets ${e(r)}.</span>` : ""}</div>
      <div class="acts">${btn("go", "Keep going", true)}${btn("stop", "Stop", false)}</div></div>`;
  }
  if (q.kind === "ask" && q.question){
    const qn = q.question;
    return `<div class="ap12" role="group" aria-label="Question"><div class="hd"><div class="t">${e(qn.header || "Question")}</div></div>
      <div class="msg q">${e(qn.question || "")}</div>
      ${(qn.options || []).length ? `<div class="opts">${qn.options.map((o, i) => `<button type="button" class="ap12b" data-ap="opt" data-i="${i}">${e(o)}</button>`).join("")}</div>` : ""}
      <div class="acts">${(qn.options || []).length ? "" : btn("answer", "Answer…", true)}${btn("deny", "Skip", false)}</div></div>`;
  }
  const exec = ["local_exec", "remote_exec", "byoc_kernel"].includes(q.kind);
  const desc = !exec && (q.summary || q.description || q.message || q.label) ? `<div class="msg">${e(q.summary || q.description || q.message || q.label)}</div>` : "";
  if (!exec){
    const why = q.auto_mode_reason ? `<p class="why">${e(q.auto_mode_reason)}</p>` : "";
    return `<div class="ap12" role="group" aria-label="${e(approvalTitle(q))}"><div class="hd"><div class="t">${e(approvalTitle(q))}</div></div>${desc}${why}${code}
      <div class="acts">${btn("allow", "Continue", true)}${btn("deny", "Dismiss", false)}</div></div>`;
  }
  const tool = (q.tool || "bash").toLowerCase();
  const badges = q.environment ? `<span class="apbadges"><span class="apchip" title="${e(q.environment)}">${e(q.environment)}</span>${q.venv_pip ? "" : `<span class="apchip">conda env</span>`}</span>` : "";
  const note = `The sandbox is off, so this runs directly on this computer. Grants cover any <code>${e(tool)}</code> call — revoke any time in <b>Settings → Permissions</b>.`;
  const why = q.auto_mode_reason ? `<p class="why">${q.auto_mode_check_failed ? "" : `<span class="apb">Auto mode held this for review:</span> `}${e(q.auto_mode_reason)}</p>` : "";
  const wd = q.working_dir ? `<div class="apwd"><p><span class="apb">Runs in:</span> <code>${e(q.working_dir)}</code>${q.working_dir_unresolved ? " (as written — it doesn't resolve to an existing folder)" : ""}</p></div>` : "";
  const sc = (S.apScope && S.apScope.id === q.requestId && S.apScope.v) || SCOPE_DEFAULT[q.kind] || "once";
  const tired = Number(localStorage.getItem("csv.apAllowCount") || 0) >= 3 && !(typeof RS === "object" && RS.auto) && localStorage.getItem("csv.apHintOff") !== "1";
  return `<div class="ap12 ex" role="group" data-testid="approval-card" aria-label="${e(approvalTitle(q))}">
    <div class="hd"><div class="apttl"><div class="aptw"><div class="aptm"><div class="t">${e(approvalTitle(q))}</div></div>${badges ? `<div class="apbw">${badges}</div>` : ""}</div></div>
      <div class="aphr"><span class="apinfo" tabindex="0" role="note" aria-label="Permission details" data-tip-side="top" data-tip-max="225" data-tip-html="${e(note)}" data-tip="${e(note.replace(/<[^>]+>/g, ""))}">${A("Info", 16)}</span></div></div>
    <div class="apbd"><div class="apcol">${why}${wd}${code}</div></div>
    <div class="apft"><div class="apsplit"><button type="button" class="apal" data-ap="allow" data-testid="scope-picker-allow">Allow<span class="apv">${SCOPES[sc].verb}</span></button><span class="apdv" aria-hidden="true"><span></span></span><button type="button" class="apch" data-ap="scope" data-testid="scope-picker-chevron" aria-label="Change scope" aria-haspopup="menu" aria-expanded="false">${A("CaretDown", 12)}</button></div><button type="button" class="apdn" data-ap="deny" data-says-no="" data-testid="approval-deny">Deny</button></div>
    ${tired ? `<div class="apsub"><span>Tired of this?</span><span aria-hidden="true">·</span><button type="button" data-ap="tired-go">Enable auto mode →</button><button type="button" class="apx" data-ap="tired-x" aria-label="Dismiss">${A("X", 12)}</button></div>` : ""}</div>`;
}
function scopeConfirm(q, sc){   // "Allow bash for this project?" before a grant that outlives this conversation
  return new Promise(res => {
    const tool = (q.tool || "bash").toLowerCase(), noun = TOOL_NOUN[tool];
    const title = sc === "always" ? `Allow <code>${e(tool)}</code> globally?` : `Allow <code>${e(tool)}</code> for this project?`;
    const body = sc === "always"
      ? (noun ? `${noun} will run without asking you first. While auto mode is on, each one is still checked, and you’ll see a card if the check holds it. This applies to every project. You can revoke it later in <b>Settings → Permissions</b>.` : `Code will run the moment Claude writes it — you won’t see a preview first. This applies to every project. You can revoke it later in <b>Settings → Permissions</b>.`)
      : (noun ? `${noun} will run without asking you first in every session in this project. While auto mode is on, each one is still checked, and you’ll see a card if the check holds it. You can revoke it in <b>Settings → Permissions</b>.` : `Code will run without preview for every session in this project. You can revoke it in <b>Settings → Permissions</b>.`);
    const ov = document.createElement("div"); ov.className = "ap12cf";
    ov.innerHTML = `<div role="alertdialog" aria-modal="true" aria-labelledby="ap12cft" data-testid="scope-picker-confirm"><div class="apsc" tabindex="-1"><h3 id="ap12cft">${title}</h3><p>${body}</p></div><div class="apbt"><button type="button" class="apgh">Cancel</button><button type="button" class="apdg">Allow ${SCOPES[sc].verb}</button></div></div>`;
    document.body.appendChild(ov);
    const [cancel, ok] = ov.querySelectorAll("button"), prev = document.activeElement;
    const done = v => { document.removeEventListener("keydown", key, true); ov.remove(); try { prev && prev.focus(); } catch (x) {} res(v); };
    const key = ev => { if (ev.key === "Escape"){ ev.preventDefault(); ev.stopPropagation(); done(false); } else if (ev.key === "Tab"){ ev.preventDefault(); (document.activeElement === cancel ? ok : cancel).focus(); } };
    document.addEventListener("keydown", key, true);
    ov.onclick = ev => ev.stopPropagation(); cancel.onclick = () => done(false); ok.onclick = () => done(true);
    cancel.focus();
  });
}
function scopeMenu(card, q){
  const sp = card.querySelector(".apsplit"), ch = card.querySelector(".apch"); if (!sp) return;
  const old = sp.querySelector(".apscm"); if (old){ old.remove(); ch.setAttribute("aria-expanded", "false"); return; }
  const cur = (S.apScope && S.apScope.id === q.requestId && S.apScope.v) || SCOPE_DEFAULT[q.kind] || "once";
  sp.insertAdjacentHTML("beforeend", `<div role="menu" class="apscm">${Object.keys(SCOPES).map(k => `<button type="button" role="menuitemradio" aria-checked="${k === cur}" data-sc="${k}"><span class="apck">${k === cur ? A("Check", 14) : ""}</span><span class="aptx"><div class="apl">${SCOPES[k].label}</div><div class="aph">${SCOPES[k].hint}</div></span></button>`).join("")}</div>`);
  ch.setAttribute("aria-expanded", "true");
  const menu = sp.querySelector(".apscm");
  const close = () => { menu.remove(); ch.setAttribute("aria-expanded", "false"); document.removeEventListener("mousedown", out, true); document.removeEventListener("keydown", esc, true); };
  const out = ev => { if (!sp.contains(ev.target)) close(); };
  const esc = ev => { if (ev.key === "Escape"){ ev.stopPropagation(); close(); } };
  setTimeout(() => { document.addEventListener("mousedown", out, true); document.addEventListener("keydown", esc, true); }, 0);
  menu.onclick = ev => { const b = ev.target.closest("[data-sc]"); if (!b) return; ev.stopPropagation(); S.apScope = {id: q.requestId, v: b.dataset.sc};
    card.querySelector(".apal .apv").textContent = SCOPES[b.dataset.sc].verb; close(); };
}
function renderPending(){
  document.querySelectorAll(".ap12, .ap12more, .wait12, .live12").forEach(x => x.remove());
  const cw = document.querySelector(".convwrap"); if (cw) cw.classList.remove("ap12-on");
  const m = S.meta || {}; const list = m.pending || [];
  // Claude Science is still working on this session right now: a message sent here would start a second,
  // separate run on the same work (two different endings). Say so above the composer.
  if (!list.length && S.frame === S.root && !m.local && m.status === "processing"){
    const dock = document.querySelector(".convwrap .dock");
    if (dock) dock.insertAdjacentHTML("afterbegin", `<div class="live12"><span class="spin12" aria-hidden="true"></span><span>Claude Science is still working on this session. A message sent here starts a second run on the same work, so the two apps would end up with different results. Waiting until it finishes keeps one history.</span></div>`);
  }
  if (!list.length || S.frame !== S.root || m.local) return;
  const q = list[0];
  const conv = $("#conv"); if (conv) conv.insertAdjacentHTML("beforeend", `<div class="wait12"><svg width="14" height="14" aria-hidden="true"><use href="#logo"/></svg><span>Waiting for your approval</span></div>`);
  const dock = document.querySelector(".convwrap .dock"); if (!dock) return;
  dock.insertAdjacentHTML("afterbegin", cardFor(q) + (list.length > 1 ? `<div class="ap12more">${list.length - 1} more waiting after this one</div>` : ""));
  if (cw) cw.classList.add("ap12-on");
  const card = dock.querySelector(".ap12");
  const h = card.querySelector(".codeh");
  if (h) h.onclick = () => { const open = h.getAttribute("aria-expanded") !== "true"; h.setAttribute("aria-expanded", String(open)); h.nextElementSibling.hidden = !open;
    const cv = h.querySelector(".apcv"); if (cv) cv.innerHTML = A(open ? "CaretDown" : "CaretRight", 12); };
  card.onclick = async ev => {
    const b = ev.target.closest("[data-ap]"); if (!b || b.disabled) return;
    const k = b.dataset.ap;
    if (k === "scope"){ scopeMenu(card, q); return; }
    if (k === "tired-go"){ if (typeof openCustomize === "function") openCustomize("permissions"); return; }
    if (k === "tired-x"){ localStorage.setItem("csv.apHintOff", "1"); localStorage.removeItem("csv.apAllowCount"); b.closest(".apsub").remove(); return; }
    const execK = ["local_exec", "remote_exec", "byoc_kernel"].includes(q.kind);
    const sc = execK ? ((S.apScope && S.apScope.id === q.requestId && S.apScope.v) || SCOPE_DEFAULT[q.kind] || "once") : "once";
    if (k === "allow" && execK && (sc === "project" || sc === "always")){ if (!(await scopeConfirm(q, sc))) return; }
    if (k === "allow" && execK){
      const m = S.meta || {}, pid = m.project_id || m.projectId || S.project;
      if (sc === "conversation") setGrant("sess", S.root, true);
      else if (sc === "project") setGrant("proj", pid, true);
      else if (sc === "always" && typeof RS === "object"){ RS.auto = true; if (typeof saveRS === "function") saveRS(); if (typeof syncComposer === "function") syncComposer(); }
      if (!q.auto_mode_reason) localStorage.setItem("csv.apAllowCount", String(Number(localStorage.getItem("csv.apAllowCount") || 0) + 1));
    }
    card.querySelectorAll("button").forEach(x => x.disabled = true);
    if (k === "deny" || k === "stop"){
      const r = await apost("/api/request_decide", {org: S.org, id: S.root, request: q.requestId, decision: k}).catch(err => ({error: String(err && err.message || err)}));
      if (r && r.error){ card.querySelectorAll("button").forEach(x => x.disabled = false); return toast(r.error); }
      return settled(q, k === "stop" ? "Stopped" : q.kind === "ask" ? "Skipped" : "Denied");
    }
    if (k === "answer"){ settled(q, null, true); const ta = $("#sprompt"); if (ta){ S.pendingAnswer = q; ta.placeholder = "Your answer…"; ta.focus(); } return; }
    const answer = k === "opt" ? (q.question.options || [])[+b.dataset.i] : null;
    const text = k === "go" ? "Keep going" : k === "opt" ? answer : (q.kind === "local_exec" || q.kind === "remote_exec" || q.kind === "byoc_kernel") ? `Allowed: ${approvalTitle(q).replace(/\?$/, "")}` : "Continue";
    S.nextExtra = {request: {id: q.requestId, decision: k === "go" ? "keep_going" : k === "opt" ? "answer" : "allow", answer, scope: k === "allow" && execK ? sc : undefined}};
    settled(q, null);
    const ta = $("#sprompt"); if (ta && typeof sessionSend === "function"){ ta.value = text; sessionSend(); }
  };
}
// the card is answered: drop it, and let the lists show the session as no longer waiting
function settled(q, msg, keepWaiting){
  if (S.meta){ S.meta.pending = (S.meta.pending || []).filter(x => x.requestId !== q.requestId); if (!S.meta.pending.length && !keepWaiting) S.meta.status = "stopped"; }
  renderPending();
  if (msg && typeof toast === "function") toast(msg);
  setTimeout(() => { try { loadSessions(); } catch (x) {} }, 300);
}
CS9.renderPending = renderPending;
// an answer typed after "Answer…" goes back with the question it answers
if (typeof sessionSend === "function"){
  const _ss2 = sessionSend;
  sessionSend = async function(){
    if (S.pendingAnswer && !S.srun){ const ta = $("#sprompt"); const q = S.pendingAnswer; S.pendingAnswer = null;
      if (ta && ta.value.trim()) S.nextExtra = {request: {id: q.requestId, decision: "answer", answer: ta.value.trim()}}; if (ta) ta.placeholder = ""; }
    return _ss2.apply(this, arguments);
  };
}
// keep it current while the session is open: before Claude Science closes it may still answer or ask something new
setInterval(async () => {
  if (!S.root || !S.meta || S.meta.local || document.hidden) return;
  const was = (S.meta.pending || []).map(x => x.requestId).join(",");
  if (S.meta.status !== "processing" && S.meta.status !== "awaiting_user_response" && !was) return;
  const r = await api("/api/pending", {org: S.org, id: S.root}).catch(() => null); if (!r || !S.meta) return;
  const now = (r.pending || []).map(x => x.requestId).join(",");
  if (now !== was){ S.meta.pending = r.pending; renderPending(); }
}, 8000);

/* ---------------------------------------------------------------- "Where you left off · N new" */
function maxIdx(){ let m = -1; document.querySelectorAll('#conv [id^="m-"]').forEach(x => { const n = +x.id.slice(2); if (n > m) m = n; }); return m; }
function leftOffPill(root, seen){
  document.querySelector(".lo12")?.remove();
  const newer = [...document.querySelectorAll('#conv [id^="m-"]')].filter(x => +x.id.slice(2) > seen);
  const count = new Set(newer.filter(x => x.classList.contains("prose") || x.classList.contains("uturn")).map(x => x.id)).size;
  if (!count) return;
  const host = $("#body") && $("#body").parentElement; if (!host) return;
  host.insertAdjacentHTML("beforeend", `<div class="lo12" data-testid="jump-to-last-seen"><button type="button" class="go" data-testid="jump-to-last-seen-go" aria-label="Jump to where you left off" title="Jump to where you left off">${A("CaretUp", 16)}<span>Where you left off</span><span class="n">${count} new</span></button><button type="button" class="x" data-testid="jump-to-last-seen-dismiss" aria-label="Dismiss" title="Dismiss">${A("X", 12)}</button></div>`);
  const pill = host.querySelector(".lo12");
  requestAnimationFrame(() => pill.classList.add("on"));
  const lp = $("#lastmsg"); if (lp) lp.classList.add("k12hide");
  const done = () => { pill.remove(); if (lp) lp.classList.remove("k12hide"); };
  pill.querySelector(".go").onclick = () => { const first = newer[0]; if (first){ first.scrollIntoView({behavior: "smooth", block: "start"}); first.classList.add("flash"); } done(); };
  pill.querySelector(".x").onclick = done;
}
if (typeof openSession === "function"){
  const _open = openSession;
  openSession = async function(id, ...rest){
    const r = await _open.call(this, id, ...rest);
    try { if (S.root === id) renderPending(); } catch (x) {}
    setTimeout(() => {
      if (S.root !== id) return;
      const k = "csv.seen." + id, prev = localStorage.getItem(k), now = maxIdx();
      if (prev != null && now > +prev) leftOffPill(id, +prev);
      if (now >= 0) localStorage.setItem(k, String(now));
    }, 400);
    return r;
  };
}
// new messages you watch arrive count as seen
setInterval(() => { if (!S.root || document.hidden) return; const b = $("#body"); if (!b || b.scrollHeight - b.scrollTop - b.clientHeight > 80) return; const n = maxIdx(); if (n >= 0) localStorage.setItem("csv.seen." + S.root, String(n)); }, 3000);

})();

/* ---------------------------------------------------------------- the server restarted under an open window: offer a reload */
(function(){
  const _fetch = window.fetch;
  let shown = false;
  window.fetch = async function(){
    const r = await _fetch.apply(this, arguments);
    if (r.status === 403 && r.headers.get("X-CSV-Stale") === "1" && !shown){
      shown = true;
      const b = document.createElement("div"); b.className = "stale12"; b.setAttribute("role", "alert");
      b.innerHTML = `<span>Dou Hua restarted in the background. Reload this window to continue.</span><button type="button" class="b12 pri">Reload</button>`;
      b.querySelector("button").onclick = () => location.reload();
      document.body.appendChild(b);
    }
    return r;
  };
})();

/* ---------------------------------------------------------------- specialists you make in this app (v1.4.0)
   A specialist is a name, a one-line description and instructions Claude follows for a session. Ones made in
   Claude Science are listed too; the ones made here can be edited or deleted. */
(function(){
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
function specialistDialog(sp){
  const field9 = (label, inner) => `<div class="cs9-ef"><label>${e(label)}</label>${inner}</div>`;
  const d = CS9.dialog(sp ? "Edit specialist" : "New specialist", `<div class="cs9-edit">
      ${field9("Name", `<input class="cs9-ein" data-n type="text" maxlength="80" placeholder="e.g. Single-cell QC reviewer" value="${e(sp ? sp.display_name : "")}">`)}
      ${field9("Description", `<input class="cs9-ein" data-d type="text" maxlength="300" placeholder="When to pick it, in one line" value="${e(sp ? sp.description || "" : "")}">`)}
      ${field9("Instructions", `<textarea class="cs9-ein" data-i rows="9" placeholder="How it should work: what to check, which methods and thresholds to use, how to report…">${e(sp ? sp.instructions || "" : "")}</textarea>`)}
    </div>
    <div class="cs9-dfoot">${sp ? `<button class="cs9-tbtn danger" data-del style="margin-right:auto">Delete</button>` : ""}<button class="cs9-tbtn" data-no>Cancel</button><button class="cs9-btn primary" data-yes>${sp ? "Save" : "Create"}</button></div>`, {width: 520});
  const n = d.querySelector("[data-n]"), ds = d.querySelector("[data-d]"), ins = d.querySelector("[data-i]"), y = d.querySelector("[data-yes]");
  setTimeout(() => n.focus(), 0);
  d.querySelector("[data-no]").onclick = () => d.remove();
  const done = async () => { SPECIALISTS = null; if (typeof loadSpecialists === "function") await loadSpecialists().catch(() => {}); if (document.querySelector("#k11sl") && typeof openCustomize === "function") openCustomize("specialists"); };
  y.onclick = async () => {
    y.disabled = true;
    const r = await apost("/api/specialist_save", {name: sp ? sp.name : "", display_name: n.value, description: ds.value, instructions: ins.value}).catch(err => ({error: String(err && err.message || err)}));
    if (!r || r.error){ y.disabled = false; return toast((r && r.error) || "Couldn't save"); }
    d.remove(); if (!sp){ RS.specialist = r.name; saveRS(); }
    toast(sp ? "Saved" : "Created. It's picked for your next message"); done();
  };
  const del = d.querySelector("[data-del]");
  if (del) del.onclick = async () => {
    if (del.dataset.sure !== "1"){ del.dataset.sure = "1"; del.textContent = "Click again to delete"; return; }
    const r = await apost("/api/specialist_delete", {name: sp.name}).catch(err => ({error: String(err && err.message || err)}));
    if (r && r.error) return toast(r.error);
    if (RS.specialist === sp.name){ RS.specialist = ""; saveRS(); }
    d.remove(); toast("Deleted"); done();
  };
}
window.specialistDialog = specialistDialog;
// Auto menu → Specialist: the list includes your own, and "Create new…" opens the form
(function(){
  const prev = autoMenuItems;
  autoMenuItems = function(){
    const items = prev.apply(this, arguments);
    const i = items.findIndex(x => x && x.t === "Specialist");
    if (i >= 0){
      const old = items[i];
      items[i] = Object.assign({}, old, {kids: () => {
        const ks = (typeof old.kids === "function" ? old.kids() : old.kids || []).filter(k => !(k && k.t === "Create new…"));
        return ks.concat([{t: "Create new…", icon: "plus", fn: () => specialistDialog(null)}]);
      }});
    }
    return items;
  };
})();
})();
