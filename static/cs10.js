/* ============================================================================
   Dou Hua — v10 layer: the file viewer, rebuilt from Claude Science's
   own preview components (header, one preview per file kind, Show changes,
   the ⋮ menu, provenance, fullscreen). Loaded after cs9.js.
   ========================================================================== */
(function(){
"use strict";
const CS10 = window.CS10 = window.CS10 || {};
const NPM = "https://cdn.jsdelivr.net/npm/";
const U = {
  prismCore: NPM + "prismjs@1.30.0/components/prism-core.min.js",
  prismAuto: NPM + "prismjs@1.30.0/plugins/autoloader/prism-autoloader.min.js",
  prismComp: NPM + "prismjs@1.30.0/components/",
  pdf: NPM + "pdfjs-dist@3.11.174/build/pdf.min.js",
  pdfWorker: NPM + "pdfjs-dist@3.11.174/build/pdf.worker.min.js",
  utif: NPM + "utif@3.1.0/UTIF.js",
  xlsx: NPM + "xlsx@0.18.5/dist/xlsx.full.min.js",
  mammoth: NPM + "mammoth@1.8.0/mammoth.browser.min.js",
  hyparquet: NPM + "hyparquet@1.35.1/+esm",
  hypcomp: NPM + "hyparquet-compressors@1.1.5/+esm",
  igv: NPM + "igv@3.8.0/dist/igv.min.js",
  igvSri: "sha384-RU/EIuOml7JbTpYx7gOgVqGoNG2Kj/Fye4aNzlnJnan6mgMXATHJSjcs2xA1LSyT",
};
const KB = 1024, MB = 1024 * 1024;
const g = (n, px = 16, o) => (window.aic ? window.aic(n, px, o) : "");
const E = s => (typeof esc === "function" ? esc(s) : String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
const sizeStr = n => { n = +n || 0; return n < 1024 ? `${n} B` : n < MB ? `${(n / 1024).toFixed(1)} KB` : `${(n / MB).toFixed(1)} MB`; };
const mbCeil = n => (Math.ceil(n / MB * 10) / 10).toFixed(1);
const toast = t => (typeof czToast === "function" ? czToast(t) : console.log(t));

/* ---------------------------------------------------------------- file kinds (Claude Science's bm) */
const TEXT_EXT = new Set("fasta fa fas fna faa ffn frn gff gb gbk genbank sbol jbei txt json yaml yml xml log ini env".split(" "));
const CODE_EXT = new Set("py r sh bash ts tsx js jsx mjs cjs go rs rb pl jl sql toml cfg conf".split(" "));
const STRUCT = new Set("pdb cif mmcif ent bcif".split(" ")), MSA = new Set("aln clustal clustalw sto stockholm stk afa mfa".split(" "));
const MOL = new Set("sdf mol mol2 xyz gro cube".split(" "));
const GENOME = new Set("bam vcf vcf.gz bed bed.gz bigwig bw wig gff3 gtf seg".split(" "));
const IMG = new Set("png jpg jpeg gif webp svg bmp avif tif tiff".split(" "));
function ext2(name){ const s = String(name || "").toLowerCase(); for (const d of ["vcf.gz", "bed.gz"]) if (s.endsWith("." + d)) return d; const i = s.lastIndexOf("."); return i < 0 ? "" : s.slice(i + 1); }
function kindOf(ct, name){
  ct = String(ct || "").toLowerCase().split(";")[0].trim(); const e = ext2(name);
  if (ct === "application/x-plan") return "plan";
  if (e === "ipynb") return "notebook";
  if (STRUCT.has(e) || MSA.has(e) || MOL.has(e)) return "text";      // Claude Science draws these in 3D; here they open as text
  if (GENOME.has(e)) return "genome";
  if (e === "tex" || e === "latex") return "latex";
  if (/^image\//.test(ct) || IMG.has(e)) return "image";
  if (/^video\//.test(ct) || ["mp4", "webm", "mov", "m4v"].includes(e)) return "video";
  if (/^audio\//.test(ct) || ["mp3", "wav", "ogg", "m4a", "flac", "aac"].includes(e)) return "audio";
  if (ct === "application/pdf" || e === "pdf") return "pdf";
  if (ct === "text/csv" || ct === "text/tab-separated-values" || e === "csv" || e === "tsv") return "csv";
  if (e === "parquet") return "parquet";
  if (["xlsx", "xls", "ods"].includes(e)) return "spreadsheet";
  if (e === "md" || e === "markdown" || ct === "text/markdown") return "markdown";
  if (e === "docx") return "docx";
  if (e === "html" || e === "htm" || ct === "text/html") return "html";
  if (/^text\//.test(ct) || /json|yaml|xml/.test(ct) || TEXT_EXT.has(e) || CODE_EXT.has(e)) return "text";
  return "unsupported";
}
CS10.kindOf = kindOf;
const CT_LANG = {"application/json":"json","application/x-ipynb+json":"json","text/javascript":"javascript","application/javascript":"javascript","text/typescript":"typescript","text/html":"html","text/css":"css","text/markdown":"markdown","text/x-python":"python","text/x-r":"r","text/x-sh":"bash","text/x-sql":"sql","text/x-toml":"toml","text/x-java":"java","text/x-c":"c","text/x-cpp":"cpp","text/x-go":"go","text/x-rust":"rust","text/xml":"xml","application/xml":"xml","text/yaml":"yaml","application/x-yaml":"yaml","text/x-latex":"latex","application/x-latex":"latex"};
const EXT_LANG = {".py":"python",".r":"r",".sh":"bash",".bash":"bash",".ts":"typescript",".tsx":"tsx",".js":"javascript",".jsx":"jsx",".mjs":"javascript",".cjs":"javascript",".go":"go",".rs":"rust",".rb":"ruby",".pl":"perl",".jl":"julia",".sql":"sql",".toml":"toml",".json":"json",".yaml":"yaml",".yml":"yaml",".xml":"xml",".html":"html",".css":"css",".md":"markdown",".tex":"latex",".c":"c",".h":"c",".cpp":"cpp",".hpp":"cpp",".java":"java"};
function csLang(ct, name){ const r = CT_LANG[String(ct || "").toLowerCase().split(";")[0].trim()]; if (r) return r; const n = String(name || ""), i = n.lastIndexOf("."); if (i >= 0 && EXT_LANG[n.slice(i).toLowerCase()]) return EXT_LANG[n.slice(i).toLowerCase()]; return "text"; }
const langOf = name => csLang("", name);
const PRISM_NAME = {html: "markup", xml: "markup", text: null};

/* ---------------------------------------------------------------- loaders */
const _ld = {};
const script = (src, sri) => _ld[src] ||= new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; if (sri){ s.integrity = sri; s.crossOrigin = "anonymous"; } s.onload = ok; s.onerror = () => { delete _ld[src]; bad(new Error("Couldn't load the previewer — check your internet connection.")); }; document.head.appendChild(s); });
let _prism = null;
function prism(){ return _prism ||= (async () => { window.Prism = window.Prism || {}; window.Prism.manual = true; await script(U.prismCore); await script(U.prismAuto); Prism.plugins.autoloader.languages_path = U.prismComp; return Prism; })().catch(e => { _prism = null; throw e; }); }
function highlightInto(el, text, lang){            // kept for other callers: highlight a <code> in place
  lang = PRISM_NAME[lang] !== undefined ? PRISM_NAME[lang] : lang;
  if (!lang || !el) return;
  prism().then(P => {
    const done = () => { if (!el.isConnected || !P.languages[lang]) return; try { el.innerHTML = P.highlight(text, P.languages[lang], lang); } catch (e) {} };
    P.languages[lang] ? done() : P.plugins.autoloader.loadLanguages([lang], done);
  }).catch(() => {});
}
CS10.highlightInto = highlightInto;
async function fetchOK(url, opt){ const r = await fetch(url, opt); if (!r.ok && r.status !== 206) throw new Error(r.status === 404 ? "This file is no longer available." : `Couldn't load the file (HTTP ${r.status}).`); return r; }
async function getBuf(url){ return (await fetchOK(url)).arrayBuffer(); }
async function getText(url, max){
  const r = await fetchOK(url, max ? {headers: {Range: `bytes=0-${max - 1}`}} : undefined);
  const b = await r.arrayBuffer(); const total = +((r.headers.get("content-range") || "").split("/")[1]) || b.byteLength;
  return {text: new TextDecoder("utf-8").decode(b), partial: total > b.byteLength, total};
}

/* ---------------------------------------------------------------- small views */
const spin = () => `<div class="v10-c64"><div class="v10-spin"></div></div>`;
const PRE = t => (String(t).startsWith("\n") ? "\n" : "") + E(t);
const bidi = v => typeof v !== "string" ? (v == null ? "" : String(v)) : v.replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, c => `[U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}]`);
const ERR_SVG = `<svg class="v10-erri" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
const errBox = msg => `<div class="v10-c64 v10-err"><div class="v10-tc">${ERR_SVG}<p>${E(msg)}</p></div></div>`;
function flatTokens(toks, cls, out){
  for (const t of toks){
    if (typeof t === "string"){ out.push([t, cls]); continue; }
    const c = cls.concat("token", t.type, t.alias ? [].concat(t.alias) : []);
    if (typeof t.content === "string") out.push([t.content, c]); else flatTokens(Array.isArray(t.content) ? t.content : [t.content], c, out);
  }
  return out;
}
function codeHTML(text, {numbers = true, start = 1, tokens = null, markLast = false} = {}){
  if (String(text ?? "") === "") return `<pre class="v10-pre"><code class="v10-src"></code></pre>`;   // an empty cell shows no line at all
  const t = String(text ?? "").replace(/\n$/, "");
  const segs = tokens ? flatTokens(tokens, [], []) : [[t, []]];
  const lines = [[]];
  for (const [str, cls] of segs){ const parts = str.split("\n");
    parts.forEach((p, k) => { if (k) lines.push([]); if (p) lines[lines.length - 1].push(cls.length ? `<span class="${cls.join(" ")}">${E(p)}</span>` : E(p)); }); }
  const w = `${String((tokens ? tokens.length : 1) + start).length}.25em`;   // react-syntax-highlighter: top-level token count + 1
  const row = (l, i) => (numbers ? `<span class="v10-ln" style="min-width:${w}">${i + start}</span>` : "") + l.join("");
  return `<pre class="v10-pre"><code class="v10-src">${lines.map((l, i) => markLast && i === lines.length - 1 ? `<span class="v11-errl" title="Click to toggle traceback">${row(l, i)}</span>` : row(l, i)).join("\n")}</code></pre>`;
}
function mountCode(host, text, lang, opt = {}){
  host.insertAdjacentHTML("beforeend", codeHTML(text, opt)); const pre = host.lastElementChild; if (opt.post) opt.post(pre);
  const pl = PRISM_NAME[lang] !== undefined ? PRISM_NAME[lang] : lang;
  if (pl) prism().then(P => {
    const done = () => { if (!pre.isConnected || !P.languages[pl]) return;
      try { const toks = P.tokenize(String(text ?? "").replace(/\n$/, ""), P.languages[pl]); const tmp = document.createElement("div"); tmp.innerHTML = codeHTML(text, Object.assign({}, opt, {tokens: toks})); const np = tmp.firstElementChild; pre.replaceWith(np); if (opt.post) opt.post(np); if (opt.done) opt.done(np); } catch (e) {} };
    P.languages[pl] ? done() : P.plugins.autoloader.loadLanguages([pl], done);
  }).catch(() => {});
  return pre;
}
CS10.mountCode = mountCode;

/* horizontal-scroll hint: fades + "N columns →" pill for 2.5 s (Claude Science's HScrollHint) */
function hscroll(box, scroller, label){
  box.insertAdjacentHTML("beforeend", `<div class="v10-fade r" aria-hidden="true"></div><div class="v10-fade l" aria-hidden="true"></div>`);
  const pill = document.createElement("div"); pill.className = "v10-pill"; pill.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 8 4 4-4 4"/><path d="M2 12h20"/><path d="m6 8-4 4 4 4"/></svg>${E(label || "Scroll")} →`;
  let show = true; const fr = box.querySelector(".v10-fade.r"), fl = box.querySelector(".v10-fade.l");
  const upd = () => { const max = scroller.scrollWidth - scroller.clientWidth; const r = max > 8 && scroller.scrollLeft < max - 8, l = scroller.scrollLeft > 8;
    fr.classList.toggle("on", r); fl.classList.toggle("on", l); if (show && r){ if (!pill.isConnected) box.appendChild(pill); } else pill.remove(); };
  scroller.addEventListener("scroll", () => { show = false; upd(); }, {passive: true});
  new ResizeObserver(upd).observe(scroller); setTimeout(() => { show = false; upd(); }, 2500); upd();
}

/* tables: Claude Science's CSV / spreadsheet table is a TableVirtuoso: only the rows in view are in the DOM (no overscan),
   so — as there — the auto-layout column widths follow the rows on screen */
function tableView(host, head, rows, {label, cellStyle, headHTML, boxClass = "v10-tbox"} = {}){
  host.innerHTML = `<div class="${boxClass}"><div class="v10-tsc"><table class="v10-tbl"><thead><tr>${headHTML || head.map((h, i) => `<th style="${cellStyle ? cellStyle(-1, i) : ""}">${E(bidi(h))}</th>`).join("")}</tr></thead><tbody></tbody></table></div></div>`;
  const box = host.firstElementChild, sc = box.querySelector(".v10-tsc"), tb = box.querySelector("tbody"), th = box.querySelector("thead");
  let rh = 37, a = -1, b = -1;
  const rowHTML = r => { const row = rows[r] || []; let h = `<tr data-index="${r}">`;
    for (let c = 0; c < row.length; c++) h += `<td style="${cellStyle ? cellStyle(r, c) : ""}">${E(bidi(row[c] ?? ""))}</td>`; return h + "</tr>"; };
  const filler = px => `<tr><td style="border:0;height:${px}px;padding:0"></td></tr>`;
  const draw = force => {
    const vh = sc.clientHeight, hh = th.offsetHeight, top = sc.scrollTop;
    const s0 = Math.min(rows.length, Math.max(0, Math.floor(top / rh)));
    const e0 = Math.min(rows.length, Math.max(s0 + 1, Math.ceil((top + Math.max(0, vh - hh)) / rh)));
    if (!force && s0 === a && e0 === b) return; a = s0; b = e0;
    let h = s0 > 0 ? filler(s0 * rh) : "";
    for (let r = s0; r < e0; r++) h += rowHTML(r);
    if (e0 < rows.length) h += filler((rows.length - e0) * rh);
    tb.innerHTML = h;
    /* row size from an inner row: with collapsed borders a row next to a filler loses half a border */
    const drawn = tb.querySelectorAll("tr[data-index]"), probe = drawn[1] || drawn[0], m = probe ? probe.getBoundingClientRect().height : 0;
    if (m > 0 && Math.abs(m - rh) > .25){ rh = m; draw(true); }
  };
  sc.addEventListener("scroll", () => draw(), {passive: true});
  new ResizeObserver(() => draw()).observe(sc);
  draw(true);
  hscroll(box, sc, label || `${head.length} columns`);
  return box;
}
/* Claude Science's CSV reader: trims leading/trailing line breaks, splits on lines first (quotes never span lines),
   trims every field; a row keeps its own number of cells */
function parseCSVLines(t, d){
  if (!/\S/.test(t)) return [];
  let a = 0, b = t.length; const nl = c => c === 10 || c === 13;
  while (a < b && nl(t.charCodeAt(a))) a++; while (b > a && nl(t.charCodeAt(b - 1))) b--;
  return t.slice(a, b).split(/\r?\n/).map(line => { const out = []; let f = "", q = false;
    for (let i = 0; i < line.length; i++){ const c = line[i];
      if (c === '"'){ if (q && line[i + 1] === '"'){ f += '"'; i++; } else q = !q; }
      else if (c === d && !q){ out.push(f.trim()); f = ""; }
      else f += c; }
    out.push(f.trim()); return out; });
}
/* rows with bidi controls: each control is shown as [U+XXXX], with Claude Science's 4000-per-row budget */
const BIDI_RE = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/;
function bidiRows(rows){
  for (const row of rows){ let left = 4000, cut = false;
    for (let i = 0; i < row.length; i++){ const v = row[i];
      if (v.length > left && v.length - v.replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "").length > left){ row[i] = cut ? "…" : "[not shown: too many invisible characters in this row]"; cut = true; continue; }
      row[i] = bidi(v); left -= (row[i].length - v.length) / 7; } }
  return rows;
}

/* ---------------------------------------------------------------- previews */
const P = {};
P.text = async (body, it) => {
  body.innerHTML = spin();
  let {text} = it.text != null ? {text: it.text} : await getText(it.url);
  text = bidi(text);
  if (text.length > 512 * KB){
    body.innerHTML = `<div class="v10-big"><div class="v10-bigbar"><div class="v10-banner"><span>Large file (${E(sizeStr(it.size || text.length))}) — highlighting disabled, showing first 256 KB.</span><a class="v10-btn sec" href="${E(it.url)}" download="${E(it.filename || "")}">Download full file</a></div></div><pre class="v10-bigpre">${E(text.slice(0, 256 * KB))}\n… (truncated)</pre></div>`;
    return;
  }
  body.innerHTML = `<div class="v10-codewrap"></div>`;
  mountCode(body.firstElementChild, text, it.lang !== undefined ? it.lang : csLang(it.content_type, it.filename));
};
/* .tex: typeset like Claude Science (static/latex.js); without it, or if it fails, the source is shown */
P.latex = async (body, it) => {
  body.innerHTML = spin();
  const {text} = it.text != null ? {text: it.text} : await getText(it.url);
  let html = null;
  if (window.CSLatex) try { html = await window.CSLatex.toHTML(text); } catch (e) { console.warn("latex preview", e); }
  if (html == null) return P.text(body, Object.assign({}, it, {text, lang: "latex"}));
  body.innerHTML = `<div class="v11-ltx"><div><div class="v11-ltxw"><div class="v11-ltxn" data-latex-preview-notice><div class="box"><span class="ic">${g("Info", 20)}</span><div class="tx">This preview doesn't run LaTeX, so some text and numbers can differ from a compiled PDF.</div></div></div><div class="latex-content">${html}</div></div></div></div>`;
  window.CSLatex.wire(body.querySelector(".latex-content"));
};
P.markdown = async (body, it) => {
  body.innerHTML = spin();
  const {text} = it.text != null ? {text: it.text} : await getText(it.url);
  body.innerHTML = `<div class="v10-doc"><div class="prose sm v10-docin">${md(text)}</div></div>`;
  docFinish(body.querySelector(".v10-docin"), it);
  try { hl(body); } catch (e) {}
};
/* Claude Science shows markdown files as a "document" (MarkdownPreview, variant "document"): grid tables whose short
   cells don't wrap, code blocks with copy / wrap buttons, and `name` code as a file chip when it names a project file. */
const docText = c => (c.textContent || "").replace(/\u200B/g, "");
/* Claude Science's code block: relative group (my-2 in chat; inside a my-3 rounded bg-bg-400 frame in documents),
   a copy button and, when the lines overflow, a wrap toggle; both show on hover */
function codeBlocks(root, chat){
  root.querySelectorAll("pre").forEach(pre => {
    if (pre.parentElement && pre.parentElement.classList.contains("v10-cbi")) return;
    if (chat && pre.closest(".steps, .cs-cellins, .askbox, .v10-cbi, .ububble, .uturn")) return;
    const inner = document.createElement("div"); inner.className = "v10-cbi" + (chat ? " chat" : "");
    if (chat){ pre.replaceWith(inner); inner.appendChild(pre); }
    else { const w = document.createElement("div"); w.className = "v10-cbw"; pre.replaceWith(w); w.appendChild(inner); inner.appendChild(pre); }
    const code = pre.querySelector("code"), lang = code && (code.className.match(/language-([\w+#-]+)/) || [])[1];
    if (code){ code.classList.add("cs-code"); if (lang) code.dataset.lang = lang; }
    inner.insertAdjacentHTML("afterbegin", `<div class="v10-cbtools"><button type="button" class="v10-cbb" data-cb="wrap" aria-pressed="false" aria-label="Wrap lines" title="Wrap lines" hidden><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="6" y2="6"/><path d="M3 12h15a3 3 0 1 1 0 6h-4"/><polyline points="16 16 14 18 16 20"/><line x1="3" x2="10" y1="18" y2="18"/></svg></button><button type="button" class="v10-cbb" data-cb="copy" aria-label="Copy to clipboard" title="Copy to clipboard">${g("Copy", 16)}</button></div>`);
    const fit = () => { const b = inner.querySelector('[data-cb="wrap"]'); if (!b || b.getAttribute("aria-pressed") === "true") return; b.hidden = !(pre.scrollWidth > pre.clientWidth + 1); };
    requestAnimationFrame(fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(inner);
  });
}
CS10.codeBlocks = codeBlocks;
document.addEventListener("click", e => {
  const b = e.target.closest(".v10-cbb"); if (!b) return; e.stopPropagation();
  const inner = b.closest(".v10-cbi"), pre = inner && inner.querySelector("pre"); if (!pre) return;
  if (b.dataset.cb === "copy"){ navigator.clipboard.writeText(pre.innerText.replace(/\n$/, "")).catch(() => {});
    const h = b.innerHTML; b.innerHTML = g("Check", 16); setTimeout(() => { b.innerHTML = h; }, 2000); return; }
  const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on));
  b.setAttribute("aria-label", on ? "Unwrap lines" : "Wrap lines"); b.title = b.getAttribute("aria-label"); pre.classList.toggle("wrapped", on);
}, true);
/* chat replies: give every code block in the conversation the same treatment as it is rendered or streamed */
(function chatCode(){
  const run = () => { const c = document.getElementById("conv"); if (c) c.querySelectorAll(".turn.prose pre").length && codeBlocks(c, true); };
  let t = 0; new MutationObserver(() => { if (!t) t = requestAnimationFrame(() => { t = 0; run(); }); })
    .observe(document.body, {childList: true, subtree: true});
})();
function docFinish(root, it){
  if (!root) return;
  root.querySelectorAll(".tw").forEach(tw => {
    const t = tw.querySelector("table"); if (!t) return;
    tw.className = "v10-grid"; let wraps = false;
    t.querySelectorAll("th,td").forEach(c => { const x = docText(c), long = x.length > 24;
      c.classList.add(long ? "long" : "nw"); if (long && !/^[!-~]+$/.test(x.trim())) wraps = true; });
    t.querySelectorAll("tr").forEach(r => { if (!r.querySelector(".long")) r.classList.add("mid"); });
    const hs = [...t.querySelectorAll("thead tr:first-child > th")];
    if (hs.length > 1 && !docText(hs[0]).length) t.classList.add("stick1");
    if (!wraps) tw.classList.add("brk");          // tables of short cells may widen past the text column
  });
  codeBlocks(root, false);
  const info = it && it.info, codes = [...root.querySelectorAll("code")].filter(c => !c.closest("pre"));
  if (!info || !info.project_id || !codes.length) return;
  const names = [...new Set(codes.map(c => c.textContent.trim()).filter(x => x && x.length <= 300))].slice(0, 400);
  api("/api/proj_names", {org: info.from_org || S.org, project: info.project_id, names: names.join("\n")}).then(hit => {
    if (!hit || !root.isConnected) return;
    codes.forEach(c => { const h = hit[c.textContent.trim()]; if (!h) return;
      c.classList.add("artc"); c.dataset.vid = h[1]; c.dataset.name = c.textContent.trim(); c.setAttribute("role", "button"); c.tabIndex = 0; });
  }).catch(() => {});
}
/* Word: Claude Science reads word/document.xml itself — paragraphs as plain text (tabs and line breaks become spaces),
   Title/Heading styles as h1–h3, numbered or "List…" paragraphs as bullets, tables as grids. */
const WNS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", MCNS = "http://schemas.openxmlformats.org/markup-compatibility/2006";
const wSkip = e => (e.namespaceURI === WNS && e.localName === "del") || (e.namespaceURI === MCNS && e.localName === "Fallback");
const wNorm = t => String(t || "").replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim();
function wText(e){ const out = [], st = []; for (let i = e.children.length - 1; i >= 0; i--) st.push(e.children[i]);
  while (st.length){ const r = st.pop(); if (wSkip(r)) continue;
    if (r.namespaceURI === WNS){ if (r.localName === "t"){ out.push(r.textContent || ""); continue; } if (r.localName === "tab" || r.localName === "br" || r.localName === "cr"){ out.push(" "); continue; } }
    for (let i = r.children.length - 1; i >= 0; i--) st.push(r.children[i]); }
  return out.join("").trim(); }
function wAll(e, name){ const out = [], st = []; for (let i = e.children.length - 1; i >= 0; i--) st.push(e.children[i]);
  while (st.length){ const o = st.pop(); if (wSkip(o)) continue; if (o.namespaceURI === WNS && o.localName === name) out.push(o); else for (let i = o.children.length - 1; i >= 0; i--) st.push(o.children[i]); }
  return out; }
function wAttr(e, n){ const v = e.getAttributeNS ? e.getAttributeNS(WNS, n) : null; if (v) return v; for (const a of Array.from(e.attributes)) if (a.localName === n || a.name.split(":").pop() === n) return a.value; return null; }
function wChild(e, n){ for (const c of Array.from(e.children)) if (c.namespaceURI === WNS && c.localName === n) return c; return null; }
function wKids(e){ const out = [], lists = [Array.from(e.children)], idx = [0];
  while (lists.length){ const L = lists[lists.length - 1], i = idx[idx.length - 1]; if (i >= L.length){ lists.pop(); idx.pop(); continue; } idx[idx.length - 1] = i + 1;
    const c = L[i]; if (c.namespaceURI !== WNS) continue; if (c.localName === "sdt"){ const sc = wChild(c, "sdtContent"); if (sc){ lists.push(Array.from(sc.children)); idx.push(0); } } else out.push(c); }
  return out; }
function wXml(t){ if (/<!DOCTYPE/i.test(t)) throw new Error("DOCTYPE is not allowed in document.xml"); const d = new DOMParser().parseFromString(t.replace(/^\s*<\?xml[^>]*\?>/i, ""), "application/xml");
  if (d.getElementsByTagName("parsererror").length) throw new Error("document.xml is malformed"); return d; }
function docxBlocks(parts){
  const root = wXml(parts.documentXml).documentElement, bodyEl = root && root.namespaceURI === WNS && root.localName === "document" ? wChild(root, "body") : null;
  if (!bodyEl) throw new Error("no w:body in document.xml");
  const blocks = [];
  for (const el of wKids(bodyEl)){
    if (el.localName === "p"){ const text = wNorm(wText(el)); if (!text) continue;
      const pPr = wChild(el, "pPr"), ps = pPr && wChild(pPr, "pStyle"), sty = ((ps && wAttr(ps, "val")) || "").toLowerCase(); let kind;
      if (sty.startsWith("title")) kind = "h1";
      else if (sty.startsWith("heading")){ const l = Number((sty.match(/\d+/) || ["1"])[0]); kind = l <= 1 ? "h1" : l === 2 ? "h2" : "h3"; }
      else { const np = pPr && wChild(pPr, "numPr"), nid = np && wChild(np, "numId"); kind = (np ? ((nid ? wAttr(nid, "val") : null) !== "0") : sty.startsWith("list")) ? "li" : "p"; }
      blocks.push({kind, text}); }
    else if (el.localName === "tbl"){ const rows = [];
      for (const tr of wKids(el)){ if (tr.localName !== "tr") continue; const row = [];
        for (const tc of wKids(tr)){ if (tc.localName !== "tc") continue; row.push(wNorm(wAll(tc, "p").map(wText).join(" "))); }
        if (row.some(c => c.length)) rows.push(row); }
      if (rows.length) blocks.push({kind: "table", rows}); }
  }
  let words = 0; const cnt = t => { if (t) words += t.split(/\s+/).filter(Boolean).length; };
  blocks.forEach(b => b.kind === "table" ? b.rows.forEach(r => r.forEach(cnt)) : cnt(b.text));
  let modified = null;
  try { if (parts.coreXml){ const cd = wXml(parts.coreXml), m = cd.getElementsByTagNameNS("http://purl.org/dc/terms/", "modified")[0], t = m && m.textContent.trim(), ms = t ? Date.parse(t) : NaN; if (Number.isFinite(ms)) modified = new Date(ms); } } catch (e) {}
  return {blocks, words, modified};
}
function docxLimit(blocks){ const L = {maxBlocks: 3000, maxChars: 600000, maxCells: 4000}, out = []; let chars = 0, cells = 0, trunc = false;
  for (const b of blocks){ if (out.length >= L.maxBlocks || chars >= L.maxChars){ trunc = true; break; }
    if (b.kind !== "table"){ const room = L.maxChars - chars; chars += b.text.length; if (b.text.length > room){ trunc = true; out.push(Object.assign({}, b, {text: b.text.slice(0, room)})); } else out.push(b); continue; }
    const rows = []; let cut = false;
    for (const r of b.rows){ if (rows.length >= 2 && (chars >= L.maxChars || cells >= L.maxCells)){ cut = true; break; } const row = [];
      for (const c of r){ if (row.length && (chars >= L.maxChars || cells >= L.maxCells)){ cut = true; break; } const room = Math.max(0, L.maxChars - chars); chars += Math.max(c.length, 1); cells++; if (c.length > room){ cut = true; row.push(c.slice(0, room)); } else row.push(c); }
      rows.push(row); }
    if (cut) trunc = true; out.push(cut ? {kind: "table", rows} : b); }
  return {blocks: out, truncated: trunc}; }
P.docx = async (body, it) => {
  if ((it.size || 0) > 2 * MB) return P.unsupported(body, Object.assign({}, it, {noProbe: true}));
  body.innerHTML = spin();
  const m = /[?&]vid=([0-9a-f-]{36})/.exec(it.url || ""), org = /[?&]org=([^&]+)/.exec(it.url || "");
  let parts;
  try { const r = await fetch(`/api/docx_parts?vid=${m ? m[1] : ""}${org ? "&org=" + org[1] : ""}`); parts = await r.json(); if (!r.ok || parts.error) throw new Error(parts.error || "unreadable"); }
  catch (e) { return P.unsupported(body, Object.assign({}, it, {noProbe: true})); }
  let d; try { d = docxBlocks(parts); } catch (e) { return P.unsupported(body, Object.assign({}, it, {noProbe: true})); }
  if (!d.blocks.length){ body.innerHTML = `<div class="v10-c64 v10-muted">No text could be extracted from this document.</div>`; return; }
  const {blocks, truncated} = docxLimit(d.blocks);
  const meta = [`${d.words.toLocaleString("en-US")} ${d.words === 1 ? "word" : "words"}`, d.modified ? `modified ${d.modified.toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric"})}` : null].filter(Boolean).join("  ·  ");
  let h = "", ul = [];
  const flush = () => { if (ul.length){ h += `<ul>${ul.join("")}</ul>`; ul = []; } };
  for (const b of blocks){
    if (b.kind === "li"){ ul.push(`<li>${E(bidi(b.text))}</li>`); continue; }
    flush();
    if (b.kind === "table"){ const [hd, ...rs] = b.rows; if (!hd) continue;
      h += `<div class="tw"><table><thead><tr>${hd.map(c => `<th scope="col">${E(bidi(c))}</th>`).join("")}</tr></thead>${rs.length ? `<tbody>${rs.map(r => `<tr>${r.map(c => `<td>${E(bidi(c))}</td>`).join("")}</tr>`).join("")}</tbody>` : ""}</table></div>`; }
    else h += `<${b.kind}>${E(bidi(b.text))}</${b.kind}>`;
  }
  flush();
  body.innerHTML = `<div class="v10-docx"><div class="v10-dxin"><div class="v10-dxmeta">${E(meta)}</div><div class="v10-dxbody">${h}</div>${truncated ? `<div class="v10-dxmore">This document is longer than the preview shows. Download the file for the rest.</div>` : ""}</div></div>`;
};
P.csv = async (body, it) => {
  body.innerHTML = spin();
  const {text, partial} = await getText(it.url, 40 * MB);
  const tsv = ext2(it.filename) === "tsv" || /tab-separated/.test(it.content_type || "");
  const rows = parseCSVLines(text, tsv ? "\t" : ","); if (partial && rows.length > 1) rows.pop();
  if (!rows.length){ body.innerHTML = `<div class="v10-empty">This file is empty.</div>`; return; }
  if (BIDI_RE.test(text)) bidiRows(rows);
  const head = rows[0] || [], data = rows.slice(1);
  tableView(body, head, data, {label: `${head.length} columns`});
  if (partial) body.firstElementChild.insertAdjacentHTML("beforeend", `<div class="v10-tfoot">Showing the first ${data.length.toLocaleString()} rows (first 40 MB) — download to view the whole file.</div>`);
};
/* spreadsheets: Claude Science's own xlsx reader (its preview worker, served from the local Claude Science install)
   gives the same cell text (raw numbers, ISO dates, TRUE→true), fills, font colours, bold and colour scales;
   SheetJS is the fallback when that worker isn't installed */
let csSheetWorker = null;
async function csSheetWorkerOK(){
  if (csSheetWorker === null) csSheetWorker = fetch("/csworker/spreadsheet.js").then(r => r.ok).catch(() => false);
  return csSheetWorker;
}
P.spreadsheet = async (body, it) => {
  const size = it.size || 0;
  const tooBig = n => `Spreadsheet is ${mbCeil(n)} MB — too large to preview (limit 10 MB). Download to open locally.`;
  if (size > 10 * MB){ body.innerHTML = errBox(tooBig(size)); return; }
  body.innerHTML = spin();
  const buf = await getBuf(it.url); if (buf.byteLength > 10 * MB){ body.innerHTML = errBox(tooBig(buf.byteLength)); return; }
  if (!(await csSheetWorkerOK())) return sheetJSPreview(body, it, buf);
  const res = await new Promise(done => {
    let w = new Worker("/csworker/spreadsheet.js", {type: "module"}), timer;
    const end = v => { clearTimeout(timer); if (w){ w.terminate(); w = null; } done(v); };
    timer = setTimeout(() => end({error: "Couldn't load the spreadsheet previewer — download to open locally."}), 30000);
    w.onmessage = ev => { const d = ev.data || {};
      if (d.type === "ready"){ clearTimeout(timer); timer = setTimeout(() => end({error: "Spreadsheet is too complex to preview — download to open locally."}), 10000); w.postMessage({buf}, [buf]); return; }
      if (d.ok) end({sheets: d.sheets, totalSheets: d.totalSheets});
      else { console.error("SpreadsheetPreview: worker parse failed", d.error); end({error: d.reason === "limits" ? "Spreadsheet is too complex to preview — download to open locally." : "Couldn't preview this spreadsheet. Only .xlsx is currently supported — download the file to open it locally."}); } };
    w.onerror = ev => { console.error("SpreadsheetPreview: worker error", ev); end({error: "Couldn't preview this spreadsheet — download the file to open it locally."}); };
  });
  if (res.error){ body.innerHTML = errBox(res.error); return; }
  const sheets = res.sheets || [], total = res.totalSheets || 0;
  if (!sheets.length){ body.innerHTML = `<div class="v10-c64 v10-muted">${total > 0 ? "No sheet in this spreadsheet can be previewed — download to view it." : "Empty spreadsheet"}</div>`; return; }
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const rgbOf = n => `rgb(${n >> 16 & 255} ${n >> 8 & 255} ${n & 255})`;
  const styleOf = (fill, tc, bold) => {
    const b = bold === 1 ? "font-weight:600;" : "";
    if (fill === undefined || fill < 0) return b;
    const fg = .2126 * lin(fill >> 16 & 255) + .7152 * lin(fill >> 8 & 255) + .0722 * lin(fill & 255) > .187 ? "var(--v-gray900)" : "var(--v-gray0)";
    return `${b}background-color:${rgbOf(fill)};color:${tc !== undefined && tc >= 0 ? rgbOf(tc) : fg};border-color:color-mix(in srgb, ${fg} 30%, transparent);border-right-width:1px`; };
  const footer = sh => {
    const c = sh.rows.length, g = (sh.rows[0] || []).length, m = sh.totalRows > c, f = sh.totalCols > g, v = total > sheets.length;
    const w = sh.mergedRanges, i = sh.rulesNotShown, p = sh.colorsNotShown;
    if (!m && !f && !v && !w && !i && !p) return null;
    const n = x => x.toLocaleString(), u = [m ? `first ${n(c)} of ${n(sh.totalRows)} rows` : w > 0 ? `${n(c)} rows` : `all ${n(c)} rows`];
    if (f) u.push(`first ${n(g)} of ${n(sh.totalCols)} columns`);
    if (v) u.push(`first ${n(sheets.length)} of ${n(total)} sheets`);
    if (w > 0) u.push(`${n(w)} merged ${w === 1 ? "range" : "ranges"} simplified`);
    if (i > 0) u.push(`${n(i)} conditional formatting ${i === 1 ? "rule" : "rules"} not applied`);
    if (p > 0) u.push(`${p === 1 ? "color" : "colors"} on ${n(p)} ${p === 1 ? "cell" : "cells"} not shown`);
    return `Showing ${u.join(" · ")} — download to view the whole file.`; };
  let cur = 0;
  const draw = () => {
    const sh = sheets[cur], rows = sh.rows || [], head = rows[0] || [], data = rows.slice(1), nc = head.length, foot = footer(sh);
    const cell = k => styleOf(sh.fills ? sh.fills[k] : undefined, sh.textColors ? sh.textColors[k] : undefined, sh.bold ? sh.bold[k] : undefined);
    body.innerHTML = `<div class="v10-sheet">${sheets.length > 1 ? `<div class="v10-stabs">${sheets.map((s, i) => `<button type="button" class="${i === cur ? "on" : ""}" data-i="${i}">${E(bidi(s.name))}</button>`).join("")}</div>` : ""}<div class="v10-sbody"></div>${foot ? `<div class="v10-sfoot">${E(foot)}</div>` : ""}</div>`;
    body.querySelectorAll(".v10-stabs button").forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
    tableView(body.querySelector(".v10-sbody"), head, data, {label: nc ? `${nc} columns` : "Scroll", boxClass: "v10-tbox flat",
      cellStyle: (r, c) => cell(r < 0 ? c : (r + 1) * nc + c)});
  };
  draw();
};
async function sheetJSPreview(body, it, buf){
  await script(U.xlsx);
  let wb; try { wb = XLSX.read(buf, {type: "array", cellStyles: true, cellNF: true}); }
  catch (e) { body.innerHTML = errBox("Couldn't preview this spreadsheet — download the file to open it locally."); return; }
  const names = wb.SheetNames.slice(0, 32);
  const sheets = names.map(name => {
    const ws = wb.Sheets[name]; const ref = ws && ws["!ref"]; if (!ref) return {name, rows: [], totalRows: 0, totalCols: 0, fills: {}};
    const R = XLSX.utils.decode_range(ref), totalRows = R.e.r - R.s.r + 1, totalCols = R.e.c - R.s.c + 1;
    const nr = Math.min(totalRows, 10000), nc = Math.min(totalCols, 1000), rows = [], fills = {};
    for (let r = 0; r < nr; r++){ const row = [];
      for (let c = 0; c < nc; c++){ const cell = ws[XLSX.utils.encode_cell({r: R.s.r + r, c: R.s.c + c})];
        row.push(cell ? (cell.w != null ? cell.w : cell.v != null ? String(cell.v) : "") : "");
        const s = cell && cell.s; const rgb = s && s.patternType === "solid" && s.fgColor && s.fgColor.rgb;
        if (rgb && /^[0-9A-F]{6,8}$/i.test(rgb)) fills[r * nc + c] = parseInt(rgb.slice(-6), 16); }
      rows.push(row); }
    return {name, rows, totalRows, totalCols, merged: (ws["!merges"] || []).length, fills};
  });
  if (!sheets.length){ body.innerHTML = `<div class="v10-c64 v10-muted">Empty spreadsheet</div>`; return; }
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const rgbOf = n => `rgb(${n >> 16 & 255} ${n >> 8 & 255} ${n & 255})`;
  let cur = 0;
  const draw = () => {
    const sh = sheets[cur], rows = sh.rows, head = rows[0] || [], data = rows.slice(1), nc = head.length;
    const style = (r, c) => { const fill = sh.fills[(r + 1) * nc + c]; if (fill === undefined) return "";
      const lum = .2126 * lin(fill >> 16 & 255) + .7152 * lin(fill >> 8 & 255) + .0722 * lin(fill & 255);
      const fg = lum > .187 ? "var(--v-gray900)" : "var(--v-gray0)";
      return `background-color:${rgbOf(fill)};color:${fg};border-color:color-mix(in srgb, ${fg} 30%, transparent);border-right-width:1px`; };
    const n = x => x.toLocaleString(), parts = [];
    const mr = sh.totalRows > rows.length, mc = sh.totalCols > nc, ms = wb.SheetNames.length > sheets.length;
    if (mr || mc || ms || sh.merged){
      parts.push(mr ? `first ${n(rows.length)} of ${n(sh.totalRows)} rows` : sh.merged > 0 ? `${n(rows.length)} rows` : `all ${n(rows.length)} rows`);
      if (mc) parts.push(`first ${n(nc)} of ${n(sh.totalCols)} columns`);
      if (ms) parts.push(`first ${n(sheets.length)} of ${n(wb.SheetNames.length)} sheets`);
      if (sh.merged > 0) parts.push(`${n(sh.merged)} merged ${sh.merged === 1 ? "range" : "ranges"} simplified`); }
    body.innerHTML = `<div class="v10-sheet">${sheets.length > 1 ? `<div class="v10-stabs">${sheets.map((s, i) => `<button type="button" class="${i === cur ? "on" : ""}" data-i="${i}">${E(s.name)}</button>`).join("")}</div>` : ""}<div class="v10-sbody"></div>${parts.length ? `<div class="v10-sfoot">Showing ${E(parts.join(" · "))} — download to view the whole file.</div>` : ""}</div>`;
    body.querySelectorAll(".v10-stabs button").forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
    tableView(body.querySelector(".v10-sbody"), head, data, {label: nc ? `${nc} columns` : undefined, boxClass: "v10-tbox flat",
      cellStyle: (r, c) => style(r, c)});
  };
  draw();
}

P.parquet = async (body, it) => {
  body.innerHTML = spin();
  const hp = await import(U.hyparquet); let comp = {};
  try { comp = (await import(U.hypcomp)).compressors || {}; } catch (e) {}
  const size = it.size || 0;
  const file = size > 64 * MB ? await hp.asyncBufferFromUrl({url: it.url, byteLength: size}) : await getBuf(it.url);
  const meta = hp.parquetMetadataAsync ? await hp.parquetMetadataAsync(file) : hp.parquetMetadata(file);
  const total = Number(meta.num_rows || 0);
  const tree = hp.parquetSchema(meta); const cols = (tree.children || []);
  const typeName = el => { const lt = el.logical_type && el.logical_type.type, ct = el.converted_type, pt = el.type;
    if (lt === "STRING" || ct === "UTF8") return "string"; if (lt === "TIMESTAMP" || /TIMESTAMP/.test(ct || "")) return "timestamp"; if (lt === "DATE" || ct === "DATE") return "date";
    if (lt === "DECIMAL" || ct === "DECIMAL") return "decimal"; if (ct === "LIST" || lt === "LIST") return "list"; if (ct === "MAP" || lt === "MAP") return "map";
    if (lt === "INTEGER" && el.logical_type.bitWidth) return (el.logical_type.isSigned === false ? "uint" : "int") + el.logical_type.bitWidth;
    return ({INT64: "int64", INT32: "int32", INT96: "int96", DOUBLE: "double", FLOAT: "float", BOOLEAN: "bool", BYTE_ARRAY: "binary", FIXED_LEN_BYTE_ARRAY: "binary"})[pt] || (el.num_children ? "struct" : String(pt || "").toLowerCase()); };
  const names = cols.map(c => c.element.name), types = cols.map(c => typeName(c.element));
  const maxCols = 200, shownCols = names.slice(0, maxCols);
  if (!total){ body.innerHTML = `<div class="v10-c64 v10-muted">This file has a schema but no rows.</div>`; return; }
  let rows = [];
  try { rows = await hp.parquetReadObjects({file, rowEnd: Math.min(1000, total), columns: shownCols, compressors: comp}); }
  catch (e) { body.innerHTML = `<div class="v10-c64 v10-muted v10-tc" style="padding:0 24px">Rows aren't shown — this file is too large to preview. Schema and row count are read from the file's metadata.</div>`; return; }
  const cut = t => t.length > 400 ? `${t.slice(0, 400)}…` : t;
  const hex = u => u.length === 0 ? "0 B" : `0x${Array.from(u.subarray(0, 8), x => x.toString(16).padStart(2, "0")).join("")}${u.length > 8 ? "…" : ""} (${sizeStr(u.length)})`;
  const jsonish = v => JSON.stringify(v, (k, x) => typeof x === "bigint" ? String(x) : x instanceof Uint8Array ? hex(x) : x instanceof Date ? x.toISOString() : x);
  const cell = v => { if (v == null) return `<span class="nul">null</span>`;
    let t; try { t = typeof v === "string" ? v : (typeof v === "number" || typeof v === "bigint" || typeof v === "boolean") ? String(v)
      : v instanceof Date ? (isNaN(v.getTime()) ? "invalid date" : v.toISOString()) : v instanceof Uint8Array ? hex(v) : jsonish(v); } catch (e) { t = "unrenderable"; }
    return E(bidi(cut(String(t)))); };
  const hdr = t => t.length > 120 ? `${t.slice(0, 120)}…` : t;
  const head = shownCols.map((c, i) => `<th><div class="nm">${E(bidi(hdr(c)))}</div><div class="ty">${E(hdr(types[i]))}</div></th>`).join("");
  const data = rows.map(r => shownCols.map(c => cell(r[c])));
  const colTxt = names.length > shownCols.length ? `first ${shownCols.length.toLocaleString()} of ${names.length.toLocaleString()} columns` : `${names.length.toLocaleString()} ${names.length === 1 ? "column" : "columns"}`;
  const rowTxt = rows.length < total ? `First ${rows.length.toLocaleString()} of ${total.toLocaleString()} rows` : `${total.toLocaleString()} ${total === 1 ? "row" : "rows"}`;
  cdsTable(body, head, data, {label: `${shownCols.length} columns`, footer: `${rowTxt} · ${colTxt}`});
};
/* Claude Science's design-system Table (comfortable density) inside a TableVirtuoso: only the rows in view are in the DOM */
function cdsTable(host, headHTML, rows, {label, footer}){
  const nc = (headHTML.match(/<th>/g) || []).length || 1;
  host.innerHTML = `<div class="v10-cdt"><div class="v10-cdtw"><div class="v10-cdts"><table class="v10-cdtbl"><thead><tr>${headHTML}</tr></thead><tbody></tbody></table></div></div><div class="v10-cdtf">${E(footer)}</div></div>`;
  const box = host.firstElementChild, wrap = box.querySelector(".v10-cdtw"), sc = box.querySelector(".v10-cdts"), tb = sc.querySelector("tbody");
  const RH = 45; let a = -1, b = -1;
  const draw = () => { const vh = sc.clientHeight || 800, top = Math.max(0, sc.scrollTop - 50);
    const s0 = Math.min(rows.length, Math.floor(top / RH)), e0 = Math.min(rows.length, Math.ceil((sc.scrollTop + vh) / RH));
    if (s0 === a && e0 === b) return; a = s0; b = e0;
    let h = s0 > 0 ? `<tr class="fl"><td colspan="${nc}" style="height:${s0 * RH}px"></td></tr>` : "";
    for (let r = s0; r < e0; r++) h += `<tr class="dr">${rows[r].map(c => `<td>${c}</td>`).join("")}</tr>`;
    if (e0 < rows.length) h += `<tr class="fl"><td colspan="${nc}" style="height:${(rows.length - e0) * RH}px"></td></tr>`;
    tb.innerHTML = h; };
  draw(); sc.addEventListener("scroll", draw, {passive: true}); new ResizeObserver(() => { a = -1; draw(); }).observe(sc);
  hscroll(wrap, sc, label);
  return box;
}
P.image = async (body, it) => {
  body.innerHTML = `<div class="v10-img"><div class="v10-c64 v10-iload"><div class="v10-spin"></div></div></div>`;
  const box = body.firstElementChild; let src = it.url, blobUrl = null, isSvg = /svg/.test(it.content_type || "") || ext2(it.filename) === "svg";
  const fail = () => { box.innerHTML = `<div class="v10-ifail"><svg class="v10-tri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg><p>Failed to load image</p></div>`; };
  if (/^tiff?$/.test(ext2(it.filename)) || /tiff/.test(it.content_type || "")){
    try {
      if ((it.size || 0) > 120 * MB) throw new Error("too large");
      await script(U.utif); const buf = await getBuf(it.url); const ifds = UTIF.decode(buf); UTIF.decodeImage(buf, ifds[0]);
      const rgba = UTIF.toRGBA8(ifds[0]); const w = ifds[0].width, h = ifds[0].height;
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, w * h * 4), w, h), 0, 0);
      const blob = await new Promise(ok => cv.toBlob(ok, "image/png")); blobUrl = src = URL.createObjectURL(blob);
    } catch (e) { fail(); return; }
  }
  const img = new Image(); img.alt = it.filename || ""; img.draggable = false; img.decoding = "async";
  img.onerror = fail;
  img.onload = () => {
    const W = img.naturalWidth || 800, H = img.naturalHeight || 600;
    box.innerHTML = `<div class="v10-ipan"><div class="v10-iwrap" style="aspect-ratio:${W}/${H};max-width:min(${W}px,100%);max-height:min(${H}px,100%)"></div></div>`;
    const wrap = box.querySelector(".v10-iwrap"), pan = box.querySelector(".v10-ipan"); wrap.appendChild(img);
    let s = 1, x = 0, y = 0; const maxS = () => isSvg ? 4 : Math.max(4, W / Math.max(1, wrap.clientWidth) * 4);
    const clamp = () => { const mx = Math.max(0, (wrap.offsetWidth * s - pan.clientWidth) / 2), my = Math.max(0, (wrap.offsetHeight * s - pan.clientHeight) / 2);
      x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); };            // limitToBounds + centerZoomedOut
    const apply = () => { clamp(); wrap.style.transform = s === 1 ? "" : `translate(${x}px,${y}px) scale(${s})`; pan.classList.toggle("zoomed", s > 1);
      img.style.imageRendering = !isSvg && s > (W / Math.max(1, wrap.offsetWidth)) * 1.001 ? "pixelated" : ""; };
    const zoomAt = (ns, cx, cy) => { ns = Math.max(1, Math.min(maxS(), ns)); const r = wrap.getBoundingClientRect(), pr = pan.getBoundingClientRect();
      const ox = cx - pr.left - pr.width / 2, oy = cy - pr.top - pr.height / 2;
      x = ox - (ox - x) * ns / s; y = oy - (oy - y) * ns / s; s = ns; if (s === 1){ x = 0; y = 0; } apply(); };
    pan.addEventListener("wheel", e => { e.preventDefault(); zoomAt(s * Math.exp(-e.deltaY * .005), e.clientX, e.clientY); }, {passive: false});
    pan.addEventListener("dblclick", e => zoomAt(s > 1 ? 1 : 2, e.clientX, e.clientY));
    let drag = null;
    pan.addEventListener("mousedown", e => { if (e.button !== 0 || s === 1) return; drag = {sx: e.clientX, sy: e.clientY, x, y}; e.preventDefault(); });
    window.addEventListener("mousemove", e => { if (!drag) return; x = drag.x + e.clientX - drag.sx; y = drag.y + e.clientY - drag.sy; apply(); });
    window.addEventListener("mouseup", () => drag = null);
    pan.addEventListener("contextmenu", e => { e.preventDefault(); imageMenu(e, img, it, blobUrl); });
  };
  img.src = src;
};
P.video = async (body, it) => { body.innerHTML = `<div class="v10-media"><video controls preload="metadata" src="${E(it.url)}"></video></div>`; };
P.audio = async (body, it) => { body.innerHTML = `<div class="v10-media"><audio controls preload="metadata" src="${E(it.url)}"></audio></div>`; };
P.html = async (body, it) => { body.innerHTML = `<iframe class="v10-frame" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals" src="${E(it.url)}" title="${E(it.filename || "HTML preview")}"></iframe>`; };
P.unsupported = async (body, it) => {
  const sz = it.size || 0;
  if (!it.noProbe && (sz && sz <= 8 * MB || !sz)){
    try { const r = await getText(it.url, 64 * KB); const t = r.text, bad = (t.match(/[\u0000-\u0008\u000E-\u001F�]/g) || []).length;
      if (t.length && !/\u0000/.test(t) && bad / t.length < .01) return P.text(body, Object.assign({}, it, r.partial ? {} : {text: t}, {lang: null})); } catch (e) {}
  }
  const ct = String(it.content_type || "application/octet-stream").split(";")[0];
  body.innerHTML = `<div class="v10-unsup"><svg class="v10-fico" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
    <p class="t">Preview not available</p><p class="s">${E(ct)}${sz ? ` · ${E(sizeStr(sz))}` : ""}</p>
    <a class="v10-btn acc" href="${E(it.url)}" download="${E(it.filename || "")}"><svg class="w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>Download File</a>
    <p class="n">Unchecked; opening it can run code</p></div>`;
};
P.plan = async (body, it) => P.markdown(body, it);

/* ---- PDF (Claude Science uses react-pdf: grey canvas, shadowed pages, floating zoom bar) */
let _pdf = null;
function pdfLib(){ return _pdf ||= (async () => { await script(U.pdf); const code = await (await fetch(U.pdfWorker)).text();
  pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([code], {type: "text/javascript"})); return pdfjsLib; })().catch(e => { _pdf = null; throw e; }); }
