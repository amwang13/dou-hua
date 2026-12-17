// Dou Hua · chat Markdown rendered the way Claude Science renders it.
//
// Claude Science shows chat text with react-markdown, i.e. the open-source micromark parser driven through
// unified (remark → rehype). This module uses those same libraries with the same extensions:
//   · GFM (tables, autolinks, task lists, footnotes) with single-tilde strikethrough off
//   · directives, so ":::note Title" callouts work and a stray ":word" stays plain text
//   · math (KaTeX) only when the text has "$$" or "\(" / "\[" after clean-up; "$x$" is turned into math
//     by the same heuristics, a lone "$" is not
// and the same handling around them: small clean-ups of the text before parsing (code fences inside code fences,
// table rows split over lines, tables with no header line, numbered lists that start after a sentence), raw HTML
// shown as text, only safe link targets, and file names that match a file of the project turned into links that
// open the file. The behaviour was matched by comparing both apps on the same messages; the code is our own.
//
// window.MDCS.render(text) returns HTML once the libraries have loaded (MDCS.ok); until then index.html keeps
// using its earlier renderer, and re-renders the open session when this one becomes ready.

const CDN = "https://cdn.jsdelivr.net/npm/";
const imp = p => import(CDN + p + "/+esm");
const L = {};                       // loaded libraries
let PLAIN = null, MATH = null;      // the two processors (without / with math)

// ---------------------------------------------------------------- clean-ups before parsing
const FENCE_ANY = /^(`{3,}|~{3,})(.*)$/;
const FENCE_IND = /^ {0,3}(`{3,}|~{3,})(.*)$/;

// track ``` / ~~~ blocks so line-based clean-ups leave code alone
function fenceTracker(re){
  let len = 0, ch = "";
  return line => {
    const m = line.match(re);
    if (!m) return len > 0 ? "in" : "out";
    const c = m[1][0], n = m[1].length, rest = m[2];
    if (len === 0){ len = n; ch = c; } else if (c === ch && n >= len && /^\s*$/.test(rest)) len = 0;
    return "fence";
  };
}

// a ``` block whose body itself holds ``` gets a longer fence, so the inner one doesn't end it
function nestFences(t){
  const lines = t.split("\n"), out = [];
  let open = false, fence = "", lang = "", body = [];
  for (const line of lines){
    const m = line.match(/^(`{3,})(\w*)$/);
    if (!open){
      if (m){ open = true; fence = m[1]; lang = m[2]; body = []; } else out.push(line);
      continue;
    }
    if (line === fence){
      if (body.some(b => /`{3,}/.test(b))){
        let n = 3;
        for (const b of body){ const r = b.match(/`+/g); if (r) for (const x of r) n = Math.max(n, x.length); }
        const f = "`".repeat(n + 1);
        out.push(f + lang, ...body, f);
      } else out.push(fence + lang, ...body, fence);
      open = false; body = [];
    } else body.push(line);
  }
  if (open) out.push(fence + lang, ...body);
  return out.join("\n");
}

// a table row broken over several lines is joined back into one
function joinSplitRows(t){
  const lines = t.split("\n"), out = [];
  let inFence = false, fch = "", flen = 0, cols = 0;
  const isSep = s => /^\|(\s*:?-+:?\s*\|)+$/.test(s);
  const pipes = s => s.split("|").length - 1;
  const complete = (endsPipe, n) => endsPipe && (cols === 0 || n - 1 >= cols);
  let d = 0;
  while (d < lines.length){
    const h = lines[d], p = h.trim(), g = p.match(/^(`{3,}|~{3,})/);
    if (g){
      const b = g[1];
      if (inFence){ if (b[0] === fch && b.length >= flen) inFence = false; }
      else { inFence = true; fch = b[0]; flen = b.length; }
      cols = 0; out.push(h); d++; continue;
    }
    if (inFence){ out.push(h); d++; continue; }
    if (p === ""){ cols = 0; out.push(h); d++; continue; }
    if (isSep(p)){ cols = pipes(p) - 1; out.push(h); d++; continue; }
    const ends = p.endsWith("|");
    let n = p.startsWith("|") ? pipes(p) : 0;
    if (n > 0 && p.length > 1 && !complete(ends, n)){
      let acc = p, w = d + 1, joined = "", next = 0;
      while (w < lines.length){
        const C = lines[w].trim();
        if (C === "" || C.startsWith("|") || /^(`{3,}|~{3,})/.test(C) || ((ends || joined) && !C.includes("|"))) break;
        acc = acc + " " + C; n += pipes(C); w++;
        if (C.endsWith("|")){ joined = acc; next = w; if (complete(true, n)) break; }
      }
      if (joined){ out.push(joined); d = next; continue; }
    }
    if (!p.startsWith("|")) cols = 0;
    out.push(h); d++;
  }
  return out.join("\n");
}

