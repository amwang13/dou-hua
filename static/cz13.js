/* 1.5.2 — Customize → Memory, laid out and behaving as Claude Science's Memory screen:
   search · On/Off · Clear all; a sidebar (About you, categories, New category | projects with their
   conversations and files); a detail card (title, sub, Add) with notes that expand on click and have
   Copy / Edit / Delete on hover. Claude Science's own notes are read in place: an edit saves a new note
   here that replaces it, a delete hides it here — its database is never changed. */
(() => {
const E = s => esc(String(s == null ? "" : s));
const G = (name, svg, px) => (window.CS9 && CS9.fontOK && window.aic) ? aic(name, px) : icon(svg);
const SV = d => `<svg class="m13i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  user: SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
  tag: SV('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'),
  plus: SV('<path d="M12 5v14M5 12h14"/>'),
  folder: SV('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'),
  folderOpen: SV('<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>'),
  chat: SV('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  file: SV('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>')};
const F = (name, svg) => (window.CS9 && CS9.fontOK && window.aic) ? aic(name, 16).replace(/^<(\w+)/, '<$1 data-m13i="1"') : svg;
const IC = () => ({user: F("User", I.user), tag: F("Pin", I.tag), plus: F("Add", I.plus), folder: I.folder, folderOpen: I.folderOpen, chat: F("Chat", I.chat), file: F("File", I.file)});
const MS = {sel: {kind: "profile"}, open: new Set(), q: "", tree: null};
const key = s => s.kind === "profile" ? "profile" : s.kind === "category" ? "category:" + s.id : s.kind === "project" ? "project:" + s.pid
  : s.kind === "session" ? "session:" + s.frameId : "artifact:" + s.aid;
const selOf = k => k === "profile" ? {kind: "profile"} : k.startsWith("category:") ? {kind: "category", id: k.slice(9)}
  : k.startsWith("project:") ? {kind: "project", pid: k.slice(8)} : k.startsWith("session:") ? {kind: "session", frameId: k.slice(8)} : {kind: "artifact", aid: k.slice(9)};

/* a Claude Science style confirm (Escape closes only it) */
function confirm13(title, msg, label, {danger = true, extra} = {}){
  return new Promise(res => {
    const d = CS9.dialog(title, `<div class="m13cm">${E(msg)}</div><div class="cs9-dfoot"><button class="cs9-btn" data-no>Cancel</button>${extra ? `<button class="cs9-btn" data-alt>${E(extra)}</button>` : ""}<button class="cs9-btn ${danger ? "danger" : ""}" data-yes>${E(label)}</button></div>`, {width: 448});
    const kd = e => { if (e.key === "Escape"){ e.stopImmediatePropagation(); e.preventDefault(); done(false); } };
    const done = v => { window.removeEventListener("keydown", kd, true); d.remove(); res(v); };
    window.addEventListener("keydown", kd, true);
    d.querySelector("[data-x]").onclick = () => done(false);
    d.onmousedown = e => { if (e.target === d) done(false); };
    d.querySelector("[data-no]").onclick = () => done(false);
    d.querySelector("[data-yes]").onclick = () => done(true);
    const alt = d.querySelector("[data-alt]"); if (alt) alt.onclick = () => done("alt");
    setTimeout(() => d.querySelector("[data-no]").focus(), 0);
  });
}

function sideItem(k, ic, label, count, active, nested){
  return `<button type="button" class="m13it${active ? " on" : ""}${nested ? " nest" : ""}" data-k="${E(k)}">${ic}<span class="l">${E(label)}</span>${count != null ? `<span class="n">${Number(count).toLocaleString("en-US").replace(/,/g, "")}</span>` : ""}</button>`;
}
function sidebar(t){
  const k = key(MS.sel), I = IC();
  let h = `<div class="m13sec">${sideItem("profile", I.user, "About you", t.profile, k === "profile")}` +
    t.categories.map(c => sideItem("category:" + c.id, I.tag, c.name, c.row_count, k === "category:" + c.id)).join("") +
    `<button type="button" class="m13it" id="m13newcat"${t.categories.length >= t.max_categories ? " disabled" : ""}>${I.plus}<span class="l">New category</span></button></div>`;
  if (t.projects.length){
    h += `<div class="m13sec">` + t.projects.map(p => {
      const has = p.sessions.length > 0 || p.artifacts.length > 0, open = MS.open.has(p.pid);
      let s = `<button type="button" class="m13it${k === "project:" + p.pid ? " on" : ""}" data-k="project:${E(p.pid)}" ${has ? `aria-expanded="${open}"` : ""}>${has && open ? I.folderOpen : I.folder}<span class="l">${E(p.label)}</span><span class="n">${p.count}</span></button>`;
      if (open){
        s += p.sessions.map(x => sideItem("session:" + x.frame_id, I.chat, x.label, x.row_count, k === "session:" + x.frame_id, true)).join("");
        s += p.artifacts.map(x => sideItem("artifact:" + x.aid, I.file, x.label, x.row_count, k === "artifact:" + x.aid, true)).join("");
      }
      return `<div class="m13grp">${s}</div>`;
    }).join("") + `</div>`;
  }
  return h;
}
const pid0 = () => { const s = MS.sel; if (s.pid) return s.pid; const t = MS.tree; if (!t) return null;
  for (const p of t.projects){ if (s.kind === "session" && p.sessions.some(x => x.frame_id === s.frameId)) return p.pid; if (s.kind === "artifact" && p.artifacts.some(x => x.aid === s.aid)) return p.pid; } return null; };

function rowHtml(r, {expanded = false, badge, nav, tokens} = {}){
  const auto = r.origin !== "user", sess = r.entity && r.entity.startsWith("session:");
  let body = E(r.body);
  if (tokens && tokens.length){
    const re = new RegExp("(" + tokens.map(t => E(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    body = body.replace(re, '<mark>$1</mark>');
  }
  return `<div class="m13row${expanded ? " open" : ""}" data-id="${E(r.id)}"${nav ? ` data-nav="${E(nav)}"` : ""}><div class="m13rin">
    ${auto ? `<span class="m13auto" title="Saved by Claude">auto ·</span>` : ""}<div class="m13b"><span class="t">${body}</span></div>
    ${badge ? `<span class="m13badge" title="${E(badge)}">${E(badge)}</span>` : ""}
    <span class="m13acts"><button type="button" class="m13ib" data-a="copy" aria-label="Copy note">${G("Copy", "copy", 20)}</button>${sess ? "" : `<button type="button" class="m13ib" data-a="edit" aria-label="Edit note">${G("Edit", "pencil", 20)}</button>`}<button type="button" class="m13ib del" data-a="del" aria-label="Delete note">${G("Trash", "trash", 20)}</button></span></div></div>`;
}

async function render(body){
  const t = MS.tree = await api("/api/memtree", {org: S.org}).catch(() => null);
  if (!document.contains(body)) return;
  if (!t){ body.querySelector("#m13panel").innerHTML = `<p class="m13empty">Failed to load memory.</p>`; return; }
  const k = key(MS.sel);
  const valid = k === "profile" || (MS.sel.kind === "category" ? t.categories.some(c => c.id === MS.sel.id)
    : MS.sel.kind === "project" ? t.projects.some(p => p.pid === MS.sel.pid)
    : t.projects.some(p => p.sessions.some(x => "session:" + x.frame_id === k) || p.artifacts.some(x => "artifact:" + x.aid === k)));
  if (!valid) MS.sel = {kind: "profile"};
  body.querySelector("#m13clear").disabled = !t.total;
  if (MS.q.trim()) return renderSearch(body);
  body.querySelector("#m13panel").innerHTML = `<nav class="m13side">${sidebar(t)}</nav><div class="m13main" id="m13main"></div>`;
  renderDetail(body);
}

function header(title, sub, add, actions){
  return `<div class="m13hd"><div class="tx"><h3>${E(title)}</h3>${sub ? `<div class="s">${sub}</div>` : ""}</div><div class="ac">${add ? `<button type="button" class="m13btn sec" id="m13add">${G("Add", "plus", 20)}<span>Add</span></button>` : ""}${actions || ""}</div></div>`;
}
const ARROW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>`;
const link = (label, text, attr) => `${E(label)}. <a class="m13lnk" ${attr}>${E(text)} ${ARROW}</a>`;

async function renderDetail(body){
  const t = MS.tree, s = MS.sel, k = key(s), main = body.querySelector("#m13main"); if (!main) return;
  let title = "About you", sub = "", add = {entity: "profile"}, actions = "";
  if (s.kind === "project"){ const p = t.projects.find(x => x.pid === s.pid); title = p ? p.label : "Project"; sub = link("Project memories", "Open project", `data-go="p:${E(s.pid)}"`); add = {entity: "project:" + s.pid}; }
  else if (s.kind === "session"){ let lab = "Conversation"; for (const p of t.projects){ const x = p.sessions.find(y => y.frame_id === s.frameId); if (x) lab = x.label; } title = lab; sub = link("Session memories", "Open conversation", `data-go="s:${E(s.frameId)}"`); add = null; }
  else if (s.kind === "artifact"){ let lab = "Artifact"; for (const p of t.projects){ const x = p.artifacts.find(y => y.aid === s.aid); if (x) lab = x.label; } title = lab; sub = link("Artifact memories", "Open artifact", `data-go="p:${E(pid0() || "")}"`); add = {entity: "artifact:" + s.aid}; }
  else if (s.kind === "category"){ const c = t.categories.find(x => x.id === s.id); title = c ? c.name : "Category"; sub = c ? E(c.guidance) : ""; add = c ? {entity: "profile", category: c.id} : null;
    actions = c ? `<button type="button" class="m13ib" id="m13kebab" aria-label="Category actions">${G("DotsVertical", "dots", 20)}</button>` : ""; }
  main.innerHTML = header(title, sub, add, actions) + `<div class="m13list" id="m13list"><p class="m13empty">Loading…</p></div>`;
  main.querySelectorAll("[data-go]").forEach(a => a.onclick = () => { const [w, id] = a.dataset.go.split(/:(.*)/s); document.querySelector("#cz")?.classList.remove("on");
    if (w === "s") go(`#/s/${id}`); else if (id && window.CS9 && CS9.openProject) CS9.openProject(id); });
  const list = main.querySelector("#m13list");
  let off = 0, total = 0, busy = false;
  const more = async () => {
    if (busy) return; busy = true;
    const r = await api("/api/memrows", {org: S.org, entity: k, offset: off, limit: 400}).catch(() => null); busy = false;
    if (!document.contains(list) || key(MS.sel) !== k) return;
    if (!r){ list.innerHTML = `<p class="m13empty err">Failed to load memory.</p>`; return; }
    if (!off) list.innerHTML = r.items.length ? "" : `<div class="m13none">No notes yet.</div>`;
    total = r.total; off += r.items.length;
    const cn = id => s.kind === "category" ? null : (t.categories.find(c => c.id === id) || {}).name;
    list.insertAdjacentHTML("beforeend", r.items.map(x => rowHtml(x, {badge: x.cat ? cn(x.cat) : null})).join(""));
  };
  list.onscroll = () => { if (off < total && list.scrollTop + list.clientHeight > list.scrollHeight - 600) more(); };
  await more();
  const ab = main.querySelector("#m13add"); if (ab) ab.onclick = () => addBox(list, add, body);
  const kb = main.querySelector("#m13kebab"); if (kb) kb.onclick = () => catMenu(kb, t.categories.find(x => x.id === s.id), body);
}

function addBox(list, target, body){
  if (list.querySelector(".m13new")) return list.querySelector(".m13new textarea").focus();
  list.querySelector(".m13none")?.remove();
  list.insertAdjacentHTML("afterbegin", `<div class="m13new"><textarea rows="1" class="m13ta" placeholder="Add a note…"></textarea></div>`);
  const ta = list.querySelector(".m13new textarea"); grow(ta); ta.focus();
  const close = () => { list.querySelector(".m13new")?.remove(); };
  ta.onkeydown = async e => {
    if (e.isComposing) return;
    if (e.key === "Escape"){ e.stopPropagation(); e.preventDefault(); close(); return; }
    if (e.key === "Enter" && !e.shiftKey){ e.preventDefault(); const v = ta.value.trim(); close(); if (!v) return;
      list.insertAdjacentHTML("afterbegin", `<div class="m13row pend"><div class="m13rin"><div class="m13b"><span class="t">${E(v)}</span></div></div></div>`);
      const r = await apost("/api/mem_add2", {org: S.org, body: v, entity: target.entity, category: target.category || null}).catch(err => ({error: String(err && err.message || err)}));
      if (r && r.error){ const p = list.querySelector(".m13row.pend"); if (p) p.insertAdjacentHTML("beforeend", `<p class="m13err">${E(r.error)}</p>`); return; }
      render(body); }
  };
  ta.onblur = () => { if (!ta.value.trim()) close(); };
}
function grow(ta){ const f = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; }; ta.addEventListener("input", f); f(); }

function catMenu(btn, c, body){
  if (!c) return;
  csMenu(btn, [
    {t: "Edit", aic: "Edit", icon: "pencil", fn: () => openCustomize("memory", {title: "Edit category", cat: c.id})},
    {t: "Auto-recall", toggle: !!c.auto_recall, fn: async v => { await apost("/api/memcat_recall", {org: S.org, id: c.id, on: v}); c.auto_recall = v; }},
    "-",
    {t: "Delete category", aic: "Trash", icon: "trash", danger: true, fn: () => deleteCat(c, body)}], {align: "right", place: "down"});
}
async function deleteCat(c, body){
  const n = c.row_count || 0;
  const v = await confirm13(`Delete category '${c.name}'?`, n === 0 ? "It has no notes." : `It has ${n} note${n === 1 ? "" : "s"}. You can keep them — they lose the category and rejoin normal recall — or delete them too.`,
    n ? "Delete the notes too" : "Delete", {extra: n ? "Keep the notes" : null});
  if (!v) return;
  await apost("/api/memcat_delete", {org: S.org, id: c.id, delete_notes: v === true && n > 0});
  MS.sel = {kind: "profile"}; render(body);
}

async function renderSearch(body){
  const q = MS.q.trim(), panel = body.querySelector("#m13panel");
  panel.innerHTML = `<section class="m13main m13res"><div class="m13hd"><div class="tx"><h3>Search results</h3><div class="s" id="m13rc">Searching…</div></div></div><div class="m13list" id="m13list"><p class="m13empty">Searching…</p></div></section>`;
  const r = await api("/api/memsearch", {org: S.org, q}).catch(e => ({error: String(e)}));
  if (MS.q.trim() !== q || !document.contains(panel)) return;
  const list = panel.querySelector("#m13list");
  if (!Array.isArray(r)){ list.innerHTML = `<p class="m13empty err">Search failed. ${E(r && r.error || "")}</p>`; return; }
  panel.querySelector("#m13rc").textContent = `${r.length} ${r.length === 1 ? "match" : "matches"} for “${q}”`;
  const toks = q.split(/\s+/).filter(Boolean);
  list.innerHTML = r.length ? r.map(x => rowHtml(x, {expanded: true, badge: x.badge, nav: x.nav, tokens: toks})).join("") : `<div class="m13none">No memories match “${E(q)}”.</div>`;
  list._items = Object.fromEntries(r.map(x => [x.id, x]));
}

function wireRows(body){
  body.addEventListener("click", async e => {
    const it = e.target.closest(".m13it[data-k]");
    if (it){ const k = it.dataset.k, s = selOf(k);
      if (s.kind === "project"){ const p = MS.tree.projects.find(x => x.pid === s.pid); if (p && (p.sessions.length || p.artifacts.length)){ MS.open.has(p.pid) && key(MS.sel) === k ? MS.open.delete(p.pid) : MS.open.add(p.pid); } }
      MS.sel = s; body.querySelector("#m13panel .m13side").innerHTML = sidebar(MS.tree); renderDetail(body); return; }
    if (e.target.closest("#m13newcat")) return openCustomize("memory", {title: "New category", cat: ""});
    const row = e.target.closest(".m13row"); if (!row || row.classList.contains("pend")) return;
    const b = e.target.closest(".m13ib[data-a]"), id = row.dataset.id;
    if (b){ e.stopPropagation(); const a = b.dataset.a, txt = row.querySelector(".m13b .t").textContent;
      if (a === "copy"){ navigator.clipboard && navigator.clipboard.writeText(txt).catch(() => {}); b.innerHTML = G("Check", "check", 20); b.setAttribute("aria-label", "Copied"); setTimeout(() => { b.innerHTML = G("Copy", "copy", 20); b.setAttribute("aria-label", "Copy note"); }, 2000); return; }
      if (a === "del"){ if (!(await confirm13("Delete this memory?", "This note will be permanently removed.", "Delete"))) return;
        const r = await apost("/api/mem_delete", {org: S.org, id, purge: true}).catch(err => ({error: String(err)}));
        if (r && r.error){ row.insertAdjacentHTML("beforeend", `<p class="m13err">${E(r.error)}</p>`); return; } return render(body); }
      if (a === "edit"){ const old = txt;
        row.outerHTML = `<div class="m13edit" data-id="${E(id)}"><textarea class="m13ta" rows="1">${E(old)}</textarea></div>`;
        const ed = body.querySelector(`.m13edit[data-id="${CSS.escape(id)}"]`), ta = ed.querySelector("textarea"); grow(ta); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
        let fin = false;
        const save = async () => { if (fin) return; fin = true; const v = ta.value.trim();
          if (!v || v === old) return render(body);
          const r = await apost("/api/mem_edit2", {org: S.org, id, body: v}).catch(err => ({error: String(err)}));
          if (r && r.error){ fin = false; ed.querySelector(".m13err")?.remove(); ed.insertAdjacentHTML("beforeend", `<p class="m13err" role="alert">${E(r.error)}</p>`); return; }
          render(body); };
        ta.onblur = save;
        ta.onkeydown = ev => { if (ev.isComposing) return; if (ev.key === "Enter" && !ev.shiftKey){ ev.preventDefault(); save(); }
          if (ev.key === "Escape"){ ev.stopPropagation(); ev.preventDefault(); fin = true; render(body); } };
        return; }
      return; }
    if (row.dataset.nav){ MS.sel = selOf(row.dataset.nav); const it2 = row.closest(".m13list")._items?.[id];
      if (it2 && it2.pid && (MS.sel.kind === "session" || MS.sel.kind === "artifact")){ MS.sel.pid = it2.pid; MS.open.add(it2.pid); }
      MS.q = ""; body.querySelector("#m13q").value = ""; body.querySelector("#m13qx").hidden = true; return render(body); }
    row.classList.toggle("open");
  });
}

/* New category / Edit category, a page of its own in the dialog, as Claude Science pushes one */
async function catPage(body, sub){
  const t = MS.tree || await api("/api/memtree", {org: S.org}).catch(() => ({categories: [], max_categories: 10}));
  const c = sub.cat ? t.categories.find(x => x.id === sub.cat) : null, mx = t.max_categories || 10, used = t.categories.length, full = !c && used >= mx;
  body.innerHTML = `<div class="m13cat"><p class="m13gd">Categories group notes by what kind of fact they are — like "footguns" or "experiment results" — across all your projects.</p>
    <div class="f"><label for="m13cn">Name</label><input id="m13cn" class="m13in" placeholder="e.g. footguns" value="${E(c ? c.name : "")}"></div>
    <div class="f"><label for="m13cg">When should Claude save a note here?</label><textarea id="m13cg" class="m13in m13ta2" rows="3" placeholder="Save anything that cost more than 10 minutes to debug">${E(c ? c.guidance : "")}</textarea></div>
    <div class="f row"><div class="tx"><div class="t">Auto-recall</div><div class="d">Off = saved and searchable, but never auto-injected into Claude's context</div></div>${czTgl(c ? c.auto_recall : true, 'id="m13ar" role="switch" aria-label="Auto-recall"')}</div>
    ${full ? `<div class="m13cerr" role="alert">${G("Warning", "info", 16)}<p>Category limit reached (${mx} of ${mx}). Delete one you no longer use first.</p></div>` : ""}<div id="m13cerr"></div>
    <div class="m13cf">${c ? "" : `<span class="m13used">${used} of ${mx} categories used</span>`}<button type="button" class="m13btn ghost" id="m13cc">Cancel</button><button type="button" class="m13btn sec" id="m13cs" disabled>${c ? "Save" : "Create"}</button></div></div>`;
  const n = body.querySelector("#m13cn"), g = body.querySelector("#m13cg"), ar = body.querySelector("#m13ar"), sv = body.querySelector("#m13cs");
  const chk = () => { sv.disabled = full || !(n.value.trim() && g.value.trim()); }; n.oninput = g.oninput = chk; chk(); n.focus();
  ar.onclick = () => ar.classList.toggle("on");
  n.onkeydown = e => { if (e.key === "Enter") sv.click(); };
  const pop = () => { try { if (CZ.pos > 0){ CZ.hist = CZ.hist.slice(0, CZ.pos); CZ.pos--; } } catch (e) {} openCustomize("memory", undefined, true); };
  body.querySelector("#m13cc").onclick = pop;
  sv.onclick = async () => { if (sv.disabled) return; sv.disabled = true; sv.textContent = "Saving…";
    const r = await apost("/api/memcat_save", {org: S.org, id: c ? c.id : null, name: n.value, guidance: g.value, auto_recall: ar.classList.contains("on")}).catch(e => ({error: String(e)}));
    if (r && r.error){ sv.textContent = c ? "Save" : "Create"; body.querySelector("#m13cerr").innerHTML = `<div class="m13cerr" role="alert">${G("Warning", "info", 16)}<p>${E(r.error)}</p></div>`; chk(); return; }
    MS.sel = {kind: "category", id: r.id}; pop(); };
}

CZ_RENDER.memory = async (body, sub) => {
  if (sub && typeof sub === "object" && "cat" in sub) return catPage(body, sub);
  const on = typeof RS === "object" ? RS.memory !== false : true;
  body.innerHTML = `<div class="m13page"><div class="m13bar"><div class="m13sw"><label class="m13search">${G("Search", "search", 16)}<input id="m13q" placeholder="Search memories…" aria-label="Search memories" value="${E(MS.q)}"><button type="button" class="m13clr" id="m13qx" aria-label="Clear search"${MS.q ? "" : " hidden"}>${G("X", "x", 20)}</button></label></div>
    <div class="m13on"><span id="m13onl">${on ? "On" : "Off"}</span>${czTgl(on, 'id="m13tg" role="switch" aria-label="Agent memory"')}</div>
    <button type="button" class="m13btn ghost" id="m13clear" disabled>${G("Trash", "trash", 20)}<span>Clear all</span></button></div>
    <div id="m13off"></div><div class="m13panel" id="m13panel"><p class="m13empty">Loading…</p></div></div>`;
  const offBanner = () => { const v = RS.memory !== false; body.querySelector("#m13onl").textContent = v ? "On" : "Off";
    body.querySelector("#m13off").innerHTML = v ? "" : `<div class="m13ban"><p>Memory is off. Claude won't save new notes or recall existing ones, but the notes below are kept and stay editable. Turn memory on to resume.</p><button type="button" class="m13btn sec" id="m13ton">Turn on</button></div>`;
    const tb = body.querySelector("#m13ton"); if (tb) tb.onclick = () => body.querySelector("#m13tg").click(); };
  body.querySelector("#m13tg").onclick = e => { RS.memory = !(RS.memory !== false); saveRS(); e.currentTarget.classList.toggle("on", RS.memory); offBanner(); };
  offBanner();
  body.querySelector("#m13qx").onclick = () => { const i = body.querySelector("#m13q"); i.value = ""; i.dispatchEvent(new Event("input")); i.focus(); };
  let tq; body.querySelector("#m13q").oninput = e => { clearTimeout(tq); const v = e.target.value; body.querySelector("#m13qx").hidden = !v; tq = setTimeout(() => { const was = !!MS.q.trim(); MS.q = v; if (v.trim()) renderSearch(body); else if (was) render(body); }, 250); };
  body.querySelector("#m13clear").onclick = async () => {
    if (!(await confirm13("Clear all memories?", "Every saved note — about you, your projects, and your files — will be permanently deleted. Claude will start fresh.", "Clear all"))) return;
    await apost("/api/mem_clear", {org: S.org}); MS.sel = {kind: "profile"}; render(body); };
  wireRows(body);
  render(body);
};
})();