const HERO = {
  hand: "M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11",
  out: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7",
  reset: "M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4",
  in: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"};
const hero = d => `<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${d}"/></svg>`;
P.pdf = async (body, it) => {
  body.innerHTML = spin();
  const lib = await pdfLib();
  const doc = await lib.getDocument({url: it.url, rangeChunkSize: 1 << 20, disableAutoFetch: true, disableStream: true, isEvalSupported: false}).promise;
  const MAXP = 60, n = Math.min(doc.numPages, MAXP);
  body.innerHTML = `<div class="v10-pdf"><div class="v10-pdfsc"><div class="v10-pdfpages">${doc.numPages > MAXP ? `<p class="v10-pdfnote">Only the first ${MAXP} pages are shown here.</p>` : ""}</div></div>
    <div class="v10-pdftb"><button type="button" data-z="pan" title="Text selection mode — click to enable pan">${hero(HERO.hand)}</button><span class="sep"></span>
    <button type="button" data-z="out" title="Zoom out">${hero(HERO.out)}</button><button type="button" data-z="reset" title="Reset zoom">${hero(HERO.reset)}</button><button type="button" data-z="in" title="Zoom in">${hero(HERO.in)}</button></div></div>`;
  const sc = body.querySelector(".v10-pdfsc"), pagesEl = body.querySelector(".v10-pdfpages");
  let zoom = 1, panOn = false; const slots = [];
  for (let i = 1; i <= n; i++){ const page = await doc.getPage(i); const vp1 = page.getViewport({scale: 1});
    const el = document.createElement("div"); el.className = "v10-pg"; pagesEl.appendChild(el); slots.push({i, page, w1: vp1.width, h1: vp1.height, el, done: 0}); }
  const width = () => { const k = sc.clientWidth - 48, V = sc.clientHeight - 32, F = slots[0] ? slots[0].h1 / slots[0].w1 : 1.414;
    return Math.max(160, (V > 0 ? Math.min(k, Math.floor(V / F)) : k) * zoom); }; /* CS PdfPreview: min(width-48, (height-32)/aspect) */
  const layout = () => slots.forEach(s => { const w = width(); s.el.style.width = w + "px"; s.el.style.height = (w * s.h1 / s.w1) + "px"; });
  let gen = 0;
  const render = async s => {
    const my = ++s.done, w = width(), scale = w / s.w1, vp = s.page.getViewport({scale}), dpr = window.devicePixelRatio || 1;
    const cv = document.createElement("canvas"); cv.width = Math.floor(vp.width * dpr); cv.height = Math.floor(vp.height * dpr); cv.style.width = vp.width + "px"; cv.style.height = vp.height + "px";
    await s.page.render({canvasContext: cv.getContext("2d"), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null}).promise;
    if (my !== s.done) return;
    const tl = document.createElement("div"); tl.className = "textLayer"; tl.style.setProperty("--scale-factor", scale);
    s.el.replaceChildren(cv, tl);
    try { await lib.renderTextLayer({textContentSource: s.page.streamTextContent(), container: tl, viewport: vp, textDivs: []}).promise; } catch (e) {}
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const s = slots.find(x => x.el === e.target); if (s && s.gen !== gen){ s.gen = gen; render(s); } }), {root: sc, rootMargin: "800px 0px"});
  const rerender = () => { gen++; layout(); slots.forEach(s => { io.unobserve(s.el); io.observe(s.el); }); };
  layout(); slots.forEach(s => io.observe(s.el));
  let lastW = sc.clientWidth + sc.clientHeight * 1e5;
  new ResizeObserver(() => { const key = sc.clientWidth + sc.clientHeight * 1e5; if (Math.abs(key - lastW) < 2) return; lastW = key; clearTimeout(sc._t); sc._t = setTimeout(rerender, 150); }).observe(sc);
  body.querySelectorAll(".v10-pdftb [data-z]").forEach(b => b.onclick = () => { const z = b.dataset.z;
    if (z === "pan"){ panOn = !panOn; b.classList.toggle("on", panOn); sc.classList.toggle("pan", panOn); b.title = panOn ? "Pan mode — click to enable text selection" : "Text selection mode — click to enable pan"; return; }
    const top = sc.scrollTop / Math.max(1, sc.scrollHeight);
    zoom = z === "reset" ? 1 : Math.max(.5, Math.min(4, zoom * (z === "in" ? 1.25 : .8))); rerender(); sc.scrollTop = top * sc.scrollHeight; });
  let drag = null;
  sc.addEventListener("mousedown", e => { if (!panOn || e.button !== 0) return; drag = {x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop}; e.preventDefault(); });
  window.addEventListener("mousemove", e => { if (!drag) return; sc.scrollLeft = drag.l - (e.clientX - drag.x); sc.scrollTop = drag.t - (e.clientY - drag.y); });
  window.addEventListener("mouseup", () => drag = null);
};