// "2." right after a sentence can't start a list in CommonMark: put a blank line before it
const OL = /^ {0,3}\d{1,9}\.\s/, OL1 = /^ {0,3}1\.\s/, COLON_END = /:[*_~\s]*$/;
function listBreaks(t){
  if (!/\n {0,3}\d{1,9}\.\s/.test(t)) return t;
  const lines = t.split("\n"), out = [], f = fenceTracker(FENCE_IND);
  for (let i = 0; i < lines.length; i++){
    const line = lines[i], st = f(line);
    if (st === "fence"){ out.push(line); continue; }
    if (st === "out" && i > 0){
      const prev = lines[i - 1];
      if (OL.test(line) && !OL1.test(line) && prev.trim() !== "" && !OL.test(prev) &&
          (OL.test(lines[i + 1] ?? "") || COLON_END.test(prev))) out.push("");
    }
    out.push(line);
  }
  return out.join("\n");
}

// a bare {{artifact:id}} (outside code and link targets) becomes inline code, shown as a file chip
const ART_RE = /\{\{artifact:([a-f0-9-]{36})\}\}/gi;
function artifactCodes(t){
  if (!t.includes("{{artifact:")) return t;
  const lines = t.split("\n"), out = [], f = fenceTracker(FENCE_ANY);
  for (const line of lines){
    const st = f(line);
    out.push(st === "out" ? artifactCodeLine(line) : line);
  }
  return out.join("\n");
}
function artifactCodeLine(e){
  const parts = []; let n = 0;
  while (n < e.length){
    if (e[n] === "`"){
      const i = n; let l = 0;
      while (n < e.length && e[n] === "`"){ l++; n++; }
      const u = e.indexOf("`".repeat(l), n);
      if (u >= 0){ parts.push(e.slice(i, u + l)); n = u + l; } else { parts.push(e.slice(i)); n = e.length; }
      continue;
    }
    if (e[n] === "]" && e[n + 1] === "("){
      const i = n; n += 2; let depth = 1;
      while (n < e.length && depth > 0){ if (e[n] === "(") depth++; else if (e[n] === ")") depth--; n++; }
      parts.push(e.slice(i, n)); continue;
    }
    const r = n;
    while (n < e.length && e[n] !== "`" && !(e[n] === "]" && e[n + 1] === "(")) n++;
    let lastEnd = -1;
    let seg = e.slice(r, n).replace(ART_RE, (all, id, off) => {
      const zw = off === lastEnd ? "​" : ""; lastEnd = off + all.length;
      return `${zw}\`{{artifact:${id}}}\``;
    });
    if (seg.startsWith("`") && r > 0 && e[r - 1] === "`") seg = "​" + seg;
    if (seg.endsWith("`") && e[n] === "`") seg = seg + "​";
    parts.push(seg);
  }
  return parts.join("");
}

// rows of a table that has no |---| line get an empty header row and one (as Claude Science does; it doesn't
// skip code blocks here either)
function addMissingHeaders(t){
  const lines = t.split("\n"), out = [];
  const row = c => { const u = c.trim(); return u.startsWith("|") && u.endsWith("|") && u.length > 1; };
  const sep = c => /^\|(\s*:?-+:?\s*\|)+$/.test(c.trim());
  const ncols = c => c.trim().slice(1, -1).split("|").length;
  let inTable = false;
  for (let i = 0; i < lines.length; i++){
    const c = lines[i];
    if (sep(c)) inTable = true;
    else if (!row(c)) inTable = false;
    else if (!inTable){
      let hasSep = false;
      for (let d = i + 1; d < lines.length; d++){ const h = lines[d].trim(); if (h === "") break; if (sep(h)) hasSep = true; break; }
      if (!hasSep){ const n = ncols(c); out.push("|" + " &nbsp; |".repeat(n)); out.push("|" + " --- |".repeat(n)); inTable = true; }
    }
    out.push(c);
  }
  return out.join("\n");
}