/* ---------------------------------------------------------------- Specialists, as Claude Science lists them */
(function(){
const E = s => (typeof esc === "function" ? esc(s) : String(s ?? ""));
const G = (ai, svg, px) => (window.CS9 && CS9.fontOK && window.aic) ? aic(ai, px) : (typeof icon === "function" ? icon(svg) : "");
const ICONS = {lightning: "Lightning", owl: "Owl", orbit: "Orbit", agent: "Agent", star: "Star", signpost: "Signpost", "command-line": "CommandLine",
  database: "Database", globe: "Globe", code: "Code", cloud: "Cloud", lightbulb: "Lightbulb", research: "Research", tool: "Tool"};
const agIco = k => `<span class="s13ic">${G(ICONS[k] || "Agent", "agent", 16)}</span>`;
let filt = "all";
async function detail(body, sp){
  body.innerHTML = `<div class="s13det"><p class="s13dd">${E(sp.description || "")}</p>
    <div class="s13row"><div class="tx"><div class="t">Enabled</div><div class="d">Shown in the Auto menu under the message box.</div></div>${czTgl(sp.enabled, 'id="s13en" role="switch" aria-label="Enabled"')}</div>
    ${sp.skills && sp.skills.length ? `<div class="s13h">Skills</div><div class="s13sk">${sp.skills.map(s => `<span>${E(s)}</span>`).join("")}</div>` : ""}
    <div class="s13h">Instructions</div><pre class="s13ins">${E(sp.instructions || "")}</pre>
    ${sp.from === "app" ? `<div class="m13cf"><button type="button" class="m13btn ghost" id="s13ed">Edit</button></div>` : ""}</div>`;
  body.querySelector("#s13en").onclick = async ev => { const t = ev.currentTarget, on = !t.classList.contains("on"); t.classList.toggle("on", on); sp.enabled = on;
    await apost("/api/specialist_enable", {name: sp.name, enabled: on}).catch(() => {}); SPECIALISTS = null; };
  const ed = body.querySelector("#s13ed"); if (ed) ed.onclick = () => window.specialistDialog && specialistDialog(sp);
}
CZ_RENDER.specialists = async (body, sub) => {
  SPECIALISTS = null;
  const all = (typeof loadSpecialists === "function" ? await loadSpecialists().catch(() => []) : []).filter(x => x.name !== "OPERON");
  if (sub && sub.agent === "REVIEWER"){
    body.innerHTML = `<div class="s13det"><p class="s13dd">Built in. Reads a finished answer with fresh eyes and checks its claims against the files before you rely on it. Turn it on for a conversation from the Auto menu under the message box.</p></div>`; return; }
  if (sub && sub.agent){ const sp = all.find(x => x.name === sub.agent); if (sp) return detail(body, sp); }
  let q = "";
  body.innerHTML = `<div class="czrow1"><button class="czsel s13sel" id="s13f"></button><span class="sp"></span>
    <label class="czsearch">${G("Search", "search", 16)}<input id="s13q" placeholder="Search specialists…"><kbd>⌘</kbd><kbd>K</kbd></label>
    <button class="czbtn" id="s13add">${G("Add", "plus", 20)}<span>Add specialist</span>${G("CaretDown", "chevd", 16)}</button></div><div id="s13l"></div>`;
  const draw = () => {
    const m = x => !q || (x.display_name + " " + x.name + " " + (x.description || "")).toLowerCase().includes(q);
    const mine = all.filter(m).sort((a, b) => a.name.localeCompare(b.name)), bi = (!q || "reviewer".includes(q)) ? 1 : 0;
    body.querySelector("#s13f").innerHTML = `${{all: "All", personal: "Personal", builtin: "Built-in"}[filt]} (${filt === "all" ? all.length + 1 : filt === "personal" ? all.length : 1}) ${G("CaretDown", "chevd", 16)}`;
    const showMine = filt !== "builtin" && mine.length, showBi = filt !== "personal" && bi;
    const row = (x, tg) => `<div class="s13r ${x.enabled === false ? "off" : ""}" role="button" tabindex="0" data-a="${E(x.name)}" aria-label="View ${E(x.display_name)}"><div class="l">${agIco(x.icon_key)}<span class="n">${E(x.display_name || x.name)}</span></div>${tg}</div>`;
    body.querySelector("#s13l").innerHTML = !showMine && !showBi
      ? (!q && filt === "all" ? `<div class="s13em"><b>Add your first specialist agent</b><span>Combine a system prompt, skills, and connectors.</span></div>`
        : `<div class="s13em"><b>No agents match</b><span>${q ? `Nothing matches "${E(q)}".` : filt === "personal" ? "No personal specialists yet." : "No built-in specialists."}</span></div>`)
      : (showMine ? `<div class="s13sec"><div class="s13hd"><span class="h">Your specialist agents</span><span class="d">Added by you</span></div>${mine.map(x => row(x, czTgl(x.enabled !== false, `data-tg="${E(x.name)}" role="switch"`))).join("")}</div>` : "")
      + (showBi ? `<div class="s13sec ${showMine ? "sep" : ""}"><div class="s13hd"><span class="h">Built-in</span></div>${row({name: "REVIEWER", display_name: "Reviewer", icon_key: "owl"}, czTgl(true, 'data-dis="1" aria-disabled="true"'))}</div>` : "");
  };
  draw();
  const qi = body.querySelector("#s13q"); qi.oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
  body.querySelector("#s13f").onclick = e => csMenu(e.currentTarget, [["all", "All", all.length + 1], ["personal", "Personal", all.length], ["builtin", "Built-in", 1]]
    .map(([k, t, n]) => ({t: `${t} (${n})`, check: filt === k, fn: () => { filt = k; draw(); }})));
  body.querySelector("#s13add").onclick = e => csMenu(e.currentTarget, [
    {aic: "Chat", icon: "chatb", t: "Chat with Claude", fn: () => { document.querySelector("#cz")?.classList.remove("on"); go("#/new"); setTimeout(() => { const t = document.querySelector("#sprompt"); if (t){ t.value = "Help me create a new specialist agent: ask me what it should do, then write its name, a one-line description and its instructions."; t.dispatchEvent(new Event("input")); t.focus(); } }, 150); }},
    {aic: "Edit", icon: "edit", t: "Write from scratch", fn: () => window.specialistDialog && specialistDialog(null)}], {align: "right"});
  body.onclick = async e => {
    const tg = e.target.closest("[data-tg]");
    if (tg){ e.stopPropagation(); const on = !tg.classList.contains("on"); tg.classList.toggle("on", on); const x = all.find(y => y.name === tg.dataset.tg); if (x) x.enabled = on;
      tg.closest(".s13r").classList.toggle("off", !on); await apost("/api/specialist_enable", {name: tg.dataset.tg, enabled: on}).catch(() => {}); SPECIALISTS = null; return; }
    if (e.target.closest(".cztg")) return;
    const r = e.target.closest("[data-a]"); if (!r) return;
    if (r.dataset.a === "REVIEWER") return openCustomize("specialists", {agent: "REVIEWER", title: "Reviewer"});
    const x = all.find(y => y.name === r.dataset.a); if (x) openCustomize("specialists", {agent: x.name, title: x.display_name});
  };
  const k = ev => { if ((ev.metaKey || ev.ctrlKey) && ev.key === "k" && document.body.contains(qi)){ ev.preventDefault(); ev.stopImmediatePropagation(); qi.focus(); } else if (!document.body.contains(qi)) window.removeEventListener("keydown", k, true); };
  window.addEventListener("keydown", k, true);
};
})();