/* ---- Jupyter notebook (Claude Science's NotebookPreview) */
P.notebook = async (body, it) => {
  const LIM = 10 * MB, big = n => `Notebook is ${mbCeil(n)} MB — too large to preview (limit 10 MB). Download to view in Jupyter.`;
  if ((it.size || 0) > LIM){ body.innerHTML = errBox(big(it.size)); return; }
  body.innerHTML = spin();
  const {text} = await getText(it.url); let nb;
  try { nb = JSON.parse(text); if (!nb || !Array.isArray(nb.cells)) throw new Error(nb && nb.nbformat < 4 ? "nbformat v3 and earlier aren't supported — upgrade with `jupyter nbconvert --to notebook`" : "not a notebook: missing cells[]"); }
  catch (e) { body.innerHTML = errBox(e.message || "Failed to load notebook"); return; }
  const md0 = nb.metadata || {}, lang = (md0.language_info && md0.language_info.name) || (md0.kernelspec && (md0.kernelspec.language || md0.kernelspec.name)) || "python";
  const disp = (md0.kernelspec && md0.kernelspec.display_name) || lang;
  const s = v => typeof v === "string" ? v : Array.isArray(v) ? v.filter(x => typeof x === "string").join("") : "";
  const ansi = t => t.replace(/\x1b(?:\[[0-?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\)|[0-~])/g, "");
  const cells = nb.cells.filter(Boolean), head = cells.length > 200 ? cells.slice(0, 100) : cells, tail = cells.length > 200 ? cells.slice(-100) : [], hidden = cells.length - head.length - tail.length;
  body.innerHTML = `<div class="v10-nb"><div class="v10-nbh"><span class="k">${E(disp)}</span><span>·</span><span>${cells.length} cell${cells.length === 1 ? "" : "s"}</span>${nb.nbformat && nb.nbformat !== 4 ? `<span>·</span><span class="t4">nbformat v${nb.nbformat}</span>` : ""}</div><div class="v10-nbc"></div></div>`;
  const host = body.querySelector(".v10-nbc");
  const out = o => {
    if (o.output_type === "stream"){ const t = ansi(s(o.text)); return t ? `<pre class="v10-nbo ${o.name === "stderr" ? "err" : ""}">${PRE(bidi(t))}</pre>` : ""; }
    if (o.output_type === "error"){ const t = ansi([].concat(o.traceback || []).join("\n")) || [o.ename, o.evalue].filter(Boolean).join(": ") || "error"; return `<pre class="v10-nbo tb">${PRE(bidi(t))}</pre>`; }
    if (o.output_type === "execute_result" || o.output_type === "display_data"){ const d = o.data || {};
      for (const k of ["image/png", "image/jpeg", "image/gif", "image/webp"]){ const b = s(d[k]).replace(/\s/g, ""); if (b) return `<img class="v10-nbimg" alt="cell output" src="data:${k};base64,${b}">`; }
      const h = s(d["text/html"]); if (h.trim() && !window.DOMPurify) return `<pre class="v10-nbtext">${E(h)}</pre>`; if (h.trim()) return `<div class="v10-nbhtml">${DOMPurify.sanitize(h, {ALLOWED_TAGS: ["table","thead","tbody","tfoot","tr","th","td","caption","colgroup","col","div","span","p","br","hr","b","strong","i","em","u","s","code","pre","sub","sup","small","a","ul","ol","li","dl","dt","dd","blockquote","h1","h2","h3","h4","h5","h6"], ALLOWED_ATTR: ["href","title","colspan","rowspan","scope","align","valign"]})}</div>`;
      const t = ansi(s(d["text/plain"])); if (t) return `<pre class="v10-nbo">${PRE(bidi(t))}</pre>`;
      const ks = Object.keys(d); return ks.length ? `<div class="v10-nbo it">output not rendered (${E(ks.join(", "))})</div>` : ""; }
    return ""; };
  const cellEl = c => { const d = document.createElement("div"); d.className = "v10-nbcell"; const src = s(c.source);
    if (c.cell_type === "markdown"){ d.innerHTML = `<div class="v10-mdc">${md(src)}</div>`; return d; }
    if (c.cell_type !== "code"){ d.innerHTML = `<pre class="v10-nbo raw">${PRE(bidi(src))}</pre>`; return d; }
    const outs = [].concat(c.outputs || []).filter(Boolean), errd = outs.some(o => o.output_type === "error");
    d.innerHTML = `<div class="v10-nbch"><span class="n">[${c.execution_count ?? " "}]</span><span class="l">${E(lang)}</span>${errd ? `<span class="e">error</span>` : ""}</div><div class="v10-nbcode"></div>${outs.length ? `<div class="v10-nbouts">${outs.map(out).join("")}</div>` : ""}`;
    const pane = d.querySelector(".v10-nbcode");
    pane.insertAdjacentHTML("beforeend", `<button type="button" class="v10-cpy" aria-label="Copy to clipboard" title="Copy to clipboard">${g("Copy", 16)}</button><div class="v10-cpyc"></div>`);
    pane.querySelector(".v10-cpy").onclick = e => { e.stopPropagation(); const b = e.currentTarget;
      navigator.clipboard && navigator.clipboard.writeText(src).then(() => { b.innerHTML = g("Check", 16); setTimeout(() => { b.innerHTML = g("Copy", 16); }, 1500); }).catch(() => {}); };
    mountCode(pane.querySelector(".v10-cpyc"), bidi(src), String(lang).toLowerCase()); return d; };
  head.forEach(c => host.appendChild(cellEl(c)));
  if (hidden > 0) host.insertAdjacentHTML("beforeend", `<div class="v10-nbgap">… ${hidden.toLocaleString()} cell${hidden === 1 ? "" : "s"} from the middle not shown — download to view all ${cells.length} in Jupyter …</div>`);
  tail.forEach(c => host.appendChild(cellEl(c)));
};

/* ---- genome tracks: igv.js in a sandboxed frame, as Claude Science does */
const GENOMES = [["hg38", "Human (GRCh38/hg38)"], ["hg19", "Human (GRCh37/hg19)"], ["mm39", "Mouse (GRCm39/mm39)"], ["mm10", "Mouse (GRCm38/mm10)"]];
P.genome = async (body, it) => {
  const e = ext2(it.filename), size = it.size || 0;
  if (["bam", "bigwig", "bw"].includes(e)){ body.innerHTML = errBox("BAM/bigwig require range-request streaming, which the sandboxed viewer can't do yet. Download the file to view it."); return; }
  if (size > 50 * MB){ body.innerHTML = errBox(`Genome track is ${mbCeil(size)} MB — too large to preview (limit 50 MB). Download the file to view it.`); return; }
  const fmt = e.replace(".gz", ""), type = fmt === "vcf" ? "variant" : fmt === "wig" ? "wig" : fmt === "seg" ? "seg" : "annotation";
  const fn = String(it.filename || "").toLowerCase(); const gid = (GENOMES.find(([id]) => fn.includes(id)) || GENOMES[0])[0];
  /* Claude Science's toolbar: Genome select, a Locus field that takes the rest of the row, and a Go button that waits for text */
  body.innerHTML = `<div class="v10-gen"><div class="v11-gbar"><div class="grp"><span class="lb">Genome:</span><select class="v11-gsel">${GENOMES.map(([id, l]) => `<option value="${id}" ${id === gid ? "selected" : ""}>${E(l)}</option>`).join("")}</select></div>
    <div class="grp loc"><span class="lb">Locus:</span><input class="v11-ginp" placeholder="chr1:1000-2000 or BRCA1"></div><button type="button" class="v11-ggo" disabled>Go</button></div>
    <div class="v11-gstage"><iframe class="v10-gframe" sandbox="allow-scripts" title="Genome browser"></iframe><div class="v11-gload"><div class="v11-spin"></div><span>Loading genome browser...</span></div></div><div class="v10-gfoot">Drag to pan • Scroll to zoom • Double-click to zoom in • Use locus search to navigate</div></div>`;
  const fr = body.querySelector("iframe"), loading = body.querySelector(".v11-gload");
  addEventListener("message", function onMsg(ev){
    if (!body.isConnected){ removeEventListener("message", onMsg); return; }
    if (ev.source !== fr.contentWindow) return; const d = ev.data || {};
    if (d.type === "igv-ready") loading.hidden = true;
    if (d.type === "igv-error"){ loading.hidden = false; loading.innerHTML = `<span>${E("Couldn't load the genome browser: " + (d.message || "unknown error"))}</span>`; } });
  const bufP = getBuf(it.url);
  fr.addEventListener("load", async () => { try { const buf = await bufP; fr.contentWindow.postMessage({type: "load", buf, name: it.filename, trackType: type, format: fmt, genome: gid, gz: e.endsWith(".gz")}, "*", [buf]); } catch (er) { body.innerHTML = errBox(er.message || String(er)); } }, {once: true});
  fr.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;font:13px -apple-system,sans-serif;color:#333}#m{padding:20px;color:#777}</style>
<script src="${U.igv}" integrity="${U.igvSri}" crossorigin="anonymous" onerror="parent.postMessage({type:'igv-error',message:'the igv.js library did not load'},'*')"><\/script></head><body><div id="igv"></div><script>
let br=null,track=null;
async function make(genome){ document.getElementById("igv").innerHTML=""; br=await igv.createBrowser(document.getElementById("igv"),{genome,tracks:track?[track]:[]}); parent.postMessage({type:"igv-ready"},"*"); }
addEventListener("message",async e=>{const d=e.data||{}; try{
 if(d.type==="load"){ const url=URL.createObjectURL(new Blob([d.buf])); track={name:d.name,type:d.trackType,format:d.format,url,indexed:false}; if(d.gz) track.compressed=true; await make(d.genome); }
 if(d.type==="genome"&&br){ await make(d.genome); }
 if(d.type==="locus"&&br){ br.search(d.locus); }
}catch(err){ parent.postMessage({type:"igv-error",message:String(err&&err.message||err)},"*"); }});
<\/script></body></html>`;
  const sel = body.querySelector("select"), inp = body.querySelector("input"), go = body.querySelector(".v11-ggo");
  sel.onchange = () => fr.contentWindow.postMessage({type: "genome", genome: sel.value}, "*");
  inp.oninput = () => { go.disabled = !inp.value.trim(); };
  const jump = () => inp.value.trim() && fr.contentWindow.postMessage({type: "locus", locus: inp.value.trim()}, "*");
  go.onclick = jump; inp.onkeydown = ev => { if (ev.key === "Enter") jump(); };
};

async function renderKind(body, it){
  const k = it.kind || kindOf(it.content_type, it.filename);
  body.dataset.kind = k;
  try { await (P[k] || P.unsupported)(body, it); }
  catch (e) { console.error("preview", e); body.innerHTML = errBox(String(e && e.message || e || "Couldn't preview this file.")); }
}
CS10.renderKind = renderKind;

/* ---------------------------------------------------------------- Show changes (diff) */
function myers(a, b, maxD){
  const n = a.length, m = b.length, max = Math.min(n + m, maxD), off = max + 1, v = new Int32Array(2 * max + 3), trace = [];
  for (let d = 0; d <= max; d++){
    trace.push(v.slice(off - d - 1, off + d + 2));
    for (let k = -d; k <= d; k += 2){
      let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1, y = x - k;
      while (x < n && y < m && a[x] === b[y]){ x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m){
        const ops = []; let X = n, Y = m;
        for (let D = d; D > 0; D--){ const t = trace[D], K = X - Y, at = kk => t[kk + D + 1];
          const pk = (K === -D || (K !== D && at(K - 1) < at(K + 1))) ? K + 1 : K - 1, px = at(pk), py = px - pk;
          while (X > px && Y > py){ ops.push(["=", --X, --Y]); }
          if (X === px) ops.push(["+", X, --Y]); else ops.push(["-", --X, Y]);
          X = px; Y = py; }
        while (X > 0 && Y > 0) ops.push(["=", --X, --Y]);
        return ops.reverse();
      }
    }
  }
  return null;
}
const IS = "", IE = "", DS = "", DE = "";
const TOK = /\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu;
function wordDiff(a, b){
  const A = a.match(TOK) || [], B = b.match(TOK) || [], ops = myers(A, B, 2000);
  if (!ops) return DS + a + DE + IS + b + IE;
  let out = "", mode = "";
  const sw = m => { if (mode === m) return; if (mode === "-") out += DE; if (mode === "+") out += IE; if (m === "-") out += DS; if (m === "+") out += IS; mode = m; };
  for (const [t, i, j] of ops){ if (t === "=") { sw(""); out += B[j]; } else if (t === "-"){ sw("-"); out += A[i]; } else { sw("+"); out += B[j]; } }
  sw(""); return out;
}
function diffHtml(a, b){
  const e = x => String(x).replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"})[c]);
  const run = (A, B, lim) => { const ops = A.length + B.length > 60000 ? null : myers(A, B, lim); if (!ops) return null;
    const out = []; for (const [t, i, j] of ops){ const k = t === "=" ? "equal" : t === "-" ? "delete" : "add", v = t === "-" ? A[i] : B[j];
      const l = out[out.length - 1]; if (l && l.k === k) l.v += v; else out.push({k, v}); } return out; };
  const parts = !a ? [{k: "add", v: b}] : !b ? [{k: "delete", v: a}]
    : run(a.match(TOK) || [], b.match(TOK) || [], 400)
      || run(a.split(/(?<=\n)/), b.split(/(?<=\n)/), 800)
      || [{k: "delete", v: a}, {k: "add", v: b}];
  return parts.map(x => x.k === "equal" ? `<span>${e(x.v)}</span>` : x.k === "add" ? `<ins class="v10-dins">${e(x.v)}</ins>` : `<del class="v10-ddel">${e(x.v)}</del>`).join("");
}
CS10.diffHtml = diffHtml;
const PREFIX = /^(\s*(?:[-*+]|\d+[.)])\s+|\s*#{1,6}\s+|\s*>\s*|\s*\|)?/;
const wrapLine = (l, s, e) => { const p = (l.match(PREFIX) || [""])[0]; return l.length > p.length ? p + s + l.slice(p.length) + e : l; };
function hunks(A, B){
  const ops = myers(A, B, 3000); if (!ops) return [{del: A, ins: B}];
  const out = []; let cur = null;
  for (const [t, i, j] of ops){ if (t === "="){ if (cur){ out.push(cur); cur = null; } out.push({eq: B[j], a: i, b: j}); } else { cur = cur || {del: [], ins: [], a: i, b: j}; (t === "-" ? cur.del : cur.ins).push(t === "-" ? A[i] : B[j]); } }
  if (cur) out.push(cur); return out;
}
function mdDiffSource(oldT, newT){
  const parts = [];
  for (const h of hunks(oldT.split("\n"), newT.split("\n"))){
    if (h.eq !== undefined){ parts.push(h.eq); continue; }
    if (h.del.length && h.ins.length && h.del.length + h.ins.length < 400){ parts.push(wordDiff(h.del.join("\n"), h.ins.join("\n"))); continue; }
    h.del.forEach(l => parts.push(wrapLine(l, DS, DE))); h.ins.forEach(l => parts.push(wrapLine(l, IS, IE)));
  }
  return parts.join("\n");
}
function applyMarks(root){
  let st = null; const nodes = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) nodes.push(w.currentNode);
  for (const node of nodes){ const s = node.nodeValue; if (!st && !/[-]/.test(s)) continue;
    const frag = document.createDocumentFragment(); let buf = "";
    const flush = () => { if (!buf) return; if (st){ const e = document.createElement(st); e.textContent = buf; frag.appendChild(e); } else frag.appendChild(document.createTextNode(buf)); buf = ""; };
    for (const ch of s){ if (ch === IS){ flush(); st = "ins"; } else if (ch === DS){ flush(); st = "del"; } else if (ch === IE || ch === DE){ flush(); st = null; } else buf += ch; }
    flush(); node.replaceWith(frag); }
  root.querySelectorAll("*").forEach(el => { for (const a of [...el.attributes]) if (/[-]/.test(a.value)) el.setAttribute(a.name, a.value.replace(/[-]/g, "")); });
}
function wordSegs(a, b){
  const A = a.match(TOK) || [], B = b.match(TOK) || [], ops = myers(A, B, 2000);
  if (!ops) return [["-", a], ["+", b]];
  const out = [];
  for (const [t, i, j] of ops){ const s = t === "-" ? A[i] : B[j], last = out[out.length - 1]; if (last && last[0] === t) last[1] += s; else out.push([t, s]); }
  return out;
}
/* Claude Science: markdown → rendered with word-level <ins>/<del>; LaTeX → monospace pre; other text → small monospace block */
async function renderDiff(body, kind, curUrl, oldUrl){
  body.dataset.kind = "diff"; body.innerHTML = `<div class="v10-dspin"><div class="v10-spin sm"></div></div>`;
  const [a, b] = await Promise.all([getText(oldUrl), getText(curUrl)]);
  if (kind === "markdown"){
    body.innerHTML = `<div class="v10-mdd"><div class="prose sm v10-mddin">${md(mdDiffSource(a.text, b.text))}</div></div>`;
    applyMarks(body.querySelector(".v10-mddin")); return;
  }
  const html = wordSegs(a.text, b.text).map(([t, s]) => t === "=" ? `<span>${E(s)}</span>` : t === "+" ? `<ins class="v10-wins">${E(s)}</ins>` : `<del class="v10-wdel">${E(s)}</del>`).join("");
  body.innerHTML = kind === "latex" ? `<div class="v10-ldd"><pre class="v10-lddp">${html}</pre></div>` : `<div class="v10-txd"><span>${html}</span></div>`;
}

/* ---------------------------------------------------------------- menus (Claude Science's popover) */
function menu(at, items, {x, y, align = "right"} = {}){
  document.querySelectorAll(".v10-menu").forEach(m => m.remove());
  const m = document.createElement("div"); m.className = "v10-menu"; m.setAttribute("role", "menu");
  m.innerHTML = items.map((it, i) => it === "-" ? `<div class="sep"></div>` : it.note ? `<div class="note">${E(it.note)}</div>` :
    `<button type="button" role="${it.check !== undefined ? "menuitemradio" : "menuitem"}" ${it.check !== undefined ? `aria-checked="${!!it.check}"` : ""} class="mi ${it.danger ? "danger" : ""}" data-i="${i}" ${it.disabled ? "disabled" : ""} ${it.title ? `title="${E(it.title)}"` : ""}>${it.check !== undefined ? `<span class="ck">${it.check ? g("Check", 16) : ""}</span>` : it.icon ? g(it.icon, 16) : ""}<span>${E(it.t)}</span>${it.r ? `<span class="r">${E(it.r)}</span>` : ""}</button>`).join("");
  document.body.appendChild(m);
  const w = m.offsetWidth, h = m.offsetHeight;
  if (x == null){ const r = at.getBoundingClientRect(); x = align === "right" ? r.right - w : r.left; y = r.bottom + 4; }
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + "px"; m.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + "px";
  m.onclick = e => { const b = e.target.closest(".mi"); if (!b || b.disabled) return; const it = items[+b.dataset.i]; m.remove(); it.fn && it.fn(); };
  const off = ev => { if (!m.contains(ev.target)){ m.remove(); document.removeEventListener("mousedown", off, true); document.removeEventListener("keydown", key, true); } };
  const key = ev => { if (ev.key === "Escape"){ m.remove(); document.removeEventListener("mousedown", off, true); document.removeEventListener("keydown", key, true); } };
  setTimeout(() => { document.addEventListener("mousedown", off, true); document.addEventListener("keydown", key, true); }, 0);
  return m;
}
CS10.menu = menu;
function dialog({title, body = "", input, ok = "Save", danger = false, cancel = "Cancel"}){
  return new Promise(res => {
    const ov = document.createElement("div"); ov.className = "v10-dlgov";
    ov.innerHTML = `<div class="v10-dlg" role="dialog" aria-modal="true"><div class="hd">${E(title)}</div>${body ? `<div class="bd">${body}</div>` : ""}${input != null ? `<input class="v10-inp wide" value="${E(input)}">` : ""}
      <div class="ft"><button type="button" class="v10-btn sec" data-r="0">${E(cancel)}</button><button type="button" class="v10-btn ${danger ? "dan" : "pri"}" data-r="1">${E(ok)}</button></div></div>`;
    document.body.appendChild(ov); const inp = ov.querySelector("input"); (inp || ov.querySelector('[data-r="1"]')).focus(); if (inp) inp.select();
    const done = v => { ov.remove(); res(v); };
    ov.onclick = e => { if (e.target === ov) done(null); const b = e.target.closest("[data-r]"); if (b) done(b.dataset.r === "1" ? (inp ? inp.value : true) : null); };
    ov.onkeydown = e => { if (e.key === "Escape") done(null); if (e.key === "Enter" && inp) done(inp.value); };
  });
}
CS10.dialog = dialog;
function download(url, name){ const a = document.createElement("a"); a.href = url; a.download = name || ""; document.body.appendChild(a); a.click(); a.remove(); }
function imageMenu(e, img, it, blobUrl){
  const toPng = () => new Promise(ok => { const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext("2d").drawImage(img, 0, 0); c.toBlob(ok, "image/png"); });
  menu(null, [
    {t: "Copy image", icon: "Copy", fn: async () => { try { const b = await toPng(); await navigator.clipboard.write([new ClipboardItem({"image/png": b})]); toast("Image copied"); } catch (er) { toast("Couldn't copy the image"); } }},
    {t: "Save image", icon: "Download", fn: async () => { if (!blobUrl && /png|jpe?g|gif|webp|svg/.test(ext2(it.filename))) return download(it.url, it.filename); const b = await toPng(); download(URL.createObjectURL(b), String(it.filename || "image").replace(/\.[^.]+$/, "") + ".png"); }},
    "-",
    ...(it.info && it.info.root_frame_id && !it.info.is_user_upload ? [{t: "View in context", icon: "ChatSimple", fn: () => viewInContext(it.info)}] : []),
    {t: "Download", icon: "Download", fn: () => download(it.url, it.filename)}, {note: "Unchecked; opening it can run code"},
    {t: "Export Metadata", icon: "File", fn: () => it.info && exportMeta(it.info)},
    {t: "Export to Cloud", icon: "Cloud", disabled: true, title: "Cloud export isn't available in this app"},
  ], {x: e.clientX, y: e.clientY});
}
function exportMeta(info){
  const o = {id: info.artifact_id, version_id: info.id, filename: info.filename, version: info.version_number, content_type: info.content_type, size_bytes: info.size_bytes,
    created_at: info.created_at ? new Date(info.created_at).toISOString() : null, session: info.session_name, session_id: info.root_frame_id,
    versions: (info.versions || []).map(v => ({id: v.id, version: v.version_number, created_at: v.created_at ? new Date(v.created_at).toISOString() : null, size_bytes: v.size_bytes})),
    produced_by: info.cell ? {cell_index: info.cell.cell_index, environment: info.cell.conda_env, language: info.cell.language} : null, description: info.code_description || null};
  download(URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], {type: "application/json"})), String(info.filename || "file").replace(/\.[^.]+$/, "") + ".metadata.json");
}

/* ---------------------------------------------------------------- the viewer */
const EDIT_KINDS = new Set(["markdown", "latex", "text"]);
const SVG_MORE = `<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 14a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3m0-5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3M10 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3"/></svg>`;
const SVG_BESIDE = `<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style="flex-shrink:0"><path d="M14.5 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0V6.707l-8.147 8.147a.5.5 0 0 1-.707-.707L13.293 6H7.5a.5.5 0 0 1 0-1z"/></svg>`;
const SVG_DL = `<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M16.5 13a.5.5 0 0 1 .5.5v2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5v-2a.5.5 0 0 1 1 0v2a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 1 .5-.5M10 3a.5.5 0 0 1 .5.5v8.686l3.126-3.518a.5.5 0 0 1 .748.664l-4 4.5-.08.071a.5.5 0 0 1-.668-.071l-4-4.5-.059-.082A.5.5 0 0 1 6.3 8.6l.075.068L9.5 12.186V3.5A.5.5 0 0 1 10 3"/></svg>`;
/* Claude Science's version rules: the stepper walks every version (drafts too); "(old)" unless it's the file's current
   version; Show changes offers every older version and starts from the parent (else the one before). */
function versionModel(info){
  const all = (info.all_versions && info.all_versions.length ? info.all_versions : (info.versions || [])).slice().sort((a, b) => b.version_number - a.version_number);
  const i = all.findIndex(v => v.id === info.id), me = all[i];
  const cur = all.find(v => v.id === info.current_vid);
  const artVN = cur ? cur.version_number : Math.max(info.version_number || 1, ...all.filter(v => !v.is_intermediate).map(v => v.version_number));
  const base = (() => { if (!me) return null; if (me.parent_version_id){ const p = all.find(v => v.id === me.parent_version_id); if (p) return p; } return me.version_number <= 1 ? null : all.find(v => v.version_number === me.version_number - 1) || null; })();
  return {all, older: i >= 0 ? all[i + 1] || null : null, newer: i > 0 ? all[i - 1] : null, isLatest: info.current_vid ? info.current_vid === info.id : i <= 0,
    artVN, defBase: base, olderVs: me ? all.filter(v => v.version_number < me.version_number) : []};
}
function mountViewer(host, info, opt = {}){
  const vid = info.id, url = artUrl(vid), kind = kindOf(info.content_type, info.orig_filename || info.filename);
  const VM = versionModel(info), small = (info.size_bytes || 0) <= 10 * MB, z = EDIT_KINDS.has(kind);
  const diffable = z && small && VM.artVN > 1, editable = z && small;
  const it = {url, filename: info.orig_filename || info.filename, content_type: info.content_type, size: info.size_bytes, info, kind};
  const stepTitle = VM.isLatest ? "" : `Viewing an older version — v${info.version_number} of ${VM.all.length}`;
  host.innerHTML = `<div class="v10 ${opt.full ? "full" : ""}"><div class="vbar v10-hd">
      ${opt.full ? `<span class="v10-fname" title="${E(info.filename)}">${E(info.filename)}</span>${info.ref_host_path ? `<span class="v10-hostp" title="${E(info.ref_host_path)}">${E(info.ref_host_path)}</span>` : ""}` : ""}
      ${VM.artVN > 1 ? `<span class="vstep" role="group" aria-label="Artifact version" ${stepTitle ? `title="${E(stepTitle)}"` : ""}><button type="button" data-a="older" ${VM.older ? "" : "disabled"} title="Previous version (older)" aria-label="Previous version">${g("CaretLeft")}</button><span>v${info.version_number}${VM.isLatest ? "" : " (old)"}</span><button type="button" data-a="newer" ${VM.newer ? "" : "disabled"} title="Next version (newer)" aria-label="Next version">${g("CaretRight")}</button></span>` : ""}
      <span class="sp"></span>
      ${editable ? `<button type="button" class="ibtn" data-a="edit" title="Edit content" aria-label="Edit">${g("Edit")}</button>` : ""}
      ${diffable ? `<span class="v10-dg"><button type="button" class="ibtn" data-a="diff" title="Show changes" aria-label="Show changes" aria-pressed="false">${g("GitDiff")}</button></span>` : ""}
      <button type="button" class="ibtn" data-a="more" title="More actions" aria-label="More actions">${SVG_MORE}</button>
      ${opt.full ? `<button type="button" class="ibtn" data-a="beside" title="Open in viewer" aria-label="Open in viewer">${SVG_BESIDE}</button>
      <a class="ibtn" data-a="dl" href="${E(url)}" download="${E(info.filename)}" title="Download" aria-label="Download">${SVG_DL}</a>
      <button type="button" class="ibtn" data-a="close" title="Close" aria-label="Close">${g("X")}</button>` : `<button type="button" class="ibtn" data-a="full" title="Open fullscreen" aria-label="Open fullscreen">${g("Expand")}</button>
      <a class="ibtn" data-a="dl" href="${E(url)}" download="${E(info.filename)}" title="Download" aria-label="Download">${SVG_DL}</a>`}
    </div><div class="v10-body" id="${opt.full ? "vprevfull" : "vprev"}"></div></div>`;
  const root = host.firstElementChild, hd = root.querySelector(".v10-hd"), body = root.querySelector(".v10-body"), btn = a => hd.querySelector(`[data-a="${a}"]`);
  let cmp = false, picked = null;
  const showNormal = () => renderKind(body, it);
  const note = t => { body.dataset.kind = "note"; body.innerHTML = `<div class="v10-note">${E(t)}</div>`; };
  const setDiff = on => {
    cmp = on; const dg = hd.querySelector(".v10-dg"), d = btn("diff"), ed = btn("edit");
    dg.querySelectorAll(".v10-cmp").forEach(x => x.remove()); d.classList.toggle("on", cmp); d.setAttribute("aria-pressed", String(cmp));
    d.title = cmp ? "Show preview" : "Show changes"; d.setAttribute("aria-label", d.title); if (ed) ed.style.display = cmp ? "none" : "";
    if (!cmp){ picked = null; showNormal(); return; }
    const base = (picked && VM.olderVs.find(v => v.id === picked)) || VM.defBase;
    if (!base){ note("No previous version to compare against."); return; }
    const hint = v => v === VM.defBase || (VM.defBase && v.id === VM.defBase.id) ? "Previous" : v.version_number === 1 ? "Original" : "";
    if (VM.olderVs.length){
      const multi = VM.olderVs.length > 1, lab = document.createElement(multi ? "button" : "span"); lab.className = "v10-cmp"; if (multi) lab.type = "button";
      lab.title = `Comparing to Version ${base.version_number}${hint(base) ? " — " + hint(base) : ""}`;
      if (multi) lab.setAttribute("aria-label", `${lab.title}. Select a different version to compare against`);
      lab.innerHTML = `Comparing to v${base.version_number}${multi ? g("CaretDown", 12) : ""}`; dg.appendChild(lab);
      if (multi) lab.onclick = e => { e.stopPropagation(); menu(lab, VM.olderVs.map(v => ({t: `Version ${v.version_number}`, r: hint(v), check: v.id === base.id, fn: () => { picked = VM.defBase && v.id === VM.defBase.id ? null : v.id; setDiff(true); }})), {align: "left"}); };
    }
    if ((base.size_bytes || 0) > 10 * MB){ note(`Version ${base.version_number} is too large to compare.`); return; }
    renderDiff(body, kind, url, artUrl(base.id)).catch(() => note(`Couldn't load version ${base.version_number} to compare.`));
  };
  hd.addEventListener("click", async e => {
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if ((a === "older" || a === "newer") && root.classList.contains("prov")){ provNext = Date.now(); provTabNext = root._provTab || "code"; }
    if (a === "older" && VM.older) return opt.onVersion ? opt.onVersion(VM.older.id) : swapVersion(vid, VM.older.id);
    if (a === "newer" && VM.newer) return opt.onVersion ? opt.onVersion(VM.newer.id) : swapVersion(vid, VM.newer.id);
    if (a === "diff") return setDiff(!cmp);
    if (a === "full") return openFull(info);
    if (a === "close") return opt.onClose && opt.onClose();
    if (a === "beside"){ opt.onClose && opt.onClose(); if (typeof openRailFile === "function") openRailFile(info.id, info.filename); return; }
    if (a === "edit") return startEdit(root, it);
    if (a === "more") return moreMenu(b, info, root, it, opt);
  });
  /* stepping versions inside Provenance opens the new version straight in Provenance (no preview render racing it) */
  if (provNext && Date.now() - provNext < 8000){ provNext = 0; showProvenance(root, info, it, Object.assign({}, opt, {startTab: provTabNext})); }
  else showNormal();
  return root;
}
CS10.mountViewer = mountViewer;

function startEdit(root, it){
  const hd = root.querySelector(".v10-hd"), body = root.querySelector(".v10-body");
  getText(it.url).then(({text}) => {
    const keep = [...hd.children].filter(c => !c.classList.contains("vstep") && !c.classList.contains("sp") && c.style.display !== "none");
    keep.forEach(c => { c.dataset.hid = "1"; c.style.display = "none"; });
    const err = document.createElement("span"); err.className = "verr";
    const cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "vtxtbtn"; cancel.textContent = "Cancel";
    const save = document.createElement("button"); save.type = "button"; save.className = "vtxtbtn primary"; save.textContent = "Save copy";
    save.title = "Saves an edited copy in this app's outputs; the Claude Science file is not changed";
    hd.append(err, cancel, save);
    body.dataset.kind = "edit"; body.innerHTML = `<textarea class="vedit-ta" spellcheck="false"></textarea>`; const ta = body.firstElementChild; ta.value = text; ta.focus();
    const done = () => { err.remove(); cancel.remove(); save.remove(); hd.querySelectorAll("[data-hid]").forEach(c => { c.style.display = ""; delete c.dataset.hid; }); renderKind(body, it); };
    cancel.onclick = done;
    ta.onkeydown = e => { if (e.key === "Escape"){ e.preventDefault(); done(); } if ((e.metaKey || e.ctrlKey) && e.key === "s"){ e.preventDefault(); save.click(); } };
    save.onclick = async () => { save.disabled = true; err.textContent = "";
      try { const r = await apost("/api/save_copy", {name: it.info.filename, text: ta.value}); if (!r || !r.ok) throw new Error((r && r.error) || "could not save");
        done(); toast(`Saved a copy to ${r.rel}. The Claude Science file is unchanged.`); }
      catch (e) { err.textContent = String(e.message || e); save.disabled = false; } };
  }).catch(e => toast(String(e.message || e)));
}

async function artEdit(info, ch){
  const r = await apost("/api/art_edit", Object.assign({org: info.from_org || S.org, artifact_id: info.artifact_id}, ch));
  if (!r || !r.ok) throw new Error((r && r.error) || "couldn't save");
  info.overlay = r.overlay; if (window.LIB_RESET) window.LIB_RESET();
  try { if (typeof RAIL !== "undefined" && RAIL.tab === "files" && RAIL_RENDER.files) RAIL_RENDER.files(); } catch (e) {}
  return r.overlay;
}
function moreMenu(anchor, info, root, it, opt){
  const ov = info.overlay || {};
  const items = [
    ov.pinned ? {t: "Unpin", icon: "PinSlash", fn: () => artEdit(info, {pinned: false}).then(() => toast("Unpinned"))} : {t: "Pin", icon: "Pin", fn: () => artEdit(info, {pinned: true, hidden: false}).then(() => toast("Pinned to the top of Files"))},
    ov.hidden || ov.deleted ? {t: "Unhide", icon: "Eye", fn: () => artEdit(info, {hidden: false, deleted: false}).then(() => toast("Shown in Files again"))} : {t: "Hide", icon: "EyeSlash", fn: () => artEdit(info, {hidden: true, pinned: false}).then(() => toast("Hidden from Files"))},
    "-",
    ...(info.root_frame_id && !info.is_user_upload ? [{t: "View in context", icon: "ChatSimple", fn: () => viewInContext(info)}] : []),
    {t: "Provenance", icon: "GitFork", fn: () => showProvenance(root, info, it, opt)},
    {t: "Copy link", icon: "Link", fn: () => { const l = `${location.origin}/?file=${info.id}#/s/${info.root_frame_id || S.root || ""}`; navigator.clipboard.writeText(l).then(() => toast("Link copied"), () => toast(l)); }},
    {t: "Rename", icon: "Edit", fn: async () => { const v = await dialog({title: "Rename file", input: info.filename, ok: "Rename"}); if (v == null) return;
      const nm = v.trim(); if (!nm || nm === info.filename) return; await artEdit(info, {name: nm === (info.orig_filename || "") ? "" : nm});
      info.filename = nm; if (typeof RAIL !== "undefined"){ RAIL.names = RAIL.names || {}; RAIL.names["f:" + info.id] = nm; drawRailTabs(); } toast("Renamed in this app — Claude Science keeps the original name"); }},
    /* Claude Science offers the markdown source as a download format, with its "unchecked" warning under it */
    ...(kindOf(info.content_type, info.filename) === "markdown" ? [
      {t: "Download .md", icon: "Download", fn: () => { const a = info.filename || "file", w = a.toLowerCase();
        download(`/api/artifact?org=${encodeURIComponent(info.from_org || S.org)}&vid=${encodeURIComponent(info.id)}`, w.endsWith(".md") ? a : w.endsWith(".markdown") ? `${a.slice(0, -9)}.md` : `${a}.md`); }},
      {note: "Unchecked; opening it can run code"}] : []),
    {t: "Export Metadata", icon: "File", fn: () => exportMeta(info)},
    {t: "Export to Cloud", icon: "Cloud", disabled: true, title: "Cloud export isn't available in this app"},
    "-",
    {t: "Delete", icon: "Trash", danger: true, fn: async () => {
      const ok = await dialog({title: `Delete ${info.filename}?`, body: "It's removed from this app's Files and closed here. Claude Science's copy isn't touched, so you can bring it back from Files → Show hidden.", ok: "Delete", danger: true});
      if (!ok) return; await artEdit(info, {deleted: true, pinned: false}); if (opt.onClose) opt.onClose(); else if (typeof closeRailTab === "function") closeRailTab("f:" + info.id); toast("Deleted from this app"); }},
  ];
  menu(anchor, items, {align: "left"});
}
async function viewInContext(info){
  const c = await api("/api/art_context", {org: info.from_org || S.org, vid: info.id}).catch(() => null);
  document.querySelector(".v10-fullov")?.remove();
  if (!c || !c.root){ toast("This file isn't linked to a conversation"); return; }
  if (c.org && c.org !== S.org){ toast("This file's conversation is in your previous Claude Science account"); return; }
  go(c.idx != null ? `#/s/${c.root}/conv/${c.frame}/${c.idx}` : `#/s/${c.root}`);
}
/* ---- Provenance — Claude Science's ProvenancePane (Code · Execution Log · Messages · Environment · Review),
   drawn over the preview from the stored lineage: reconstructed code + inputs, the cells that ran, the conversation
   and environment snapshots, and the reviewer's checks. Read-only. */
let provNext = 0, provTabNext = "code";   /* Claude Science keeps the open provenance tab when the version changes */
const P_LANG = l => { l = String(l || "python").toLowerCase(); return l === "r" ? "r" : l === "bash" || l === "sh" || l === "shell" ? "bash" : l; };
function pSpin(label){ return `<div role="status" class="v11-pload"><span class="v11-spin sm"></span>${E(label)}</div>`; }
function pBadge(t, kind = "", title = ""){ return `<span class="v11-bdg ${kind}"${title ? ` title="${E(title)}"` : ""}>${t}</span>`; }

/* CodePane: highlighted code with line numbers, a hover copy button, an optional sticky preamble,
   {{artifact:<vid>}} placeholders as chips, and an error line that toggles the traceback */
function provCode(host, {code, copyText, language, errorLine, traceback, amap, onArt, preamble}){
  const wrap = document.createElement("div"); wrap.className = "v11-cpane"; host.appendChild(wrap);
  if (preamble){ const st = document.createElement("div"); st.className = "v11-pre-st"; st.appendChild(preamble); wrap.appendChild(st); }
  const cb = document.createElement("button"); cb.type = "button"; cb.className = "v11-copy"; cb.title = "Copy"; cb.setAttribute("aria-label", "Copy"); cb.innerHTML = g("Copy", 16);
  cb.onclick = e => { e.stopPropagation(); navigator.clipboard.writeText(copyText ?? code ?? "").then(() => { cb.innerHTML = g("Check", 16); setTimeout(() => cb.innerHTML = g("Copy", 16), 1200); }, () => {}); };
  wrap.appendChild(cb);
  let src = String(code ?? ""), vids = [], sent = "";
  if (/\{\{artifact:[a-f0-9-]{36}\}\}/i.test(src)){
    sent = "ZZARTREF"; while (src.includes(sent)) sent += "Z";
    src = src.replace(/\{\{artifact:([a-f0-9-]{36})\}\}/gi, (m, v) => { vids.push(v); return `${sent}${vids.length - 1}${sent}`; });
  }
  const chipify = pre => {
    if (!vids.length) return;
    const re = new RegExp(`${sent}(\\d+)${sent}`, "g");
    const walk = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT); const hits = []; let n;
    while ((n = walk.nextNode())) if (n.nodeValue.includes(sent)) hits.push(n);
    for (const t of hits){
      const frag = document.createDocumentFragment(); let last = 0, m; const txt = t.nodeValue; re.lastIndex = 0;
      while ((m = re.exec(txt))){
        if (m.index > last) frag.append(txt.slice(last, m.index));
        const v = vids[+m[1]] || "", hit = amap && amap[v], ch = document.createElement("span");
        ch.className = "syntax-chip v11-achip" + (hit ? " ok" : "");
        if (hit){ ch.setAttribute("role", "button"); ch.tabIndex = 0; ch.title = `${hit.filename ? hit.filename + " · " : ""}version ${v}`; ch.textContent = hit.filename || `artifact-${v.slice(0, 8)}`;
          const open = e => { e.stopPropagation(); onArt && onArt(hit.artifactId, v, hit.filename); };
          ch.onclick = open; ch.onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); open(e); } }; }
        else { ch.title = `{{artifact:${v}}}`; ch.textContent = `artifact-${v.slice(0, 8)}`; }
        frag.append(ch); last = re.lastIndex;
      }
      if (last < txt.length) frag.append(txt.slice(last));
      t.replaceWith(frag);
    }
  };
  const lang = P_LANG(language);
  if (errorLine == null && !traceback){ mountCode(wrap, src, lang, {post: chipify}); return wrap; }
  let open = false;
  const tb = document.createElement("pre"); tb.className = "v11-tb"; tb.textContent = traceback || "(no traceback captured)";
  const toggle = () => { open = !open; if (open) after.before(tb); else tb.remove(); const b = wrap.querySelector(".v11-tbbtn"); if (b) b.textContent = (open ? "▼ " : "▶ ") + "traceback"; };
  const after = document.createElement("span"); after.className = "v11-anchor";
  if (errorLine == null){
    mountCode(wrap, src, lang, {post: chipify});
    const b = document.createElement("button"); b.type = "button"; b.className = "v11-tbbtn"; b.textContent = "▶ traceback"; b.onclick = toggle;
    wrap.append(b, after); return wrap;
  }
  const lines = src.split("\n"), first = lines.slice(0, errorLine).join("\n"), rest = lines.slice(errorLine).join("\n");
  mountCode(wrap, first, lang, {markLast: true, post: pre => { chipify(pre); pre.classList.add("nb"); const l = pre.querySelector(".v11-errl"); if (l) l.onclick = toggle; }});
  wrap.appendChild(after);
  if (rest) mountCode(wrap, rest, lang, {start: errorLine + 1, post: pre => { chipify(pre); pre.classList.add("nt"); }});
  return wrap;
}