// $x$ that looks like math becomes $$x$$ (single-dollar math is off in the parser, so prices stay text)
function dollarMath(t){
  if (!t.includes("$")) return t;
  const lines = t.split("\n"), out = [], f = fenceTracker(FENCE_ANY);
  for (const line of lines){
    const st = f(line);
    out.push(st === "out" && line.includes("$") ? dollarLine(line) : line);
  }
  return out.join("\n");
}
const escaped = (e, t) => { let n = 0; for (let r = t - 1; r >= 0 && e[r] === "\\"; r--) n++; return n % 2 === 1; };
const canOpen = (e, t) => { if (escaped(e, t) || e[t - 1] === "$") return false; const n = e[t + 1]; return n !== undefined && n !== "$" && !/\s/.test(n); };
const canClose = (e, t) => {
  if (escaped(e, t)) return false;
  const p = e[t - 1]; if (p === undefined || /\s/.test(p)) return false;
  const n = e[t + 1]; return n === undefined || (n !== "$" && !(n >= "0" && n <= "9"));
};
function findClose(e, t){
  while (t < e.length){
    const c = e[t];
    if (c === "`"){
      let r = 0; while (e[t] === "`"){ r++; t++; }
      const o = e.indexOf("`".repeat(r), t); t = o >= 0 ? o + r : e.length; continue;
    }
    if (c === "$"){
      if (escaped(e, t)){ t++; continue; }
      if (e[t + 1] === "$") return -t;
      if (canClose(e, t)) return t;
    }
    t++;
  }
  return -t;
}
function dollarLine(e){
  let out = "", n = 0, from = 0, budget = 50 * e.length;
  while (n < e.length){
    const c = e[n];
    if (c === "`"){
      const i = n; let l = 0; while (e[n] === "`"){ l++; n++; }
      const u = e.indexOf("`".repeat(l), n); n = u >= 0 ? u + l : e.length;
      out += e.slice(i, n); continue;
    }
    if (c === "$" && e[n + 1] === "$"){
      const i = n; while (e[n] === "$") n++;
      const l = e.indexOf("$$", n);
      if (l >= 0){ n = l + 2; while (e[n] === "$") n++; from = 0; }
      out += e.slice(i, n); continue;
    }
    if (c === "$" && n >= from && budget > 0 && canOpen(e, n)){
      const i = findClose(e, n + 1);
      budget -= Math.abs(i) - n;
      if (i < 0) from = -i;
      if (i > n + 1){ out += "$$" + e.slice(n + 1, i) + "$$"; n = i + 1; continue; }
    }
    out += c; n++;
  }
  return out;
}

// words between a table row and a lone "|" line belong to that row
function joinTrailingPipe(t){
  const lines = t.split("\n"), out = [];
  let r = 0;
  while (r < lines.length){
    const s = lines[r], o = s.trim();
    if (o.startsWith("|") && o.endsWith("|")){
      let i = r + 1; const words = []; let end = -1;
      while (i < lines.length){
        const u = lines[i].trim();
        if (u === ""){ i++; continue; }
        if (/^\|$/.test(u)){ end = i; break; }
        if (u.startsWith("|")) break;
        words.push(u); i++;
      }
      if (words.length > 0 && end >= 0){ out.push(o.slice(0, -1).trim() + " " + words.join(" ") + " |"); r = end + 1; continue; }
    }
    out.push(s); r++;
  }
  return out.join("\n");
}

const calloutTitles = t => t.replace(/^:::(note|tip|warning|info|caution)\s+(.+?)$/gm, (_, k, title) => `:::${k}[${title.trim()}]`);