/* ---------------------------------------------------------------- Connectors: Claude Code's own, claude.ai ones included */
(function(){
const E = s => (typeof esc === "function" ? esc(s) : String(s ?? ""));
const G = (ai, svg, px) => (window.CS9 && CS9.fontOK && window.aic) ? aic(ai, px) : (typeof icon === "function" ? icon(svg) : "");
let filt = "all";
CZ_RENDER.connectors = async (body, sub, again) => {
  let d = await api("/api/connectors", again ? {refresh: "1"} : {}).catch(() => ({items: []}));
  const local = await api("/api/mcp").catch(() => []);
  let q = "";
  body.innerHTML = `<div class="czrow1"><button class="czsel" id="c13f"></button><span class="sp"></span>
    <label class="czsearch">${G("Search", "search", 16)}<input id="c13q" placeholder="Search connectors…"><kbd>⌘</kbd><kbd>K</kbd></label>
    <button class="czbtn" id="c13add">${G("Add", "plus", 20)}<span>Add connector</span>${G("CaretDown", "chevd", 16)}</button></div><div id="c13l"></div>`;
  const draw = () => {
    const items = d.items.slice();
    for (const l of local) if (!items.some(x => x.name === l.name)) items.push({name: l.name, source: "local", status: "unknown", target: l.target});
    const ok = x => (filt === "all" || (filt === "on" ? x.status === "connected" : x.status !== "connected")) && (!q || x.name.toLowerCase().includes(q));
    const n = items.filter(x => filt === "all" || (filt === "on" ? x.status === "connected" : x.status !== "connected")).length;
    body.querySelector("#c13f").innerHTML = `${{all: "All", on: "Connected", off: "Not connected"}[filt]} (${n}) ${G("CaretDown", "chevd", 16)}`;
    const row = x => `<div class="czsr c13r" title="${E(x.target || "")}"><span class="c13ic">${G("Connectors", "plug", 16)}</span><span class="nm">${E(x.name)}</span><span class="sp"></span>${
      x.status === "connected" ? `<span class="c13ok" title="Connected">${G("Check", "check", 16)}</span>`
      : x.status === "auth" ? `<span class="c13st">Needs sign-in</span>` : x.status === "failed" ? `<span class="c13st bad" title="${E(x.detail || "")}">Couldn't connect</span>` : ""}</div>`;
    const grp = (t, sub2, list, empty) => `<details class="czg" open><summary><b>${t}</b>${G("CaretDown", "chevd", 16)}<div class="czgd">${sub2}</div></summary>${list.length ? list.map(row).join("") : `<div class="czempty">${empty}</div>`}</details>`;
    const ca = items.filter(x => x.source === "claude.ai" && ok(x)).sort((a, b) => (a.status !== "connected") - (b.status !== "connected") || a.name.localeCompare(b.name));
    const lo = items.filter(x => x.source !== "claude.ai" && ok(x)).sort((a, b) => a.name.localeCompare(b.name));
    body.querySelector("#c13l").innerHTML = d.loading ? `<p class="muted small"><span class="spin"></span> Checking Claude Code's connectors…</p>`
      : grp("From your Claude account", "Connectors on claude.ai. Claude uses the connected ones in this app's conversations. Sign in to the others at claude.ai → Settings → Connectors, or in Claude Code's /mcp menu.", ca, q ? "No matches." : "None.")
      + grp("On this Mac", "MCP servers set up for Claude Code on this Mac.", lo, q ? "No matches." : "None yet. Add one with Add connector.")
      + `<details class="czg" open><summary><b>Research databases</b>${G("CaretDown", "chevd", 16)}<div class="czgd">Claude also reaches PubMed, NCBI, Ensembl, UniProt, ChEMBL, BioMart and other public databases straight from code, so they work without a connector. Some ask for a contact email: set it in Settings → General.</div></summary></details>`;
  };
  draw();
  if (d.loading){ const t = setInterval(async () => { if (!document.body.contains(body) || !document.querySelector("#c13l")){ clearInterval(t); return; }
    d = await api("/api/connectors").catch(() => d); if (!d.loading){ clearInterval(t); draw(); } }, 2000); }
  const qi = body.querySelector("#c13q"); qi.oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
  body.querySelector("#c13f").onclick = e => csMenu(e.currentTarget, [["all", "All"], ["on", "Connected"], ["off", "Not connected"]].map(([k, t]) => ({t, check: filt === k, fn: () => { filt = k; draw(); }})));
  body.querySelector("#c13add").onclick = e => csMenu(e.currentTarget, [
    {aic: "Chat", icon: "chatb", t: "Chat with Claude", fn: () => { document.querySelector("#cz")?.classList.remove("on"); go("#/new"); setTimeout(() => { const t = document.querySelector("#sprompt"); if (t){ t.value = "Help me add an MCP connector to Claude Code on this Mac: ask me which service, then set it up with `claude mcp add`."; t.dispatchEvent(new Event("input")); t.focus(); } }, 150); }},
    {aic: "Globe", icon: "globe", t: "Connect on claude.ai", fn: () => { window.open("https://claude.ai/settings/connectors", "_blank"); }},
    {aic: "ArrowClockwise", icon: "refresh", t: "Check again", fn: () => CZ_RENDER.connectors(body, sub, true)}], {align: "right"});
  const k = ev => { if ((ev.metaKey || ev.ctrlKey) && ev.key === "k" && document.body.contains(qi)){ ev.preventDefault(); ev.stopImmediatePropagation(); qi.focus(); } else if (!document.body.contains(qi)) window.removeEventListener("keydown", k, true); };
  window.addEventListener("keydown", k, true);
};
})();