/* the inputs this version read (dependency_mappings), grouped by name like Claude Science's DepInputChips */
function provInputs(inputs, onArt){
  const MAXG = 12, inferredMsg = "Detected by static analysis only — may not have contributed to this artifact";
  const prim = [], inf = []; for (const i of inputs) (i && i.consensus === "ast_only" ? inf : prim).push(i);
  const x = prim.length ? prim : inf, allInf = !prim.length;
  const groups = []; const by = new Map();
  x.forEach((s, k) => { const key = s.filename ?? s.version_id ?? `#${k}`; let gp = by.get(key);
    if (!gp){ gp = {label: s.filename ? s.filename : (s.version_id ? s.version_id.slice(0, 8) : "artifact"), entries: []}; by.set(key, gp); groups.push(gp); } gp.entries.push(s); });
  const showToggle = x.length < inputs.length || x.length > groups.length || groups.length > MAXG;
  const more = inf.length > 0 && !allInf && x.length === groups.length && groups.length <= MAXG ? `Show ${inf.length} inferred` : `Show all ${inputs.length}`;
  const el = document.createElement("div"); el.className = "v11-inputs"; let expanded = false;
  const chip = (label, count, title, entry, dim) => { const ok = !!(onArt && entry.artifact_id && entry.version_id);
    return `<button type="button" class="v11-ichip${dim ? " dim" : ""}" ${ok ? `data-aid="${E(entry.artifact_id)}" data-vid="${E(entry.version_id)}" data-fn="${E(label)}"` : "disabled"} title="${E(title || "")}">${E(label)}${count > 1 ? `<span class="n">×${count}</span>` : ""}</button>`; };
  const infLbl = n => `<span class="v11-inf" title="${allInf ? "All detected inputs are static-analysis-only attributions — may not have contributed to this artifact" : "Static-analysis-only attributions — may not have contributed to this artifact"}">inferred · ${n}</span>`;
  const draw = () => {
    let h = `<span class="lb">Inputs</span>`;
    if (expanded){
      prim.forEach(s => h += chip(s.filename || (s.version_id ? s.version_id.slice(0, 8) : "artifact"), 1, s.version_id, s, false));
      if (inf.length) h += infLbl(inf.length);
      inf.forEach(s => h += chip(s.filename || (s.version_id ? s.version_id.slice(0, 8) : "artifact"), 1, inferredMsg, s, true));
    } else {
      if (allInf && x.length) h += infLbl(inf.length);
      groups.slice(0, MAXG).forEach(gp => h += chip(gp.label, gp.entries.length, gp.entries.length > 1 ? `${gp.entries.length} versions — expand to open each` : allInf ? inferredMsg : gp.entries[0].version_id, gp.entries[0], allInf));
    }
    if (showToggle) h += `<button type="button" class="v11-ghost xs" aria-expanded="${expanded}">${expanded ? "Show less" : more}</button>`;
    el.innerHTML = h;
  };
  el.addEventListener("click", e => { const t = e.target.closest("button"); if (!t) return;
    if (t.classList.contains("v11-ghost")){ expanded = !expanded; draw(); return; }
    if (t.dataset.vid && onArt) onArt(t.dataset.aid, t.dataset.vid, t.dataset.fn); });
  draw(); return el;
}

