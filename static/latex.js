/* LaTeX preview, the way Claude Science shows a .tex file.
   The document is converted with the open-source unified-latex library (the one Claude Science uses) and math is set
   with KaTeX; on top of that the same conventions are applied: the title block at \maketitle, numbered sections,
   figures, tables and equations, \ref and \cite links, a numbered bibliography, a placeholder for each picture, and a
   visible marker for any command that cannot be rendered. Nothing here compiles LaTeX. */
(() => {
"use strict";
const CDN = "https://cdn.jsdelivr.net/npm/";
let LIBS = null;
function load(){
  if (LIBS) return LIBS;
  LIBS = Promise.all([
    import(CDN + "@unified-latex/unified-latex-util-parse/+esm"),
    import(CDN + "@unified-latex/unified-latex-to-hast/+esm"),
    import(CDN + "@unified-latex/unified-latex-util-html-like/+esm"),
    import(CDN + "@unified-latex/unified-latex-util-arguments/+esm"),
    import(CDN + "unified@10.1.2/+esm"),
    import(CDN + "hast-util-to-html@8/+esm"),
    import(CDN + "katex@0.16.21/+esm"),
  ]).then(([parse, toHast, html, args, unified, toHtml, katex]) => {
    if (!document.querySelector("link[data-katex-css]")){
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = CDN + "katex@0.16.21/dist/katex.min.css"; l.dataset.katexCss = "1";
      document.head.appendChild(l); }
    return {getParser: parse.getParser, parse: parse.parse, toHast: toHast.unifiedLatexToHast, wrapPars: toHast.wrapPars, htmlLike: html.htmlLike, argsOf: args.getArgsContent,
            unified: unified.unified, toHtml: toHtml.toHtml, katex: katex.default || katex};
  }).catch(e => { LIBS = null; throw e; });
  return LIBS;
}

/* ------------------------------------------------------------ tables (Claude Science's) */
const TAGS = {emph: ["em", "emph"], textrm: ["span", "textrm"], textsf: ["span", "textsf"], texttt: ["span", "texttt"], textsl: ["span", "textsl"],
  textit: ["i", "textit"], textbf: ["b", "textbf"], sout: ["del", "sout"], textsuperscript: ["sup"], textsubscript: ["sub"],
  underline: ["u", "underline"], mbox: ["span", "mbox"], phantom: ["span", "phantom"],
  colorbox: ["div", "latex-box latex-colorbox"], fcolorbox: ["div", "latex-box latex-colorbox"], fbox: ["span", "latex-box latex-fbox"],
  framebox: ["span", "latex-box latex-fbox"], parbox: ["div", "latex-box"], makebox: ["span", "latex-box"], raisebox: ["span", "latex-box"],
  scalebox: ["span", "latex-box"], rotatebox: ["span", "latex-box"], resizebox: ["span", "latex-box"],
  footnote: ["span", "latex-footnote"], footnotetext: ["span", "latex-footnote"], thanks: ["span", "latex-footnote"], marginpar: ["span", "latex-marginpar"],
  title: ["h1", "latex-title"], author: ["div", "latex-author"], date: ["div", "latex-date"],
  textsc: ["span", "textsc"], textnormal: ["span"], textup: ["span"], textmd: ["span"], caption: ["figcaption", "caption"]};
const WITH_TEXT = {abstract: ["div", "environment abstract"], keywords: ["div", "latex-keywords"], address: ["div", "latex-address"],
  email: ["span", "latex-email"], affil: ["div", "latex-address"], affiliation: ["div", "latex-address"]};
const HEADS = {part: ["h1"], chapter: ["h2"], section: ["h3"], subsection: ["h4"], subsubsection: ["h5"],
  paragraph: ["h6", "section-paragraph"], subparagraph: ["h6", "section-subparagraph"], appendix: ["h2"]};
const SYM = {alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", vartheta: "ϑ", iota: "ι",
  kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", varpi: "ϖ", rho: "ρ", varrho: "ϱ", sigma: "σ", varsigma: "ς", tau: "τ", upsilon: "υ",
  phi: "φ", varphi: "ϕ", chi: "χ", psi: "ψ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ",
  Upsilon: "Υ", Phi: "Φ", Psi: "Ψ", Omega: "Ω", infty: "∞", partial: "∂", nabla: "∇", forall: "∀", exists: "∃", neg: "¬", cdot: "·", cdots: "⋯",
  ldots: "…", vdots: "⋮", ddots: "⋱", times: "×", div: "÷", pm: "±", mp: "∓", leq: "≤", geq: "≥", neq: "≠", approx: "≈", equiv: "≡", sim: "∼",
  subset: "⊂", supset: "⊃", subseteq: "⊆", supseteq: "⊇", in: "∈", notin: "∉", cap: "∩", cup: "∪", emptyset: "∅", leftarrow: "←",
  rightarrow: "→", Leftarrow: "⇐", Rightarrow: "⇒", leftrightarrow: "↔", Leftrightarrow: "⇔", uparrow: "↑", downarrow: "↓", and: "and",
  bullet: "•", circ: "∘", star: "⋆", dagger: "†", ddagger: "‡", S: "§", P: "¶", copyright: "©", pounds: "£", AA: "Å", angstrom: "Å",
  degree: "°", celsius: "°C", textmu: "µ", micro: "µ"};
const RULES = new Set(["toprule", "midrule", "bottomrule", "hline", "cline", "botrule", "colrule", "firsthline", "lasthline"]);
const DROP = new Set(["xspace", "protect", "relax", "hfill", "vfill", "centering", "raggedright", "raggedleft", "sloppy", "fussy", "noindent",
  "indent", "par", "allowbreak", "nobreak", "null", "strut", "unskip", "ignorespaces", "onecolumn", "negthinspace", "leavevmode", "normalfont",
  "maketitle", "tableofcontents", "listoffigures", "listoftables", "printbibliography", "printindex", "appendix", "frontmatter", "mainmatter",
  "backmatter", "today"]);
/* commands that only set up a printed page: Claude Science drops them together with their arguments */
const SETUP = new Set(["thispagestyle", "pagestyle", "pagenumbering", "newpage", "clearpage", "cleardoublepage", "pagebreak", "nopagebreak",
  "enlargethispage", "setstretch", "singlespacing", "doublespacing", "onehalfspacing", "setcounter", "addtocounter", "stepcounter", "refstepcounter",
  "definecolor", "rowcolor", "cellcolor", "columncolor", "arrayrulecolor", "bibliographystyle", "doi", "newblock", "setlength", "addtolength",
  "newlength", "settowidth", "setlist", "captionsetup", "hypersetup", "geometry", "pdfbookmark", "titleformat", "titlespacing", "titlelabel",
  "titleline", "titlerule", "newcommand", "renewcommand", "providecommand", "def", "newenvironment", "renewenvironment", "newtheorem",
  "DeclareRobustCommand", "DeclareMathOperator"]);
/* argument shapes the parser needs so those arguments are read as arguments, not as text */
const SIGS = {setstretch: "m", rowcolor: "o m o o", cellcolor: "o m", columncolor: "o m o o", arrayrulecolor: "o m", bibliographystyle: "m", doi: "m",
  DeclareMathOperator: "s m m", DeclareRobustCommand: "s m o o m", twocolumn: "o", fcolorbox: "o m o m m", titlelabel: "m", titleline: "s o m",
  titlerule: "s o", newlength: "m", settowidth: "m m", setlist: "o m", captionsetup: "o m", pdfbookmark: "o m m", tag: "s m",
  citep: "o o m", citet: "o o m", citealp: "o o m", citealt: "o o m", citeauthor: "m", citeyear: "m", cite: "o m", includegraphics: "s o o m"};
/* environments whose text Claude Science breaks into paragraphs */
const PARAS = new Set(["center", "flushleft", "flushright", "quote", "quotation", "minipage", "figure", "table", "abstract"]);
const CITES = new Set(["cite", "citep", "citet", "citealp", "citealt", "citeauthor", "citeyear"]);
const KMACROS = {"\\ensuremath": "\\TextOrMath{$#1$}{#1}", "\\xspace": "", "\\rmfamily": "\\rm", "\\bfseries": "\\bf", "\\itshape": "\\it",
  "\\sffamily": "\\sf", "\\ttfamily": "\\tt", "\\noindent": "", "\\smallskip": "", "\\medskip": "", "\\bigskip": "", "\\/": "",
  "\\mbox": "\\text{#1}", "\\num": "\\text{#1}", "\\si": "\\TextOrMath{$\\mathrm{#1}$}{\\mathrm{#1}}",
  "\\SI": "\\text{#1}\\;\\TextOrMath{$\\mathrm{#2}$}{\\mathrm{#2}}", "\\ang": "#1\\degree", "\\per": "/", "\\AA": "\\text{Å}",
  "\\angstrom": "\\text{Å}", "\\celsius": "\\degree\\text{C}", "\\micro": "\\text{µ}", "\\ohm": "\\Omega"};
/* label and citation keys, as Claude Science writes them into ids */
const KEYFIX = [[/\\-/g, "­"], [/\\_/g, "_"], [/\\\$/g, "$"], [/\\%/g, "%"], [/\\&/g, "&"], [/\\#/g, "#"], [/\\\{/g, "{"], [/\\\}/g, "}"],
  [/---/g, "—"], [/--/g, "–"], [/``/g, "“"], [/''/g, "”"], [/"/g, "”"], [/`/g, "‘"], [/'/g, "’"], [/<</g, "«"], [/>>/g, "»"], [/~/g, " "]];
const keyId = k => { let s = String(k); for (const [a, b] of KEYFIX) s = s.replace(a, b); return s; };

/* ------------------------------------------------------------ the unified-latex tree */
const isBlank = x => x.type === "whitespace" || x.type === "parbreak" || x.type === "comment" || (x.type === "string" && x.content === "");
const hasText = nodes => (nodes || []).some(x => !isBlank(x) && !(x.type === "macro" && x.content === "today"));
function raw(nodes){
  let s = "";
  for (const x of nodes || []){
    if (x.type === "string") s += x.content;
    else if (x.type === "whitespace") s += " ";
    else if (x.type === "group") s += "{" + raw(x.content) + "}";
    else if (x.type === "macro") s += "\\" + x.content + (x.args || []).map(a => a.openMark + raw(a.content) + a.closeMark).join("");
    else if (Array.isArray(x.content)) s += raw(x.content);
    else if (typeof x.content === "string") s += x.content;
  }
  return s;
}
function replacements(L){
  const h = L.htmlLike, A = L.argsOf, last = n => { const a = A(n); return a[a.length - 1] || []; };
  const R = {};
  for (const [k, [tag, cls]] of Object.entries(TAGS)) R[k] = n => h({tag, attributes: cls ? {className: cls} : {}, content: last(n)});
  for (const [k, [tag, cls]] of Object.entries(WITH_TEXT)) R[k] = n => hasText(last(n)) ? h({tag, attributes: {className: cls}, content: last(n)}) : undefined;
  for (const [k, [tag, cls]] of Object.entries(HEADS)) R[k] = n => { const a = A(n), at = a[0] ? {className: "starred"} : {};
    if (cls) at.className = cls; return h({tag, attributes: at, content: a.length ? a[a.length - 1] || [] : []}); };
  R["\\"] = () => h({tag: "br", attributes: {className: "linebreak"}});
  R["\n"] = () => h({tag: "br", attributes: {className: "literal-newline"}});
  for (const s of ["smallskip", "medskip", "bigskip"]) R[s] = () => h({tag: "br", attributes: {className: s}});
  R.url = n => { const u = raw(A(n)[0] || []) || "#"; return h({tag: "a", attributes: {className: "url", href: u}, content: [{type: "string", content: u}]}); };
  R.href = n => { const a = A(n); return h({tag: "a", attributes: {className: "href", href: raw(a[1] || []) || "#"}, content: a[2] || []}); };
  R.hyperref = n => { const a = A(n); return h({tag: "a", attributes: {className: "href", href: "#" + raw(a[0] || [])}, content: a[1] || []}); };
  R.vspace = n => h({tag: "div", attributes: {className: "vspace", "data-amount": raw(A(n)[1] || [])}});
  return R;
}
function environments(L){
  const h = L.htmlLike;
  return {thebibliography: env => {
    const items = []; let cur = null; const c = env.content || [];
    for (let i = 0; i < c.length; i++){ const x = c[i];
      if (x.type === "macro" && x.content === "bibitem"){
        let key = "", body = [];
        if (x.args && x.args.length){   // the parser hands the entry's text over as a last, unbracketed argument
          const k = [...x.args].reverse().find(a => a.openMark === "{"), tail = x.args[x.args.length - 1];
          key = k ? raw(k.content) : ""; if (tail && tail !== k && tail.openMark === "") body = tail.content || []; }
        else { let j = i + 1; while (j < c.length && c[j].type === "whitespace") j++;
          if (c[j] && c[j].type === "string" && c[j].content === "["){ while (j < c.length && !(c[j].type === "string" && c[j].content === "]")) j++; j++; }
          while (j < c.length && c[j].type === "whitespace") j++;
          if (c[j] && c[j].type === "group"){ key = raw(c[j].content); i = j; } }
        cur = {key: key.trim(), content: [...body]}; items.push(cur); continue; }
      if (cur && x.type !== "parbreak") cur.content.push(x); }
    return h({tag: "div", attributes: {className: "environment thebibliography"},
      content: items.map(it => h({tag: "div", attributes: {className: "bibitem", "data-bibkey": it.key}, content: it.content}))});
  }};
}
function prep(root, L){
  const visit = arr => {
    for (let i = arr.length - 1; i >= 0; i--){ const x = arr[i];
      if (x.type === "macro" && SETUP.has(x.content)){ arr.splice(i, 1); continue; }
      if (Array.isArray(x.content)) visit(x.content);
      for (const a of x.args || []) if (Array.isArray(a.content)) visit(a.content);
      if (x.type === "environment" && PARAS.has(x.env) && L.wrapPars) x.content = L.wrapPars(x.content); } };
  visit(root.content || []);
}
/* Claude Science moves \title, \author and \date (wherever they were set) to where \maketitle stands */
function placeTitle(root){
  const top = root.content || [], doc = top.find(x => x.type === "environment" && x.env === "document");
  const body = doc ? doc.content : top;
  const find = name => [...top, ...(doc ? body : [])].filter(x => x.type === "macro" && x.content === name);
  const authors = find("author"), multi = authors.some(a => (a.args || []).some(g => g.openMark === "["));
  const lastArg = n => { const a = n.args || []; return a.length ? a[a.length - 1].content : []; };
  const pick = [...new Set([...find("title").slice(-1), ...(multi ? authors : authors.slice(-1)), ...find("date").slice(-1)])].filter(n => hasText(lastArg(n)));
  const mt = body.findIndex(x => x.type === "macro" && x.content === "maketitle");
  if (!pick.length || mt < 0) return;
  const gone = new Set(pick);
  const strip = arr => { for (let i = arr.length - 1; i >= 0; i--) if (gone.has(arr[i])) arr.splice(i, 1); };
  strip(top); if (doc) strip(body);
  const at = body.findIndex(x => x.type === "macro" && x.content === "maketitle");
  const rest = body.splice(at).slice(1);
  for (const n of pick) body.push(n, {type: "whitespace"});
  body.push(...rest);
}

/* ------------------------------------------------------------ equations */
const NUMBERED = new Set(["equation", "align", "alignat", "flalign", "eqnarray", "gather"]);
const RENAME = {eqnarray: "align", flalign: "align", multline: "gather"};
function rows(s){   // top-level \\ splits (not inside braces or nested environments)
  const out = []; let depth = 0, env = 0;
  for (let i = 0; i < s.length; i++){ const c = s[i];
    if (c !== "\\"){ if (c === "{") depth++; else if (c === "}") depth = Math.max(0, depth - 1); continue; }
    const d = s[i + 1];
    if (d === "\\"){ if (depth === 0 && env === 0){ let n = 2; if (s[i + n] === "*") n++;
        if (s[i + n] === "["){ const p = i + n + 1, q = s.slice(p, p + 32).indexOf("]"); if (q !== -1) n = p + q - i + 1; }
        out.push({at: i, len: n}); i += n - 1; } else i++;
      continue; }
    if (d === "{" || d === "}"){ i++; continue; }
    const m = /^[a-zA-Z]+/.exec(s.slice(i + 1, i + 16));
    if (m){ if (m[0] === "begin") env++; else if (m[0] === "end") env = Math.max(0, env - 1); i += m[0].length; } }
  return out;
}
function planMath(tex, next){
  const m = /^\s*\\begin\{([a-zA-Z]+)(\*?)\}/.exec(tex); if (!m || m[2] || !NUMBERED.has(m[1])) return null;
  const end = `\\end{${m[1]}}`, e = tex.lastIndexOf(end); if (e < m[0].length) return null;
  const inner = tex.slice(m[0].length, e), parts = [];
  if (m[1] === "equation") parts.push([0, inner.length]);
  else { let s = 0; for (const r of rows(inner)){ parts.push([s, r.at]); s = r.at + r.len; } parts.push([s, inner.length]); }
  const labels = [], tags = []; let lastNo;
  parts.forEach(([a, b], k) => {
    const row = inner.slice(a, b); if (!row.trim() && k === parts.length - 1 && parts.length > 1) return;
    let no; const t = /\\tag\*?\s*\{([^{}]*)\}/.exec(row);
    if (t) no = t[1] || undefined; else if (!/\\(?:nonumber|notag)(?![a-zA-Z])/.test(row)){ no = next(); tags.push({at: b, text: `\\tag{${no}}`}); }
    if (no !== undefined) lastNo = no;
    for (const l of row.matchAll(/\\label\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)) if (no !== undefined) labels.push({id: keyId(l[1]), number: no});
  });
  let out = inner; for (const t of tags.sort((x, y) => y.at - x.at)) out = out.slice(0, t.at) + t.text + out.slice(t.at);
  return {tex: m[0] + out + tex.slice(e), labels, last: lastNo};
}
const cleanMath = tex => String(tex)
  .replace(/\\(begin|end)\{(equation|align|gather|multline|displaymath|eqnarray|flalign|alignat)(\*?)\}/g, (all, be, env, star) => {
    if (["equation", "align", "gather", "alignat"].includes(env)) return `\\${be}{${env}${star}}`;
    return RENAME[env] ? `\\${be}{${RENAME[env]}${star}}` : ""; })
  .replace(/\\label\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, "").trim();

/* ------------------------------------------------------------ the HTML pass */
const macroName = el => { if (el.nodeType !== 1 || !el.classList.contains("macro")) return ""; for (const c of el.classList) if (c.startsWith("macro-")) return c.slice(6); return ""; };
const argEls = el => [...el.children].filter(c => c.classList.contains("argument"));
const braceArg = el => argEls(el).find(a => a.dataset.openMark === "{");
const keyOf = el => { const a = argEls(el).find(x => x.textContent.trim()); return a ? a.textContent : ""; };
function walk(node, fn){ for (let c = node.firstElementChild; c; ){ const nx = c.nextElementSibling; if (fn(c) !== false) walk(c, fn); c = nx; } }

function finish(frag, L){
  const doc = frag.ownerDocument || document;
  /* 1: numbers (sections, equations, floats, bibliography) and labels */
  const labels = new Map(), bib = new Map(), heads = new Map(), maths = new Map(), cnt = [0, 0, 0];
  let eq = 0, fig = 0, tab = 0, cur = "";
  const LV = {H3: 1, H4: 2, H5: 3};
  walk(frag, el => {
    const lv = LV[el.tagName];
    if (lv && !el.classList.contains("starred")){ cnt[lv - 1]++; for (let i = lv; i < 3; i++) cnt[i] = 0; cur = cnt.slice(0, lv).join("."); heads.set(el, cur); }
    if (el.matches("div.display-math")){ const p = planMath(el.textContent, () => String(++eq));
      if (p){ maths.set(el, p); for (const l of p.labels) labels.set(l.id, l.number); if (p.last !== undefined) cur = p.last; } return false; }
    if (el.matches("div.environment")){
      if (el.classList.contains("figure") || el.classList.contains("figure*")){ fig++; cur = String(fig); }
      else if (el.classList.contains("table") || el.classList.contains("table*")){ tab++; cur = String(tab); } }
    if (el.matches("div.bibitem[data-bibkey]")){ const k = keyId(el.dataset.bibkey); if (k && !bib.has(k)) bib.set(k, bib.size + 1); }
    if (macroName(el) === "label"){ const k = keyOf(el); if (k) labels.set(keyId(k), cur); return false; }
  });
  const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const tex = (t, display) => L.katex.renderToString(t, {displayMode: display, output: "html", throwOnError: false, strict: "ignore", macros: Object.assign({}, KMACROS)});
  /* 2: rewrite */
  for (const [h, no] of heads) h.insertBefore(doc.createTextNode(no + " "), h.firstChild);
  const visit = el => {
    if (el.matches("div.display-math")){ const p = maths.get(el), src = p ? p.tex : el.textContent;
      el.textContent = ""; const seen = new Set();
      for (const l of (p && p.labels) || []) if (!seen.has(l.id)){ seen.add(l.id); const a = mk("a", "math-label-anchor"); a.id = l.id; el.appendChild(a); }
      el.insertAdjacentHTML("beforeend", tex(cleanMath(src), true)); return false; }
    if (el.matches("span.inline-math")){ const t = el.textContent; el.innerHTML = tex(t, false); return false; }
    if (el.matches("img.includegraphics")){ const src = el.getAttribute("src") || "", alt = el.getAttribute("alt") || "";
      el.replaceWith(mk("span", "inline-block text-text-300 text-sm italic py-2", `[${alt || src || "image"}]`)); return false; }
    if (el.matches("div.bibitem[data-bibkey]")){ const k = keyId(el.dataset.bibkey); el.removeAttribute("data-bibkey"); el.id = "cite-" + k;
      el.insertBefore(mk("span", "bib-label", `[${bib.get(k) ?? "?"}] `), el.firstChild); return true; }
    if (el.matches("div.environment.thebibliography")){
      const box = mk("div", "bibliography");
      for (const c of [...el.childNodes]){ if (c.nodeType === 3 && !c.nodeValue.trim()) continue; if (c.nodeType === 1 && c.tagName === "BR") continue;
        if (c.nodeType === 1 && c.tagName === "P" && c.querySelector(".bibitem")){ for (const d of [...c.childNodes]) if (!(d.nodeType === 3 && !d.nodeValue.trim())) box.appendChild(d); continue; }
        box.appendChild(c); }
      el.replaceWith(box); walk(box, visit); return false; }
    const name = macroName(el); if (!name) return true;
    if (name === "label"){ const k = keyOf(el), id = keyId(k);
      const fl = el.closest("div.environment"); const float = fl && ["figure", "figure*", "table", "table*"].some(c => fl.classList.contains(c));
      if (k && float && !fl.id) fl.id = id;
      const a = mk("a"); if (k) a.id = id; el.replaceWith(a);
      return false; }
    if (name === "ref" || name === "eqref"){ const k = keyOf(el);
      if (!k){ el.remove(); return false; }
      const id = keyId(k), no = labels.get(id) ?? "??", a = mk("a", "ref-link", name === "eqref" ? `(${no})` : no);
      a.setAttribute("href", "#" + id); a.title = k; el.replaceWith(a); return false; }
    if (CITES.has(name)){ const arg = braceArg(el), keys = (arg ? arg.textContent : "").split(",").map(s => s.trim()).filter(Boolean);
      const s = mk("span", "citation"); s.append("[");
      keys.forEach((k, i) => { if (i) s.append(", "); const id = keyId(k), a = mk("a", "ref-link", bib.has(id) ? String(bib.get(id)) : "?"); a.setAttribute("href", "#cite-" + id); s.append(a); });
      s.append("]"); el.replaceWith(s); return false; }
    const filled = argEls(el).some(a => a.children.length || a.textContent.trim() !== "");
    if (!filled){
      if (RULES.has(name) || DROP.has(name)){ el.remove(); return false; }
      if (Object.prototype.hasOwnProperty.call(SYM, name)){ el.replaceWith(doc.createTextNode(SYM[name])); return false; }
      const s = mk("span", `macro macro-${name} latex-unknown-macro`, `\\${name}`); s.title = "Unrecognized LaTeX command"; el.replaceWith(s); return false; }
    const s = mk("span", `macro macro-${name} latex-unknown-macro`, `\\${name}{…}`); s.title = "Unsupported LaTeX command — arguments not rendered";
    el.replaceWith(s); return false;
  };
  walk(frag, visit);
}

async function toHTML(text){
  const L = await load();
  let tree;
  try { const P = L.getParser({macros: Object.fromEntries(Object.entries(SIGS).map(([k, v]) => [k, {signature: v}]))}); tree = P.runSync(P.parse(String(text || ""))); }
  catch (e) { tree = L.parse(String(text || "")); }
  placeTitle(tree); prep(tree, L);
  const hast = L.unified().use(L.toHast, {macroReplacements: replacements(L), environmentReplacements: environments(L)}).runSync(tree);
  const tpl = document.createElement("template"); tpl.innerHTML = L.toHtml(hast);
  finish(tpl.content, L);
  const box = document.createElement("div"); box.appendChild(tpl.content); return box.innerHTML;
}

/* links inside a preview: \ref and \cite scroll within it, web links open outside the app */
function wire(host){
  host.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || !host.contains(a)) return;
    const href = a.getAttribute("href") || "";
    if (href.startsWith("#")){ e.preventDefault(); const id = href.slice(1);
      const t = [...host.querySelectorAll("[id]")].find(x => x.id === id); if (t) t.scrollIntoView({block: "start", behavior: "smooth"}); return; }
    if (/^https?:/i.test(href)){ e.preventDefault(); window.open(href, "_blank", "noopener"); }
  });
}

window.CSLatex = {toHTML, wire, load};
})();