/* ---------------------------------------------------------------- Add SSH host, laid out as Claude Science's */
czAddHost = function(body){
  const E = s => (typeof esc === "function" ? esc(s) : String(s ?? ""));
  let auth = "publickey";
  body.innerHTML = `<div class="h13"><p class="h13i">Pick a host alias from your <code>~/.ssh/config</code>, or type one. Dou Hua will use it as a compute provider through your own <code>ssh</code> — keys are never copied, and passwords are never saved. When it reads your <code>ssh</code> settings, or connects, commands in them can run too, without asking.</p>
    <div class="f" id="h13pickf" hidden><label>From ~/.ssh/config</label><button type="button" class="h13sel" id="h13pick"><span>Pick a host…</span>${(window.CS9 && CS9.fontOK && window.aic) ? aic("CaretDown", 16) : icon("chevd")}</button></div>
    <div class="f"><label for="h13a" id="h13al">Or type a host alias</label><input id="h13a" class="m13in" placeholder="e.g. biowulf, lab-gpu, coder.myworkspace" autocomplete="off" spellcheck="false"></div>
    <div class="f"><label for="h13c">Anything Dou Hua should know? (optional)</label><textarea id="h13c" class="m13in m13ta2" rows="3" placeholder="How do jobs run here — sbatch, qsub, or just bash? Is it OK to pip/conda install, and where should new envs go? Any partition, account, or module to use?"></textarea></div>
    <div class="f"><label>Authentication</label><div class="h13seg" role="radiogroup" aria-label="Authentication"><button type="button" role="radio" data-v="publickey" aria-checked="true" class="on">Public key</button><button type="button" role="radio" data-v="password" aria-checked="false">Password</button></div><p class="h13s" id="h13ah"></p></div>
    <details class="h13adv"><summary>Advanced (override ~/.ssh/config)</summary><div class="in">
      <p class="h13s">By default Dou Hua resolves connection details via <code>ssh -G &lt;alias&gt;</code> from your existing <code>~/.ssh/config</code>. Set these only if you need to override that.</p>
      <div class="f2"><label for="h13u">User</label><input id="h13u" class="m13in" placeholder="argocd"><p>Leave empty to use User from ~/.ssh/config</p></div>
      <div class="f2"><label for="h13p">Port</label><input id="h13p" class="m13in" placeholder="22"><p>Leave empty for 22 or Port from ~/.ssh/config</p></div>
      <div class="f2"><label for="h13k">Identity file</label><input id="h13k" class="m13in" placeholder="~/.ssh/id_ed25519"><p>Leave empty for ssh-agent / IdentityFile from ~/.ssh/config</p></div></div></details>
    <div id="h13err"></div>
    <p class="h13s">To change the connection settings, add this host again with the new settings — your saved settings are kept and only what you change is updated.</p>
    <p class="h13s">New to a university cluster such as Hoffman2? <button type="button" class="czlink h13g" id="h13guide">Use guided setup…</button></p>
    <div class="h13f"><button type="button" class="m13btn sec" id="h13go" disabled>Add</button></div></div>`;
  const $$ = s => body.querySelector(s), a = $$("#h13a"), go = $$("#h13go");
  const ah = () => { $$("#h13ah").innerHTML = auth === "password"
    ? "There's nothing to enter now. When you click Add, Dou Hua opens a Terminal window where you type the password once; it installs your key on the host so later connections need no password. The password is never saved. Hosts reached through <code>ProxyJump</code> still need key authentication."
    : "Uses your <code>ssh-agent</code> / <code>IdentityFile</code> from <code>~/.ssh/config</code> — the default."; };
  ah(); setTimeout(() => a.focus(), 0);
  a.oninput = () => { go.disabled = !a.value.trim(); };
  body.querySelectorAll(".h13seg [role=radio]").forEach(b => b.onclick = () => { auth = b.dataset.v;
    body.querySelectorAll(".h13seg [role=radio]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); }); ah(); });
  api("/api/sshhosts").then(hs => { if (!hs || !hs.length){ $$("#h13al").textContent = "Host alias"; return; }
    $$("#h13pickf").hidden = false;
    $$("#h13pick").onclick = e => csMenu(e.currentTarget, hs.map(h => ({t: h, check: a.value === h, fn: () => { a.value = h; $$("#h13pick span").textContent = h; $$("#h13pick span").classList.add("v"); a.oninput(); }})), {width: e.currentTarget.offsetWidth});
  }).catch(() => {});
  $$("#h13guide").onclick = () => { document.querySelector("#cz")?.classList.remove("on"); openSetup("cluster"); };
  const err = m => { $$("#h13err").innerHTML = m ? `<div class="m13cerr h13e" role="alert"><div><p class="t">Couldn't add SSH host</p><p>${E(m)}</p></div></div>` : ""; };
  const add = async () => {
    const alias = a.value.trim(); if (!alias || go.disabled) return;
    go.disabled = true; go.textContent = "Adding…"; err("");
    try {
      if (auth === "password"){ await apost("/api/cluster_copykey", {alias}); go.textContent = "Add"; go.disabled = false;
        err(""); $$("#h13err").innerHTML = `<p class="h13s">A Terminal window is open: type the password there. When it says it's done, click Add again with Public key.</p>`;
        body.querySelector('.h13seg [data-v=publickey]').click(); return; }
      const r = await apost("/api/host_add", {alias, context: $$("#h13c").value, user: $$("#h13u").value, port: $$("#h13p").value, identity: $$("#h13k").value});
      if (r && r.error) throw new Error(r.error);
      if (typeof loadHosts === "function") await loadHosts(true);
      if (typeof czToast === "function") czToast(`Added ${r.alias} · ${r.scheduler} · ${r.scratch}`);
      openCustomize("compute");
    } catch (e){ go.textContent = "Add"; go.disabled = false; err(String(e && e.message || e)); }
  };
  go.onclick = add; a.onkeydown = e => { if (e.key === "Enter") add(); };
};