function provRecord(rec){
  const el = document.createElement("div");
  if (rec.kind === "save"){ el.className = "v11-save"; el.innerHTML = `<span>saved by ${E(rec.by || "")} · ${rec.at ? E(new Date(rec.at).toLocaleTimeString()) : ""}${rec.branched_from ? ` · branched from ${E(String(rec.branched_from).slice(0, 8))}` : ""}</span>`; return el; }
  if (rec.kind === "app_tool" || rec.kind === "user_edit"){ el.className = "v11-span";
    el.innerHTML = rec.kind === "app_tool" ? `<span class="m">agent</span> · <code>${E(rec.tool || "")}</code><span class="m t">${E(JSON.stringify(rec.args ?? {}))}</span><span class="tm">${rec.at ? E(new Date(rec.at).toLocaleTimeString()) : ""}</span>`
      : `<span class="m">you</span> · edit <code>${E((rec.diff || {}).field || "")}</code>: <span class="m t">${E((rec.diff || {}).prev || "∅")}</span> → <span class="t">${E((rec.diff || {}).next || "")}</span><span class="tm">${rec.at ? E(new Date(rec.at).toLocaleTimeString()) : ""}</span>`;
    return el; }
  el.className = "v11-rec";
  const st = rec.exit_status, bad = st && st !== "ok";
  let sb = "";
  if (st === "cancelled") sb = pBadge(`${g("Prohibit", 12)}cancelled`, "", "Stopped before finishing");
  else if (bad) sb = pBadge(st === "kernel_died" ? "kernel died" : "error", "", `${st === "kernel_died" ? "Kernel died" : "Error"}${rec.error_lineno != null ? ` at line ${rec.error_lineno}` : ""} — recorded when this version was made`);
  const env = rec.kernel_kind === "operon" ? "repl" : rec.kernel_kind === "host_tool" ? "edit_file" : (rec.conda_env || "");
  el.innerHTML = `<div class="h"><div class="l"><span class="ix">[${E(rec.cell_index)}]</span>${pBadge(E(rec.language || ""))}${sb}</div><span class="env">${E(env)}</span></div>`;
  provCode(el, {code: rec.source || "", language: rec.language, errorLine: rec.error_lineno ?? undefined, traceback: bad && rec.stderr ? rec.stderr : undefined});
  const fw = (rec.files_written || []).map(f => String((f && f.path) || "").split("/").pop()).filter(Boolean);
  if (fw.length) el.insertAdjacentHTML("beforeend", `<div class="wr">→ wrote ${E(fw.join(", "))}</div>`);
  return el;
}