function prepare(text){
  let t = String(text || "").replace(/\r\n?/g, "\n");
  t = artifactCodes(listBreaks(joinSplitRows(nestFences(t))));
  t = dollarMath(addMissingHeaders(t));
  return calloutTitles(joinTrailingPipe(t));
}
const needsMath = t => t.includes("$$") || /\\\(|\\\[/.test(t);

// ---------------------------------------------------------------- the project's files
// MDCS.files: lookup table name / id → {artifactId, versionId?, filename}; index.html fills it per session
const has = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
const lookup = k => has(MDCS.files, k) ? MDCS.files[k] : undefined;
const zB = e => (String(e).trim().match(/^\{\{artifact:([a-zA-Z0-9_-]+)\}\}$/) || [])[1] || null;
const hT = e => ((e || "").match(/^\{\{artifact:([a-zA-Z0-9_-]+)\}{1,2}$/) || [])[1] || null;
const hasScheme = e => { const t = e.replace(/[\t\n\r]/g, "").replace(/^[\x00-\x20]+/, "").replace(/\\/g, "/"); return /^[a-z][a-z0-9+.-]*:/i.test(t) || t.startsWith("//"); };
const UUID1 = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

function byId(e, allowUnknown){
  const strip = e.startsWith("art_"), id = strip ? e.slice(4) : e;
  const o = lookup(e) ?? lookup(id);
  if (o) return strip || id === o.artifactId ? o : { ...o, versionId: id };
  return allowUnknown ? { artifactId: id } : undefined;
}
let fuzzyFor = null, fuzzyMap = null;
const fuzzyKey = k => k.toLowerCase().replace(/[-_\s]/g, "").replace(/\.[^.]+$/, "");
function fuzzy(name){
  if (fuzzyFor !== MDCS.files){
    fuzzyFor = MDCS.files; fuzzyMap = new Map();
    for (const [k, v] of Object.entries(MDCS.files || {})){ const f = fuzzyKey(k); if (!fuzzyMap.has(f)) fuzzyMap.set(f, v); }
  }
  return fuzzyMap.get(fuzzyKey(name));
}
// which file a piece of inline code or a link target names, if any
function fileOf(e, href){
  if (!e) return;
  const z = zB(e); if (z) return byId(z, href);
  if (hasScheme(e)) return;
  const last = (e.split("/").pop() || "").split("?")[0] || e;
  let name = last; try { name = decodeURIComponent(last); } catch {}
  if (MDCS.files){
    const hit = lookup(e) ?? lookup(name) ?? lookup(e.replace(/^\.?\//, ""));
    if (hit) return hit;
    const lc = lookup(name.toLowerCase()); if (lc) return lc;
  }
  if (!href) return;
  const h = hT(e); if (h) return byId(h, true);
  const c = (e.match(/\/artifacts\/[^/]+\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\//i) || [])[1];
  if (c) return lookup(c) ?? { artifactId: c };
  const v = (e.match(/[?&]v=([A-Za-z0-9_-]+)/) || [])[1], d = v ? lookup(v) : undefined;
  if (d) return { ...d, versionId: v === d.artifactId ? undefined : v };
  if (!MDCS.files) return;
  const bare = name.replace(/^v[0-9a-f]+_/i, ""), p = bare !== name ? lookup(bare) : undefined;
  return p || fuzzy(name);
}
// an http(s) link whose path names a file of the project by id
function fileOfUrl(e){
  if (!e || !/^(?:https?:)?\/\//i.test(e)) return;
  let u; try { u = new URL(e, "https://relative.invalid"); } catch { return; }
  const segs = [...u.pathname.split("/").map(s => { try { return decodeURIComponent(s); } catch { return s; } }), ...u.searchParams.values()];
  let first = null;
  for (const s of segs){
    const id = hT(s) ?? s;
    const hit = UUID1.test(id) ? lookup(id) : undefined;
    if (!hit || (hit.filename || "").toLowerCase() === id) continue;
    if (id !== hit.artifactId) return byId(id, false);
    first = first || byId(id, false);
  }
  return first || undefined;
}

// ---------------------------------------------------------------- plugins
const CALLOUTS = ["note", "tip", "warning", "info", "caution"];
function callouts(){
  return tree => {
    L.visit(tree, (node, index, parent) => {
      if (node.type === "textDirective"){
        if (parent && typeof index === "number") parent.children[index] = { type: "text", value: ":" + node.name };
        return;
      }
      if (node.type !== "containerDirective" || !CALLOUTS.includes(node.name)) return;
      let title = "";
      const lab = node.children.find(c => c.data && c.data.directiveLabel);
      if (lab && lab.children){
        title = lab.children.map(c => c.value || "").join("");
        node.children = node.children.filter(c => !(c.data && c.data.directiveLabel));
      }
      node.data = node.data || {};
      node.data.hName = "div";
      node.data.hProperties = { "data-admonition": node.name, "data-title": title || undefined, className: "admonition" };
    });
  };
}
// a bare file id written in the text becomes a link named after the file
const UUID_IN = /(?<![\w/?=&-])[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}(?![\w/=&-])/gi;
function idLinks(){
  return tree => {
    if (!MDCS.files) return;
    L.visit(tree, (node, index, parent) => {
      if (node.type === "link" || node.type === "linkReference" || node.type === "image") return L.SKIP;
      if (node.type !== "text" || parent == null || index == null) return;
      const v = node.value; if (v.length < 36 || !v.includes("-")) return;
      const parts = []; let last = 0, hit = false;
      UUID_IN.lastIndex = 0;
      for (let m = UUID_IN.exec(v); m; m = UUID_IN.exec(v)){
        const id = m[0]; if (!has(MDCS.files, id)) continue;
        const f = MDCS.files[id];
        if (m.index > last) parts.push({ type: "text", value: v.slice(last, m.index) });
        parts.push({ type: "link", url: `{{artifact:${id}}}`, title: null, children: [{ type: "text", value: f.filename || `${id.slice(0, 8)}…` }] });
        last = m.index + id.length; hit = true;
      }
      if (!hit) return;
      if (last < v.length) parts.push({ type: "text", value: v.slice(last) });
      parent.children.splice(index, 1, ...parts);
      return [L.SKIP, index + parts.length];
    });
  };
}

// only safe link targets survive (http, https, mailto, xmpp, irc, ircs, or relative); file placeholders are kept
const SAFE_PROTO = /^(https?|ircs?|mailto|xmpp)$/i;
function safeUrl(e, key, node){
  try {
    const r = decodeURIComponent(e);
    if (r.startsWith("{{artifact:") || (key === "src" && node.tagName === "img" && /^(?:artifact|attachment):[\w-]+$/i.test(r))) return r;
  } catch {}
  const c = e.indexOf(":"), q = e.indexOf("?"), h = e.indexOf("#"), s = e.indexOf("/");
  return c === -1 || (s !== -1 && c > s) || (q !== -1 && c > q) || (h !== -1 && c > h) || SAFE_PROTO.test(e.slice(0, c)) ? e : "";
}
const textOf = n => n.type === "text" ? n.value : (n.children || []).map(textOf).join("");
const fileRef = f => f.versionId || f.latest || f.artifactId;

// what Claude Science's components do with each element
function finish(){
  return tree => {
    L.visit(tree, (node, index, parent) => {
      if (node.type === "raw"){                       // raw HTML is shown as text
        if (parent && typeof index === "number") parent.children[index] = { type: "text", value: node.value };
        return;
      }
      if (node.type !== "element") return;
      const pr = node.properties || (node.properties = {});
      for (const k of ["href", "src"]) if (typeof pr[k] === "string") pr[k] = safeUrl(pr[k], k, node);
      const tag = node.tagName;

      if (tag === "code" && !(parent && parent.type === "element" && parent.tagName === "pre")){
        const t = textOf(node);
        if (t.includes("\n")) return;
        const f = fileOf(t, false), z = zB(t);
        if (f){
          node.tagName = "span";
          node.properties = { role: "button", tabIndex: 0, className: ["mdart", "mdcode"], dataArt: fileRef(f), dataName: f.filename || t };
          if (z){ node.properties.title = `version ${z}`; node.children = [{ type: "text", value: `artifact-${z.slice(0, 8)}` }]; }
        } else if (z){
          node.properties = { className: ["mdcode-id"], title: t };
          node.children = [{ type: "text", value: `artifact-${z.slice(0, 8)}` }];
        }
        return;
      }
      if (tag === "a"){
        const href = pr.href || "";
        const f = fileOf(href, true) ?? fileOfUrl(href);
        if (f){
          node.tagName = "span";
          node.properties = { role: "button", tabIndex: 0, className: ["mdart", "mdlink"], dataArt: fileRef(f), dataName: f.filename || textOf(node) };
          return;
        }
        let out;
        if (hasScheme(href)) out = href;
        else if (/\/artifacts\/[^/]+\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\//i.test(href) || href.includes("?v=")) out = href;
        else if (href.startsWith("/")) out = href;
        if (!out){ node.tagName = "span"; node.properties = { className: ["mdnolink"] }; return; }
        if (out.startsWith("/") && !out.startsWith("//")){        // a path on this Mac: open it here, not as a web page
          node.properties = { href: out, className: ["mdpath"], dataPath: out };
          return;
        }
        node.properties = { href: out, target: "_blank", rel: "noopener noreferrer" };
        return;
      }
      if (tag === "img"){
        const src = pr.src || "";
        const id = hT(src) || ((src.match(/^(?:artifact|attachment):([\w-]+)$/i) || [])[1]);
        let f = id ? byId(id, true) : null;
        if (!f && src && !hasScheme(src) && !src.startsWith("/")) f = fileOf(src, true);
        if (f) pr.src = `/api/artifact?org=${encodeURIComponent(MDCS.org || "")}&vid=${encodeURIComponent(fileRef(f))}`;
        else if (src) pr.src = MDCS.resolveSrc ? MDCS.resolveSrc(src) : src;
        pr.loading = "lazy";
        return;
      }
      if (tag === "div" && pr.dataAdmonition){
        const kinds = { note: "ℹ️", info: "ℹ️", tip: "💡", warning: "⚠️", caution: "🚨" };
        const names = { note: "Note", info: "Info", tip: "Tip", warning: "Warning", caution: "Caution" };
        const k = kinds[pr.dataAdmonition] ? pr.dataAdmonition : "note";
        const title = pr.dataTitle || names[pr.dataAdmonition] || "Note";
        const el = (tagName, cls, children) => ({ type: "element", tagName, properties: cls ? { className: [cls] } : {}, children });
        node.properties = { className: ["admonition", "adm-" + k] };
        node.children = [
          el("div", "adm-t", [el("span", null, [{ type: "text", value: kinds[k] }]), el("span", null, [{ type: "text", value: title }])]),
          el("div", "adm-b", node.children)];
        return;
      }
      if (tag === "table" && parent && !(parent.type === "element" && (parent.properties || {}).className?.includes?.("tw"))){
        parent.children[index] = { type: "element", tagName: "div", properties: { className: ["tw"] }, children: [node] };
        return index;              // visit the wrapper next, so names inside table cells are handled too
      }
    });
  };
}

// ---------------------------------------------------------------- public
const MDCS = window.MDCS = {
  ok: false, mathOk: false, files: null, org: "", resolveSrc: null,
  render(text){
    const src = prepare(text);
    const proc = needsMath(src) && MATH ? MATH : PLAIN;
    return String(proc.processSync(src));
  },
  needsMath,
  prepare,
};

(async () => {
  try {
    const [u, rp, gfm, dir, r2h, str, vis] = await Promise.all([
      imp("unified@11.0.5"), imp("remark-parse@11.0.0"), imp("remark-gfm@4.0.1"), imp("remark-directive@3.0.1"),
      imp("remark-rehype@11.1.2"), imp("rehype-stringify@10.0.1"), imp("unist-util-visit@5.0.0")]);
    Object.assign(L, { visit: vis.visit, SKIP: vis.SKIP });
    const build = math => {
      let p = u.unified().use(rp.default).use(gfm.default, { singleTilde: false }).use(dir.default).use(callouts).use(idLinks);
      if (math) p = p.use(math.remark, { singleDollarTextMath: false });
      p = p.use(r2h.default, { allowDangerousHtml: true });
      if (math) p = p.use(math.rehype);
      return p.use(finish).use(str.default).freeze();
    };
    PLAIN = build(null);
    MDCS.ok = true;
    window.dispatchEvent(new Event("mdcs-ready"));
    // formulas: KaTeX loads in the background
    Promise.all([imp("remark-math@6.0.0"), imp("rehype-katex@7.0.1")]).then(([rm, rk]) => {
      if (!document.querySelector("link[data-katex-css]")){
        const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.katexCss = "1";
        l.href = CDN + "katex@0.16.21/dist/katex.min.css"; document.head.appendChild(l);
      }
      MATH = build({ remark: rm.default, rehype: rk.default });
      MDCS.mathOk = true;
      window.dispatchEvent(new Event("mdcs-math"));
    }).catch(e => { console.warn("math rendering unavailable", e); MDCS.mathOk = true; window.dispatchEvent(new Event("mdcs-math")); });
  } catch (e){
    console.warn("Claude Science-style Markdown unavailable; using the simpler renderer", e);
    MDCS.ok = false; MDCS.mathOk = true;
    window.dispatchEvent(new Event("mdcs-ready"));
  }
})();