/* the execution log is long (hundreds of cells): render only the rows near the view, like Claude Science's virtual list */
function provLog(host, recs){
  const sc = document.createElement("div"); sc.className = "v11-logsc"; host.appendChild(sc);
  const top = document.createElement("div"), list = document.createElement("div"), bot = document.createElement("div"); sc.append(top, list, bot);
  const est = r => r.kind === "save" || r.kind === "app_tool" || r.kind === "user_edit" ? 34 : (typeof r.source === "string" && r.source ? 64 + (r.source.split("\n").length) * 19 : 64);
  const h = recs.map(est); let a = 0, b = 0, raf = 0;
  const offs = () => { const o = new Array(h.length + 1); o[0] = 0; for (let i = 0; i < h.length; i++) o[i + 1] = o[i] + h[i]; return o; };
  const draw = () => { raf = 0; if (!sc.isConnected) return;
    const o = offs(), y0 = Math.max(0, sc.scrollTop - 1000), y1 = sc.scrollTop + sc.clientHeight + 1000;
    let s = 0; while (s < h.length && o[s + 1] <= y0) s++;
    let e = s; while (e < h.length && o[e] < y1) e++;
    if (s === a && e === b && list.childElementCount) return;
    a = s; b = e; top.style.height = o[s] + "px"; bot.style.height = (o[h.length] - o[e]) + "px";
    list.replaceChildren(...recs.slice(s, e).map((r, k) => { const el = provRecord(r); el.dataset.index = s + k; return el; }));
    measure();
  };
  const measure = () => { let shift = 0;
    list.querySelectorAll(":scope > [data-index]").forEach(el => { const i = +el.dataset.index, m = el.getBoundingClientRect().height;
      if (m > 0 && Math.abs(m - h[i]) > .5){ if (el.getBoundingClientRect().top < sc.getBoundingClientRect().top) shift += m - h[i]; h[i] = m; } });
    const o = offs(); top.style.height = o[a] + "px"; bot.style.height = (o[h.length] - o[b]) + "px";
    if (shift) sc.scrollTop += shift; };
  sc.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(draw); }, {passive: true});
  new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(draw); }).observe(sc);
  /* highlighting finishes later and changes row heights a little */
  new MutationObserver(() => { clearTimeout(sc._mt); sc._mt = setTimeout(measure, 60); }).observe(list, {childList: true, subtree: true});
  draw();
}

function provEnv(host, env){
  const fmt = t => { try { return new Date(t).toLocaleString(undefined, {month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"}); } catch (e) { return t; } };
  const pk = env.packages || [], ops = env.op_log || [];
  host.innerHTML = `<div class="v11-env"><div class="chips"><div class="c"><span class="k">Environment</span><span class="v">${E(env.environment_name || "")}</span></div><div class="c"><span class="k">Python</span><span class="v">${E(env.python_version || "")}</span></div><div class="c"><span class="k">Packages</span><span class="v">${pk.length}</span></div></div>
    <div class="v11-ctw"><table class="v11-ct"><thead><tr><th>Package</th><th>Version</th></tr></thead><tbody>${pk.map(p => `<tr><td class="mono p">${E(p.name)}</td><td class="mono s">${E(p.version)}</td></tr>`).join("")}</tbody></table></div>
    ${ops.length ? `<div class="ops"><h3>Operations</h3><div class="v11-ctw"><table class="v11-ct"><thead><tr><th>Time</th><th>Operation</th><th>Packages</th><th>Result</th></tr></thead><tbody>${ops.map(o => `<tr><td class="s nw">${E(fmt(o.timestamp))}</td><td>${pBadge(E(o.operation || ""))}${o.channel ? `<span class="ch">(${E(o.channel)})</span>` : ""}</td><td class="mono p tr" title="${E((o.packages || []).join(", "))}">${E((o.packages || []).join(", ") || "-")}</td><td class="s"${o.error_message ? ` title="${E(o.error_message)}"` : ""}>${E(o.result ?? "")}</td></tr>`).join("")}</tbody></table></div></div>` : ""}</div>`;
}

const P_ORDER = {fail: 0, warn: 1, inconclusive: 2, pass: 3}, P_VAR = {pass: "ok", warn: "warn", fail: "bad", inconclusive: ""};
const pFixed = c => c.status === "resolved" && (c.verdict === "fail" || c.verdict === "warn");
const pOpen = cs => cs.filter(c => (c.verdict === "fail" || c.verdict === "warn") && c.status !== "resolved").length;
function provReview(host, checks, info, onTranscript){
  if (!checks.length){ host.innerHTML = `<div class="v11-rvnone"><svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"></circle></svg>No checks run yet.</div>`; return; }
  const st = c => c.source_ref && c.source_ref.kind === "message_span" ? c.source_ref.start : -1;
  const rows = [...checks].sort((x, y) => (st(y) - st(x)) || ((P_ORDER[x.verdict] ?? 9) - (P_ORDER[y.verdict] ?? 9)));
  const root = info.root_frame_id;
  host.innerHTML = `<div class="v11-rv"><div class="hd">Checks<span>· ${rows.length}</span></div>${rows.map(c => {
    const sub = c.source_ref && c.source_ref.kind === "message_span" && root && c.source_ref.frame_id !== root;
    const fixed = pFixed(c), res = c.resolution || {}, claimed = c.status === "claimed" && res.by === "agent";
    const claim = c.verdict === "inconclusive" ? (c.evidence ? E(c.evidence) : `<span class="m">reviewer could not verify</span>`) : (c.claim ? E(c.claim) : `<span class="m">(no claim text)</span>`);
    return `<div class="row" data-testid="finding-row"><div class="in">
      <div class="cl"><div class="t${fixed ? " fixed" : ""}" data-claim>${claim}</div></div>
      ${c.verdict !== "inconclusive" && c.evidence ? `<div class="ev">${E(c.evidence)}</div>` : ""}
      ${c.rebuttal ? `<div class="rb"><span class="m">rebuttal — </span>${E(c.rebuttal)}</div>` : ""}
      ${(c.status === "claimed" || fixed) && res.by === "agent" && res.note ? `<div class="ad"><span class="m">addressed by agent — </span>${E(res.note)}</div>` : ""}
      <div class="bd">${pBadge(E(c.verdict), P_VAR[c.verdict] || "")}${c.status === "unaddressed" ? pBadge("unaddressed", "", c.rebuttal ? "Retracted — a later review declined this finding; the note above says why" : "Not fixed yet") : ""}${fixed ? pBadge("resolved", "ok", "Fixed — a later review confirmed the fix, or a newer version of the artifact replaced the flagged one") : ""}${claimed ? pBadge("addressed by agent · pending review", "", "Marked addressed by the agent — a self-report, pending review; the next review confirms the fix or re-surfaces the finding") : ""}${c.reviewer_kind === "shadow" ? pBadge("shadow", "", "From the continuous background reviewer that watches the session as it runs") : ""}${c.reviewer_model ? pBadge(`${E(c.reviewer_model)}${c.reviewer_idx != null ? `<span class="m">#${E(c.reviewer_idx)}</span>` : ""}`) : ""}${sub ? pBadge("in subagent") : ""}${c.reviewer_frame_id && onTranscript ? `<button type="button" class="v11-sbtn sm" data-rf="${E(c.reviewer_frame_id)}">View reviewer transcript</button>` : ""}</div>
    </div></div>`; }).join("")}</div>`;
  host.querySelectorAll("[data-rf]").forEach(b => b.onclick = () => onTranscript(b.dataset.rf));
}

function showProvenance(root, info, it, opt){
  if (root.classList.contains("prov")) return;
  const hd = root.querySelector(".v10-hd"), body = root.querySelector(".v10-body");
  const org = info.from_org || S.org;
  root.classList.add("prov");
  const hidden = [...hd.querySelectorAll(".v10-fname,.v10-hostp,[data-a=edit],.v10-dg")].filter(x => x.style.display !== "none");
  hidden.forEach(x => x.style.display = "none");
  const nav = document.createElement("nav"); nav.className = "v11-pnav"; nav.setAttribute("aria-label", "Artifact breadcrumb");
  nav.innerHTML = `<button type="button" class="ibtn" data-p="back" title="Back to preview (Esc)" aria-label="Back to preview" data-testid="artifact-provenance-close">${g("ArrowLeft", 14)}</button><button type="button" class="v11-pfn" data-p="back" title="${E(info.filename)}" aria-label="Back to preview of ${E(info.filename)}">${E(info.filename)}</button>`;
  const tail = document.createElement("span"); tail.className = "v11-ptail"; tail.innerHTML = `${g("CaretRight", 12)}<span aria-current="page">Provenance</span>`;
  const stp = hd.querySelector(".vstep"), stpAt = stp ? stp.nextSibling : null;
  hd.prepend(nav); if (stp) nav.appendChild(stp); nav.appendChild(tail);
  const back = () => { root.classList.remove("prov"); if (stp) hd.insertBefore(stp, stpAt && stpAt.parentNode === hd ? stpAt : null); nav.remove(); hidden.forEach(x => x.style.display = ""); root._provBack = null;
    document.removeEventListener("keydown", esc, true); renderKind(body, it); };
  root._provBack = back;
  const esc = e => { if (e.key !== "Escape" || !root.isConnected || !root.classList.contains("prov") || opt.full || document.querySelector(".v10-menu,.v10-dlgov")) return;
    if (!root.closest("#railinfo")) return; e.stopPropagation(); back(); };
  document.addEventListener("keydown", esc, true);
  nav.querySelectorAll('[data-p="back"]').forEach(x => x.onclick = e => { e.stopPropagation(); back(); });

  const openArt = (aid, vid, fn) => { if (opt.full && opt.onVersion) opt.onVersion(vid); else if (typeof openRailFile === "function") openRailFile(vid, fn); };
  const toTranscript = rf => { document.querySelector(".v10-fullov")?.remove(); if (info.root_frame_id) go(`#/s/${info.root_frame_id}/conv/${rf}`); };
  body.dataset.kind = "prov";
  body.innerHTML = `<div class="v11-prov"><div class="v11-ptabs"><div class="tl" role="tablist"></div><div class="tr"></div></div><div class="v11-ppanel" role="tabpanel">${pSpin("Generating reproduction code…")}</div></div>`;
  const tl = body.querySelector(".tl"), trr = body.querySelector(".tr"), panel = body.querySelector(".v11-ppanel");
  let L = null, checks = [], tab = (opt && opt.startTab) || "code", tok = 0; const cache = {}; root._provTab = tab;
  const tabs = () => {
    const g2 = !!(L && L.has_cell_sources && L.frame_id), ms = !!(L && L.has_messages && L.frame_id), en = !!(L && L.has_environment), n = pOpen(checks);
    const t = [["code", "Code"], g2 && ["execution-log", "Execution Log"], ms && ["messages", "Messages"], en && ["environment", "Environment"], ["review", `Review${n ? `<span class="n" title="${n} open finding${n === 1 ? "" : "s"}">${n}</span>` : ""}`]].filter(Boolean);
    if (L && !t.some(x => x[0] === tab)) tab = "code";
    root._provTab = tab;
    tl.innerHTML = t.map(([k, v]) => `<button type="button" role="tab" class="v11-tab" data-t="${k}" data-testid="provenance-tab-${k}" aria-selected="${k === tab}"${k === tab ? " data-active" : ""}>${v}</button>`).join("");
    trr.innerHTML = tab === "code" && L && L.code ? `<button type="button" class="v11-sbtn xs" data-dl="script" title="Download standalone script + inputs + environment.yml. A model may have rewritten this code; it runs outside the sandbox, with your full access.">${g("Download", 14)}Download script</button>`
      : tab === "execution-log" && L && L.has_cell_sources ? `<button type="button" class="v11-sbtn xs" data-dl="notebook" title="Download notebook bundle (cells that produced this artifact)">${g("Download", 14)}Download notebook</button>` : "";
  };
  tl.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b || b.dataset.t === tab) return; tab = b.dataset.t; tabs(); show(); });
  trr.addEventListener("click", e => { const b = e.target.closest("[data-dl]"); if (!b) return;
    download(`/api/prov_bundle?org=${encodeURIComponent(org)}&vid=${encodeURIComponent(info.id)}&kind=${b.dataset.dl}`, ""); });
  const show = async () => {
    const my = ++tok; panel.innerHTML = ""; panel.scrollTop = 0;
    if (!L){ panel.innerHTML = pSpin("Generating reproduction code…"); return; }
    if (tab === "code"){
      if (!L.code){ panel.innerHTML = `<div class="v11-pnone">${L.has_cell_sources ? "No reproduction code available for this version" : "No reproduction code — this version has no recorded execution"}</div>`; return; }
      const inputs = ((L.dependency_mappings || {}).inputs || []).filter(Boolean), amap = Object.assign({}, L.artifact_map || {});
      for (const m of inputs) if (m.version_id && m.artifact_id) amap[m.version_id] = {artifactId: m.artifact_id, filename: m.filename ?? undefined};
      const pre = document.createElement("div"); pre.className = "v11-pre-in";
      if (inputs.length){ const r = document.createElement("div"); r.className = "row"; r.appendChild(provInputs(inputs, openArt)); pre.appendChild(r); }
      const nt = document.createElement("div"); nt.className = "note"; nt.innerHTML = `Claude-generated reconstruction${L.has_cell_sources && L.frame_id ? ` · see <span class="v11-link" role="button" tabindex="0">Execution Log</span> for the raw record` : ""}`;
      pre.appendChild(nt); const lk = nt.querySelector(".v11-link"); if (lk) lk.onclick = () => { tab = "execution-log"; tabs(); show(); };
      provCode(panel, {code: L.code, copyText: L.code, language: L.language, amap, onArt: openArt, preamble: pre});
      return;
    }
    const part = tab === "review" ? null : tab;
    if (part && !cache[part]){ panel.innerHTML = pSpin(tab === "execution-log" ? "Loading execution log..." : tab === "messages" ? "Loading messages..." : "Loading environment...");
      cache[part] = await api("/api/lineage", {org, vid: info.id, part}).catch(() => ({})); if (my !== tok) return; panel.innerHTML = ""; }
    if (tab === "execution-log"){ const recs = (cache[part].interactions || []);
      if (!recs.length){ panel.innerHTML = `<div class="v11-pnone">No execution records for this artifact</div>`; return; } provLog(panel, recs); return; }
    if (tab === "messages"){ const box = document.createElement("div"); box.className = "v11-pmsgs"; const inn = document.createElement("div"); inn.className = "in"; box.appendChild(inn); panel.appendChild(box);
      /* Claude Science's message history: one block per message (flex column, 12px between its text and its tools,
         16px between messages), no GENERATED trays or turn footers; each text block has a copy button on hover */
      inn._noTray = true; inn._noFoot = true; inn._noSynth = true;
      for (const m of (cache[part].messages || [])){
        closeGroup(); const before = inn.childElementCount;
        renderMessages([Object.assign({}, m, {cell_images: null})], inn, {noflush: true});   /* no cell figures here, as in Claude Science */
        const added = [...inn.children].slice(before); if (!added.length) continue;
        const w = document.createElement("div"); w.className = "v11-pm" + (added.some(a => a.classList.contains("uturn")) ? " u" : "");
        inn.insertBefore(w, added[0]); added.forEach(a => w.appendChild(a));
        w.querySelectorAll(":scope>.turn.prose").forEach(t => t.insertAdjacentHTML("afterbegin",
          `<button class="v11-tcopy" aria-label="Copy to clipboard" title="Copy to clipboard">${aic("Copy", 16) || "⧉"}</button>`));
      }
      closeGroup(); if (typeof hl === "function") hl(inn);
      inn.addEventListener("click", e => { const b = e.target.closest(".v11-tcopy"); if (!b) return; e.stopPropagation();
        const t = b.parentElement.cloneNode(true); t.querySelector(".v11-tcopy")?.remove();
        navigator.clipboard.writeText(t.innerText.trim()); const h = b.innerHTML; b.innerHTML = aic("Check", 16) || "✓"; setTimeout(() => b.innerHTML = h, 1200); });
      return; }
    if (tab === "environment"){ provEnv(panel, cache[part].environment_snapshot || {}); return; }
    if (tab === "review") provReview(panel, checks, info, info.root_frame_id ? toTranscript : null);
  };
  Promise.all([api("/api/lineage", {org, vid: info.id}).catch(() => ({})), api("/api/version_checks", {org, vid: info.id}).catch(() => [])]).then(([l, c]) => {
    if (!root.classList.contains("prov")) return; L = l || {}; checks = Array.isArray(c) ? c : []; tabs(); show(); });
  tabs();
}
function openFull(info){
  document.querySelector(".v10-fullov")?.remove();
  const ov = document.createElement("div"); ov.className = "v10-fullov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  ov.innerHTML = `<div class="v10-fullbd"></div><div class="v10-fullcard"></div>`; document.body.appendChild(ov);
  ov.firstElementChild.addEventListener("click", () => close());
  const close = () => { ov.remove(); document.removeEventListener("keydown", key, true); };
  const key = e => { if (e.key === "Escape" && !document.querySelector(".v10-menu,.v10-dlgov")){ e.stopPropagation(); const pv = ov.querySelector(".v10.prov"); if (pv && pv._provBack) pv._provBack(); else close(); } };
  document.addEventListener("keydown", key, true);
  const mount = inf => mountViewer(ov.querySelector(".v10-fullcard"), inf, {full: true, onClose: close,
    onVersion: async v => { const n = await api("/api/artifact_info", {org: S.org, vid: v}).catch(() => null); if (n) mount(n); }});
  mount(info);
}

/* ---------------------------------------------------------------- hook into the app */
renderRailViewer = async function(vid){
  const el = $("#railinfo"); el.classList.add("viewer");
  el.innerHTML = `<div class="v10"><div class="v10-body">${spin()}</div></div>`;
  const nm = (RAIL.names || {})["f:" + vid] || "";
  const info = await api("/api/artifact_info", {org: S.org, vid, name: nm, root: S.root || ""}).catch(() => null);
  if (RAIL.tab !== "f:" + vid) return;
  if (info && info.id && info.id !== vid){ const k = "f:" + vid, j = RAIL.panels.indexOf(k); if (j >= 0) RAIL.panels[j] = "f:" + info.id; RAIL.names["f:" + info.id] = info.filename; railTab("f:" + info.id); return; }
  if (!info){ el.innerHTML = `<div class="v10"><div class="v10-body"><div class="vgone"><b>${E(nm || "This file")}</b> is no longer available.<div class="czgd" style="margin-top:6px">It was deleted in Claude Science, or it was a file in your own folders that has since been moved. The app looks in all your Claude Science accounts and in the original folder.</div></div></div></div>`; return; }
  RAIL.names = RAIL.names || {}; RAIL.names["f:" + vid] = info.filename; drawRailTabs();
  mountViewer(el, info);
};
renderPreview = async function(vb, url, name, ctype = "", compact = false){
  vb.classList.add("v10-host");
  const m = /[?&]vid=([0-9a-f-]{36})/.exec(url || "");
  let size = 0;
  if (m){ try { const inf = await api("/api/artifact_info", {org: S.org, vid: m[1]}); size = inf && inf.size_bytes || 0; } catch (e) {} }
  vb.innerHTML = `<div class="v10"><div class="v10-body"></div></div>`;
  return renderKind(vb.querySelector(".v10-body"), {url, filename: name, content_type: ctype, size});
};
const _vf = viewFile;
viewFile = async function(url, name, ctype = ""){
  const m = /[?&]vid=([0-9a-f-]{36})/.exec(url || "");
  if (m){ const info = await api("/api/artifact_info", {org: S.org, vid: m[1]}).catch(() => null); if (info) return openFull(info); }
  const r = await _vf(url, name, ctype); const vb = $("#vbody"); if (vb) vb.style.padding = "0"; return r;
};
CS10.openFull = openFull;
/* ---- GENERATED tray: Claude Science's turn-artifact tray (Jdn / Qdn).
   Doc-like files first, then images, then tables, then the rest; the card thumbnail is the same
   component the Files cards use; 5 cards and "+N more" once there are 7 or more. */
const trayRank = a => { const k = kindOf(a.content_type, a.filename);
  return ["markdown", "docx", "latex", "html", "pdf", "notebook", "plan"].includes(k) ? 0 : (k === "image" || k === "structure") ? 1 : ["csv", "spreadsheet", "parquet"].includes(k) ? 2 : 3; };
const split = n => (window.CS9 && CS9.midSplit ? CS9.midSplit(n) : ["", n]);
const cleanName = n => String(n || "").replace(/(?![\u200C\u200D])[\p{Cf}\u0000-\u001f\u007f-\u009f\u2028\u2029]/gu, "").slice(0, 255);
function trayCard(a){
  const nm = cleanName(a.filename), [hd, tl] = split(nm);
  return `<div class="gcard" data-vid="${E(a.version_id)}" data-name="${E(a.filename)}"><div class="gp" data-tray="${E(a.version_id)}"></div>`
    + `<div class="gf"><span class="v10-mtf" title="${E(nm)}">${hd ? `<span class="h">${E(hd)}</span>` : ""}<span class="${hd ? "t" : "h"}">${E(tl)}</span></span></div></div>`;
}
const trayIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const el = e.target; trayIO.unobserve(el);
  const a = el._art; if (!a || !(window.CS9 && CS9.thumbFor)) return;
  CS9.thumbFor({vid: a.version_id, ct: a.content_type || "", fn: a.filename || "", size: a.size || 0}).then(html => {
    el.innerHTML = html; el.dataset.th = a.version_id; CS9.hookThumb && CS9.hookThumb(el); }).catch(() => {});
}), {rootMargin: "300px"});
const TRAY = new Map();
new MutationObserver(() => document.querySelectorAll(".gp[data-tray]:not([data-tw])").forEach(el => {
  el.dataset.tw = 1; el._art = TRAY.get(el.dataset.tray); trayIO.observe(el); })).observe(document.body, {childList: true, subtree: true});
if (typeof genCards === "function"){
  genCards = function(arts){
    const list = (arts || []).map((a, i) => [a, i]).sort((x, y) => trayRank(x[0]) - trayRank(y[0]) || x[1] - y[1]).map(x => x[0]);
    if (!list.length) return "";
    list.forEach(a => TRAY.set(a.version_id, a));
    const over = list.length > 6, shown = over ? list.slice(0, 5) : list;
    return `<div class="gen"><div class="genh">GENERATED · ${list.length}</div><div class="gcards">${shown.map(trayCard).join("")}`
      + (over ? `<button type="button" class="v10-gmore" data-more="${list.length - 5}">+${list.length - 5} more</button><template>${list.slice(5).map(trayCard).join("")}</template>` : "")
      + `</div></div>`;
  };
  document.addEventListener("click", e => { const b = e.target.closest(".v10-gmore"); if (!b) return; e.preventDefault(); e.stopPropagation();
    const tpl = b.nextElementSibling, open = b.dataset.open === "1";
    if (!open){ b.insertAdjacentHTML("beforebegin", tpl.innerHTML); b.dataset.open = "1"; b.textContent = "Show less"; b.removeAttribute("aria-label"); }
    else { const box = b.parentElement, cards = [...box.querySelectorAll(":scope > .gcard")]; cards.slice(5).forEach(c => c.remove()); b.dataset.open = "0"; b.textContent = `+${b.dataset.more} more`; }
    b.setAttribute("aria-expanded", b.dataset.open === "1" ? "true" : "false");
  }, true);
}

})();
