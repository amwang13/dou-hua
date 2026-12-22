/* ============================================================================
   Dou Hua — v9 layer (loaded after index.html's script).
   Rebuilds the sidebar, home page, menus and icons to match Claude Science.
   ========================================================================== */
"use strict";
const AIC={"Activity":57344,"Add":57345,"AddCircle":57346,"AddLarge":57652,"Agent":57347,"AgentSimple":57627,"AgentsSimple":57628,"Alarm":57348,"Android":57349,"Ant":57350,"Apple":57351,"Archive":57352,"ArrowBendUpRight":57560,"ArrowClockwise":57629,"ArrowCounterClockwise":57630,"ArrowDown":57353,"ArrowDownCircle":57354,"ArrowDownLeft":57641,"ArrowDownRight":57642,"ArrowInSquare":57355,"ArrowLeft":57356,"ArrowLeftCircle":57357,"ArrowOutSquare":57358,"ArrowReturn":57359,"ArrowRight":57360,"ArrowRightCircle":57361,"ArrowSplitRight":57362,"ArrowUp":57363,"ArrowUpCircle":57364,"ArrowUpLeft":57643,"ArrowUpRight":57365,"ArrowsOut":57366,"Artifacts":57367,"Atom":57368,"Attachment":57369,"Bank":57644,"Batch":57370,"Beaker":57371,"Binoculars":57372,"Bluetooth":57621,"BluetoothSlash":57622,"Book":57373,"BookClosed":57374,"BookText":57375,"Bookmark":57623,"Box":57376,"BrowseSelect":57377,"Bullhorn":57378,"Cache":57379,"Calendar":57380,"Camera":57381,"Capacity":57382,"CaretDown":57383,"CaretDownUp":57384,"CaretLeft":57385,"CaretRight":57386,"CaretUp":57387,"CaretUpDown":57388,"ChangesPlusMinus":57389,"ChangesPlusMinusFilled":57390,"Chart":57391,"ChartLine":57392,"Chat":57393,"ChatAdd":57394,"ChatAddFilled":57395,"ChatDelete":57396,"ChatDeleteFilled":57397,"ChatFilled":57398,"ChatSimple":57399,"ChatSimpleFilled":57400,"Chats":57401,"ChatsFilled":57402,"Check":57403,"CheckCircle":57404,"CheckCircleFilled":57405,"CheckDouble":57406,"Checklist":57407,"ChecklistFilled":57408,"Clipboard":57409,"ClipboardArrow":57410,"Clock":57411,"Cloud":57412,"CloudFilled":57413,"CloudSlash":57414,"CloudSlashFilled":57415,"Code":57416,"CodeBlock":57417,"CodeBrackets":57418,"CodeFilled":57419,"CoffeeCup":57420,"Collapse":57421,"CommandCard":57422,"CommandLine":57423,"CommandLineFilled":57424,"CommandLinePrompt":57425,"Compact":57426,"Computer":57427,"ComputerClassic":57624,"Concierge":57428,"Connectors":57429,"Copy":57430,"Create":57431,"CreditCard":57432,"Cursor":57433,"CursorFilled":57434,"DNA":57435,"Database":57436,"Disconnect":57437,"Dispatch":57438,"DollarSign":57439,"DotsCircle":57440,"DotsHorizontal":57441,"DotsVertical":57442,"Download":57443,"Edit":57444,"EditFilled":57649,"Email":57445,"Evals":57446,"Expand":57447,"ExtendedThinking":57448,"Eye":57449,"EyeFrame":57635,"EyeSlash":57450,"Fastforward":57451,"File":57452,"FileAdd":57453,"FileUpload":57454,"Files":57455,"Filter":57456,"Flag":57457,"Folder":57458,"FolderOpen":57459,"FolderPlus":57460,"Frame":57636,"Ghost":57461,"GhostFilled":57462,"Gift":57463,"GitBranch":57464,"GitCommit":57465,"GitDiff":57466,"GitFork":57467,"GitMerge":57468,"GitMergeConflict":57469,"GitMergeQueue":57617,"GitMergedSimple":57470,"GitPullRequest":57471,"GitPullRequestClosed":57472,"GitPullRequestDraft":57473,"Globe":57474,"Goal":57645,"GraduationCap":57475,"Grid":57476,"Hammer":57637,"Hand":57477,"HandHeart":57478,"Haptics":57479,"HealthConnect":57638,"Heart":57639,"Help":57480,"History":57481,"Home":57482,"ID":57483,"Image":57484,"Indent":57485,"Info":57487,"InfoSimple":57486,"Interactive":57488,"Key":57489,"Keyboard":57490,"Laptop":57491,"LaptopFilled":57492,"LaptopSlash":57493,"Library":57494,"Lightbulb":57495,"Lightning":57496,"Link":57497,"LinkSimple":57498,"Linux":57625,"ListAdd":57499,"ListBullet":57500,"ListNumbered":57501,"Location":57502,"LocationQuestionMark":57503,"LocationSlash":57504,"Lock":57505,"LockOpen":57506,"LockShield":57507,"Logout":57508,"Mailbox":57509,"MapPin":57510,"Mcp":57511,"Memory":57512,"MemorySlash":57651,"Mention":57513,"Menu":57514,"Microphone":57515,"MicrophoneFilled":57516,"MicrophoneSlash":57517,"MinimizeBottomLeft":57631,"MinimizeBottomRight":57632,"MinimizeTopLeft":57633,"MinimizeTopRight":57634,"Minus":57518,"MobilePhone":57519,"Moon":57520,"MoonFilled":57521,"MoonStars":57522,"Note":57523,"Notification":57524,"NotificationSlash":57525,"Orbit":57618,"Organization":57526,"Owl":57527,"Palette":57528,"PaletteFilled":57529,"PaperPlane":57530,"Pause":57531,"Phone":57532,"Pin":57533,"PinFilled":57534,"PinSlash":57535,"Placeholder":57536,"Play":57537,"PlayCircle":57538,"PlayCircleFilled":57539,"PlayFilled":57540,"Plugin":57541,"Press":57542,"Pro":57543,"ProgressQuarter":57646,"Prohibit":57544,"Projects":57545,"ProjectsFilled":57546,"ProjectsX":57547,"Prompt":57548,"Quote":57650,"Recording":57549,"Reorder":57551,"Research":57552,"Scale":57640,"Screenshare":57553,"Scroll":57554,"Search":57555,"SearchCircle":57556,"Select":57557,"Settings":57558,"Shapes":57559,"Share":57562,"ShareAndroid":57561,"ShieldSearch":57563,"Shuffle":57564,"Sidebar":57565,"SidebarClose":57566,"SidebarOpen":57567,"SidebarRight":57619,"Signpost":57568,"SlashShortcutCommand":57569,"Slides":57570,"Sort":57571,"Speaker":57572,"Spinner":57573,"Spreadsheet":57574,"Star":57575,"StarFilled":57576,"StarSlash":57577,"Stop":57578,"StopCircle":57579,"StopFilled":57580,"Styles":57581,"Sun":57582,"SunFilled":57583,"SunHorizon":57584,"Tasks":57585,"Team":57586,"Temperature":57587,"TemperatureSimple":57588,"TextAa":57589,"TextBold":57590,"TextItalics":57591,"TextUnderline":57592,"ThumbsDown":57593,"ThumbsDownFilled":57594,"ThumbsUp":57595,"ThumbsUpFilled":57596,"Timer":57597,"Toggles":57598,"Token":57599,"Tool":57600,"Trash":57601,"Trust":57602,"Upload":57603,"UsageGaugeHigh":57647,"UsageGaugeMiddle":57648,"User":57604,"UserCircle":57605,"Users":57606,"Verified":57607,"Voice":57608,"Warning":57609,"WarningCircle":57610,"WarningShield":57611,"Windows":57626,"Workspace":57612,"Wrench":57613,"WrenchFilled":57614,"X":57615,"XCircle":57616};
const CS9 = window.CS9 = { projects: [], home: null, layout: null };

/* ---------------------------------------------------------------- icons */
const SVG2AI = {chat:"Chat",chatb:"ChatSimple",cpu:"Activity",search:"Search",folder:"Folder",code:"Code",term:"CommandLine",file:"File",
  chev:"CaretRight",sun:"Sun",rail:"SidebarRight",send:"ArrowUp",stop:"StopFilled",refresh:"ArrowClockwise",refreshc:"ArrowClockwise",
  play:"PlayFilled",agent:"Agent",plus:"Add",down:"ArrowDown",home:"Home",brain:"Memory",back:"ArrowLeft",brief:"Tool",files:"Files",
  pulse:"Activity",gear:"Settings",plan:"Scroll",lineage:"GitBranch",branch:"GitBranch",panel:"SidebarRight",dots:"DotsVertical",
  expand:"Expand",dl:"Download",doc:"File",auto:"Toggles",left:"CaretLeft",right:"CaretRight",up:"CaretUp",lpanel:"Sidebar",moon:"Moon",
  info:"Info",check:"Check",ban:"Prohibit",bulb:"Lightbulb",copy:"Copy",book:"Book",book2:"Book",clock:"Clock",grid:"Grid",list:"ListBullet",
  user:"User",users:"Users",chevd:"CaretDown",mic:"Microphone",clip:"Attachment",folderplus:"FolderPlus",skill:"Scroll",
  chart:"Activity",bars:"Chart",pin:"Pin",pencil:"Edit",edit:"Edit",archive:"Archive",nbk:"CodeBlock",trash:"Trash",x:"X",plug:"Connectors",
  cloud:"Cloud",bolt:"Lightning",globe:"Globe",key:"Key",lock:"Lock",upload:"Upload",busy:"Spinner"};
const AI_STROKE = {12:.8,14:1,16:1,18:1.2,20:1.2,24:1.4,28:1.6,32:1.8};
function aiWeight(px, stroke){
  const master = px <= 18 ? 16 : 20, r = stroke * master / px;
  const [lo, hi] = master === 16 ? [.8, 1.25] : [1.125, 1.8];
  return Math.round(Math.max(400, Math.min(700, 400 + 300 * (r - lo) / (hi - lo))) * 10) / 10;
}
/* Without Claude Science on this computer its icon font isn't there; then icons are drawn as SVG (the app's own set)
   instead of showing empty boxes. */
CS9.noFont = !(document.fonts && [...document.fonts].some(f => /Anthropicons/.test(f.family)));
const AI_SVG = {
  ArrowCounterClockwise:'<path d="M4 4v5h5"/><path d="M5.5 15a7 7 0 1 0 1.6-7.4L4 9"/>', ArrowRight:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  ArrowSplitRight:'<path d="M4 12h5l4-5h7M9 12l4 5h7M17 4l3 3-3 3M17 14l3 3-3 3"/>', ArrowUpRight:'<path d="M7 17 17 7M8 7h9v9"/>',
  Artifacts:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  ChatAdd:'<path d="M4 5h16v11H9l-5 4z"/><path d="M12 8v5M9.5 10.5h5"/>', ChatSimple:'<path d="M4 5h16v11H9l-5 4z"/>',
  CheckCircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  Checklist:'<path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/>',
  Computer:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  Create:'<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="m15 4 5 5-8 8H7v-5z"/>',
  DNA:'<path d="M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9M9 6.5h6M9 17.5h6"/>',
  Database:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  Disconnect:'<path d="m9 15-2 2a3 3 0 0 1-4-4l2-2M15 9l2-2a3 3 0 0 1 4 4l-2 2M4 4l16 16"/>',
  DotsHorizontal:'<circle cx="6" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18" cy="12" r="1.2" fill="currentColor"/>',
  Eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  EyeSlash:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
  GitDiff:'<circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M6 8v4a4 4 0 0 0 4 4h6M18 16v-4a4 4 0 0 0-4-4H8"/>',
  GitFork:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 12v5"/>',
  Link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  Logout:'<path d="M9 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4M16 16l4-4-4-4M20 12H9"/>',
  Note:'<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8 9h8M8 13h4"/>',
  Notification:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  Orbit:'<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="12" rx="10" ry="4.5"/>',
  Organization:'<rect x="4" y="3" width="10" height="18" rx="1"/><path d="M14 9h5a1 1 0 0 1 1 1v11H4M7.5 7h3M7.5 11h3M7.5 15h3"/>',
  Owl:'<circle cx="9" cy="10" r="2.5"/><circle cx="15" cy="10" r="2.5"/><path d="M5 5l2 2M19 5l-2 2M6 7v7a6 6 0 0 0 12 0V7M11 14l1 1.5 1-1.5"/>',
  PinFilled:'<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z" fill="currentColor"/><path d="M12 14v7"/>',
  PinSlash:'<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7M4 4l16 16"/>',
  Projects:'<path d="M3 9a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M6 4h4l1.5 1.5"/>',
  Research:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3M7.5 15h9"/>',
  Signpost:'<path d="M12 3v18M5 5h11l3 2.5L16 10H5zM19 12H8l-3 2.5L8 17h11z"/>',
  SlashShortcutCommand:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m14 7-4 10"/>',
  Spreadsheet:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  Star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  Stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
  StopCircle:'<circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/>',
  UserCircle:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5a6.5 6.5 0 0 1 11 0"/>',
  Warning:'<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
  Workspace:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 21h8"/>',
  Users:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 6"/>',
  Cloud:'<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>', Lightning:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  Globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  Key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  Lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  Upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', Spinner:'<path d="M12 3a9 9 0 1 0 9 9"/>'};
function aiSvg(name){
  let inner = AI_SVG[name];
  if (!inner){ // the app's sprite icons, under the names Claude Science uses for them
    const ids = Object.keys(SVG2AI).filter(k => SVG2AI[k] === name);
    const id = ids.find(k => document.getElementById("i-" + k));
    inner = id ? `<use href="#i-${id}"/>` : '<circle cx="12" cy="12" r="3"/>';
  }
  return `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}
function aic(name, px = 16, opt = {}){
  const cp = AIC[name]; if (cp == null) return "";
  if (CS9.noFont)
    return `<span class="ai aisvg${opt.cls ? " " + opt.cls : ""}" aria-hidden="true" style="font-size:${px}px${opt.color ? ";color:" + opt.color : ""}">${aiSvg(name)}</span>`;
  const st = opt.stroke ?? AI_STROKE[px] ?? 1;
  return `<span class="ai${opt.cls ? " " + opt.cls : ""}" data-n="${name}" aria-hidden="true" style="font-size:${px}px;font-weight:${aiWeight(px, st)}${opt.color ? ";color:" + opt.color : ""}">${String.fromCodePoint(cp)}</span>`;
}
window.aic = aic;
CS9.fontOK = false;
/* The font is used only if it really draws these icons: another Claude Science version's font may number its icons
   differently, or fail to load, and then every icon would be an empty box. */
function aiGlyphsOK(){
  try {
    const c = document.createElement("canvas").getContext("2d");
    return ["Settings", "Scroll", "Memory", "Lock", "Key", "Search"].filter(n => AIC[n] != null).every(n => {
      // every Anthropicons icon is exactly 1em wide; a missing icon falls back to another font's box or glyph
      const ch = String.fromCodePoint(AIC[n]);
      return ["monospace", "serif"].every(fb => { c.font = `100px "Anthropicons-Variable", ${fb}`; return Math.abs(c.measureText(ch).width - 100) < 0.5; });
    });
  } catch { return false; }
}
function aiToSvg(root){
  (root || document).querySelectorAll("span.ai[data-n]:not(.aisvg)").forEach(sp => {
    sp.classList.add("aisvg"); sp.style.fontWeight = ""; sp.innerHTML = aiSvg(sp.dataset.n); });
}
CS9.aiToSvg = aiToSvg;
if (document.fonts && !CS9.noFont)
  document.fonts.load('16px "Anthropicons-Variable"').then(f => f.length > 0 && aiGlyphsOK(), () => false).then(ok => {
    CS9.fontOK = ok;
    if (ok) convertIcons(document.body); else { CS9.noFont = true; aiToSvg(document); }
  });
function convertOne(svg){
  if (!CS9.fontOK) return;
  const use = svg.querySelector("use"); if (!use) return;
  const id = (use.getAttribute("href") || "").replace("#i-", ""); const name = SVG2AI[id];
  if (!name || AIC[name] == null) return;
  let px = parseFloat(svg.style.width) || parseFloat(getComputedStyle(svg).width) || 16;
  px = Math.max(10, Math.min(32, Math.round(px)));
  const sp = document.createElement("span");
  const cls = [...svg.classList].filter(c => c !== "icon");
  sp.className = "ai" + (cls.length ? " " + cls.join(" ") : "");
  const st = svg.getAttribute("style"); if (st) sp.style.cssText = st;
  sp.style.width = ""; sp.style.height = "";
  const strong = id === "check" && svg.closest(".chk,.cs9-chk");
  sp.style.fontSize = px + "px"; sp.style.fontWeight = aiWeight(px, strong ? 1.5 : (AI_STROKE[px] ?? 1));
  sp.setAttribute("aria-hidden", "true"); sp.dataset.i = id;
  sp.textContent = String.fromCodePoint(AIC[name]);
  svg.replaceWith(sp);
}
function convertIcons(root){
  if (!root || !CS9.fontOK) return;
  if (root.nodeType !== 1) return;
  if (root.matches && root.matches("svg.icon")) return convertOne(root);
  root.querySelectorAll && root.querySelectorAll("svg.icon").forEach(convertOne);
}
new MutationObserver(ms => {
  if (CS9.noFont){ for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) (n.matches("span.ai[data-n]") ? aiToSvg(n.parentNode) : aiToSvg(n)); return; }
  if (!CS9.fontOK) return; for (const m of ms) for (const n of m.addedNodes) convertIcons(n); })
  .observe(document.documentElement, {childList: true, subtree: true});

/* ---------------------------------------------------------------- time formats (Claude Science style) */
function csAge(ms){
  ms = csTime(ms); if (!ms || !Number.isFinite(ms)) return "";
  const d = Math.max(0, (Date.now() - ms) / 1000);
  if (d < 60) return "now";
  if (d < 3600) return Math.floor(d / 60) + "m";
  if (d < 86400) return Math.floor(d / 3600) + "h";
  if (d < 86400 * 30) return Math.floor(d / 86400) + "d";
  if (d < 86400 * 365) return Math.floor(d / 86400 / 30) + "mo";
  return Math.floor(d / 86400 / 365) + "y";
}
function csAgoLong(ms){
  ms = csTime(ms); if (!ms || !Number.isFinite(ms)) return "";
  const d = Math.max(0, (Date.now() - ms) / 1000);
  const f = (n, u) => `${n} ${u}${n === 1 ? "" : "s"} ago`;
  if (d < 60) return "just now";
  if (d < 3600) return f(Math.floor(d / 60), "minute");
  if (d < 86400) return f(Math.floor(d / 3600), "hour");
  if (d < 86400 * 30) return f(Math.floor(d / 86400), "day");
  if (d < 86400 * 365) return f(Math.floor(d / 86400 / 30), "month");
  return f(Math.floor(d / 86400 / 365), "year");
}
const REL_UNITS = [["year", 31536e3], ["month", 2592e3], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
function csRel(ms){
  // times arrive as epoch ms, epoch seconds or ISO strings (Claude Code's transcripts); anything else shows "—"
  if (typeof ms === "string") ms = /^\d+(\.\d+)?$/.test(ms) ? Number(ms) : Date.parse(ms);
  if (typeof ms === "number" && ms > 0 && ms < 1e12) ms *= 1000;
  const now = Date.now(), d = new Date(ms); if (!ms || !Number.isFinite(ms) || isNaN(d)) return "—";
  if (Math.abs(now - ms) / 36e5 >= 168){
    const same = d.getFullYear() === new Date(now).getFullYear();
    return d.toLocaleString("en-US", {month: "short", day: "numeric", year: same ? undefined : "numeric", hour: "numeric", minute: "2-digit"});
  }
  const o = Math.round((ms - now) / 1000), i = Math.abs(o); if (i < 60) return "just now";
  let c = "minute", u = 60; for (const [n, v] of REL_UNITS) if (i >= v){ c = n; u = v; break; }
  return new Intl.RelativeTimeFormat("en", {numeric: "auto", style: "long"}).format(Math.round(o / u), c);
}
const csTime = ms => { if (typeof ms === "string") ms = /^\d+(\.\d+)?$/.test(ms) ? Number(ms) : Date.parse(ms); if (typeof ms === "number" && ms > 0 && ms < 1e12) ms *= 1000; return Number.isFinite(ms) ? ms : NaN; };
const csTip = ms => { const t = csTime(ms); return Number.isFinite(t) ? new Date(t).toLocaleString("en-US", {year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short"}) : ""; };
CS9.time = csTime;
CS9.age = csAge; CS9.agoLong = csAgoLong; CS9.rel = csRel; CS9.tip = csTip;
const projName = p => (p && p.name) || "Untitled project";

/* ---------------------------------------------------------------- layout: Claude Science panel sizes */
CS9.layout = Object.assign({side: 20, right: 30}, JSON.parse(localStorage.getItem("csv.layout9") || "{}"));
function applyLayout(){
  const sh = $("#shell"); if (!sh) return;
  const W = window.innerWidth, L = CS9.layout;
  // react-resizable-panels: the 1px handles come off first, then the percentages split what is left
  // (workspace: sidebar | 1px | middle; middle p-2 on the right: session | 1px | right pane)
  const sw = sh.classList.contains("noside") ? 0 : (W - 1) * L.side / 100 + 1;
  const inner = (sh.classList.contains("noside") ? W : (W - 1) * (100 - L.side) / 100) - 8;
  const rw = sh.classList.contains("norail") ? 0 : (inner - 1) * L.right / 100 + 1 + 8;
  sh.style.setProperty("--sw", sw + "px"); sh.style.setProperty("--rw", rw + "px");
  CS9.placeGrips && requestAnimationFrame(CS9.placeGrips);
}
window.addEventListener("resize", applyLayout);
new MutationObserver(applyLayout).observe($("#shell"), {attributes: true, attributeFilter: ["class"]});
function saveLayout(){ localStorage.setItem("csv.layout9", JSON.stringify(CS9.layout)); }
/* drag handles: thin overlays sitting exactly on the gap at each panel's visible edge (outside the panels, so
   nothing clips them); hover shows a line, drag resizes, double-click goes back to the default width */
(function bindResizers(){
  const old = $("#railresize"); if (old) old.remove();
  const mk = cls => { const h = document.createElement("div"); h.className = "cs9-grip " + cls; document.body.appendChild(h); return h; };
  const gs = mk("side"), gr = mk("rail");
  const place = () => {
    const sh = $("#shell"), side = $(".sidebar"), card = $("#railinfo");
    const home = !sh || sh.classList.contains("home");
    const sr = side && !home && !sh.classList.contains("noside") ? side.getBoundingClientRect() : null;
    const rr = card && !home && !sh.classList.contains("norail") ? card.getBoundingClientRect() : null;
    if (sr && sr.width > 20){ Object.assign(gs.style, {display: "block", left: (sr.right - 4) + "px", top: sr.top + "px", height: sr.height + "px"}); } else gs.style.display = "none";
    const tr = $("#rail") && $("#rail").getBoundingClientRect();
    if (rr && rr.width > 20){ Object.assign(gr.style, {display: "block", left: (rr.left - 6) + "px", top: (tr ? tr.top : rr.top) + "px", height: ((tr ? tr.bottom : rr.bottom) - (tr ? tr.top : rr.top)) + "px"}); } else gr.style.display = "none";
  };
  CS9.placeGrips = place;
  const drag = (h, move) => h.addEventListener("mousedown", e => {
    e.preventDefault(); h.classList.add("on");
    const mv = ev => { move(ev); applyLayout(); place(); };
    const up = () => { document.removeEventListener("mousemove", mv); document.removeEventListener("mouseup", up); document.body.style.cursor = ""; document.body.style.userSelect = ""; h.classList.remove("on"); saveLayout(); };
    document.body.style.cursor = "col-resize"; document.body.style.userSelect = "none"; document.addEventListener("mousemove", mv); document.addEventListener("mouseup", up);
  });
  drag(gs, ev => { const W = window.innerWidth; CS9.layout.side = Math.max(12, Math.min(40, ev.clientX / W * 100)); });
  drag(gr, ev => { const sh = $("#shell"), W = window.innerWidth; const sw = parseFloat(sh.style.getPropertyValue("--sw")) || 0; const inner = W - sw - 8 - 1;
    const rw = Math.max(inner * .2, Math.min(inner * .75, W - 8 - ev.clientX)); CS9.layout.right = rw / inner * 100; });
  gs.addEventListener("dblclick", () => { CS9.layout.side = 20; applyLayout(); place(); saveLayout(); });
  gr.addEventListener("dblclick", () => { CS9.layout.right = 30; applyLayout(); place(); saveLayout(); });
  window.addEventListener("resize", place);
  const ro = new ResizeObserver(place); ["#shell", ".sidebar", "#rail", "#railinfo"].forEach(q => { const el = $(q); if (el) ro.observe(el); });
  new MutationObserver(place).observe($("#shell"), {attributes: true, attributeFilter: ["class"]});
  setInterval(place, 1000);
})();
applyLayout();

/* ---------------------------------------------------------------- generic menu (Claude Science popover) */
document.addEventListener("keydown", e => {
  const m = CS9.menuEl; if (!m || !m.isConnected || m.contains(document.activeElement)) return;
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const t = document.activeElement; if (t && (t.matches("input, textarea, select") || t.isContentEditable)) return;
  const items = [...m.querySelectorAll("[data-k]:not(.dis)")]; if (!items.length) return;
  e.preventDefault(); (e.key === "ArrowDown" ? items[0] : items[items.length - 1]).focus();
});
function csMenuOpen(anchor, html, {align = "left", place = "down", width, onClick, cls = ""} = {}){
  csMenuClose();
  const m = document.createElement("div"); m.className = "cs9-menu " + cls; m.innerHTML = html;
  // menu semantics and arrow keys, as Claude Science's menus have
  m.setAttribute("role", "menu"); m.tabIndex = -1;
  m.querySelectorAll("[data-k]").forEach(it => { if (!it.getAttribute("role")) it.setAttribute("role", "menuitem"); it.tabIndex = -1; if (it.classList.contains("dis")) it.setAttribute("aria-disabled", "true"); });
  m.querySelectorAll(".sep").forEach(x => x.setAttribute("role", "separator"));
  m.addEventListener("keydown", e => {
    const items = [...m.querySelectorAll("[data-k]:not(.dis)")]; const i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); const n = items.length; if (n) items[e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n].focus(); }
    else if ((e.key === "Enter" || e.key === " ") && i >= 0){ e.preventDefault(); items[i].click(); }
  });
  if (width) m.style.width = width + "px";
  m.style.position = "fixed"; m.style.visibility = "hidden"; document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(), mr = m.getBoundingClientRect();
  let x = align === "right" ? r.right - mr.width : r.left;
  let y = place === "up" ? r.top - mr.height - 4 : r.bottom + 4;
  if (place === "right"){ x = r.right + 4; y = r.top; }
  x = Math.max(8, Math.min(x, innerWidth - mr.width - 8)); if (y + mr.height > innerHeight - 8) y = Math.max(8, r.top - mr.height - 4); if (y < 8) y = 8;
  m.style.left = x + "px"; m.style.top = y + "px"; m.style.visibility = "";
  anchor.setAttribute("aria-expanded", "true"); CS9.menuAnchor = anchor; CS9.menuEl = m;
  m.addEventListener("click", e => { const it = e.target.closest("[data-k]"); if (!it || it.classList.contains("dis")) return; e.stopPropagation(); const k = it.dataset.k; csMenuClose(); onClick && onClick(k, it); });
  setTimeout(() => document.addEventListener("mousedown", csMenuOutside, true), 0);
  return m;
}
function csMenuOutside(e){ if (CS9.menuEl && !CS9.menuEl.contains(e.target) && !(CS9.menuAnchor && CS9.menuAnchor.contains(e.target))) csMenuClose(); }
function csMenuClose(){
  document.removeEventListener("mousedown", csMenuOutside, true);
  CS9.menuEl && CS9.menuEl.remove(); CS9.menuEl = null;
  CS9.menuAnchor && CS9.menuAnchor.setAttribute("aria-expanded", "false"); CS9.menuAnchor = null;
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && CS9.menuEl) csMenuClose(); });
const mi = (k, label, ico, extra = "") => `<div class="mi${extra.includes("danger") ? " danger" : ""}${extra.includes("dis") ? " dis" : ""}" data-k="${esc(k)}"${extra.includes("dis") ? ' style="opacity:.45;cursor:default"' : ""}>${ico ? aic(ico, 20) : ""}<span>${label}</span></div>`;
CS9.menuOpen = csMenuOpen; CS9.menuClose = csMenuClose; CS9.mi = mi;

/* ---------------------------------------------------------------- data */
function hiddenOn9(){ const h = document.getElementById("hidden"); return !!(h && h.checked); }
async function loadProjects9(){
  try { CS9.home = await api("/api/home", {org: S.org, hidden: hiddenOn9() ? 1 : 0}); CS9.projects = CS9.home.projects; } catch (e) { CS9.home = null; CS9.projects = []; }
  return CS9.projects;
}
CS9.loadProjects = loadProjects9;
CS9.defaultProject = () => (CS9.projects.find(p => !p.name) || CS9.projects[0] || {}).id || "";

/* ---------------------------------------------------------------- sidebar */
(function buildSideHeader(){
  const h = $(".side-h"); if (!h) return;
  const b = document.createElement("button"); b.className = "cs9-projbtn"; b.id = "projbtn";
  b.innerHTML = `<span class="nm">Project</span>${aic("CaretDown", 12)}`;
  h.insertBefore(b, $("#sidecollapse"));
  b.onclick = () => openProjectMenu(b);
  const back = h.querySelector("a.ibtn"); if (back){ back.title = ""; back.setAttribute("aria-label", "Back to dashboard"); }
  $("#sidecollapse").title = ""; $("#sidecollapse").setAttribute("aria-label", "Collapse sidebar");
  // nav rows: New / Search / Customize keep their places; Files + Compute move into the scroll area
  $$(".nav a").forEach(a => a.removeAttribute("title"));
})();
function setProjButton(){
  if (S.project) try { localStorage.setItem("csv.project." + S.org, S.project); } catch (x) {}
  const p = CS9.projects.find(x => x.id === S.project);
  const b = $("#projbtn"); if (b) b.querySelector(".nm").textContent = S.project ? (p && p.name ? projName(p) : "Project") : "All projects";
}
// the Example project's line in Claude Science's project menu
const EXAMPLE_SUB = "New to Dou Hua? These analyses show what Claude can do across the sciences. Open one to see how it works, then try your own.";
function openProjectMenu(btn){
  const others = CS9.projects.filter(p => p.id !== S.project && !p.archived_at && !p.deleted_at);
  let h = mi("settings", "Project settings", "Settings") + mi("zip", "Download artifacts…", "Archive") + '<div class="sep"></div>';
  h += others.map(p => `<div class="mi pmi12" data-k="p:${esc(p.id)}"><span class="pt"><span class="nm">${esc(p.name || "Untitled")}${p.waiting ? `<span class="sr-only"> — ${p.waiting} waiting on you</span>` : ""}</span>` +
      `${p.example ? `<span class="sub">${esc(EXAMPLE_SUB)}</span>` : ""}</span>${p.waiting ? `<span class="dot12" aria-hidden="true"></span>` : ""}</div>`).join("");
  h += '<div class="sep"></div>' + mi("new", "New project", "Add");
  csMenuOpen(btn, h, {width: 260, onClick: k => {
    if (k === "settings") return projectSettings(S.project);
    if (k === "zip") return downloadProject(S.project);
    if (k === "new") return newProjectDialog();
    if (k.startsWith("p:")) return openProject(k.slice(2));
  }});
}
async function openProject(pid){
  S.project = pid; setProjButton();
  const ss = await api("/api/sessions", {org: S.org, project: pid, limit: 1}).catch(() => []);
  const ls = (await api("/api/local_sessions").catch(() => [])).filter(l => (l.project_id || CS9.defaultProject()) === pid);
  const best = [...ss, ...ls].sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0))[0];
  if (best) go(`#/s/${best.id}`); else { go("#/new"); }
  loadSessions(true);
}
CS9.openProject = openProject;
const PROJ_INSTR_PH = "“This project compares new measurements with published results. Use SI units, cite a source for every claim, and tell me when the evidence is weak.”";
function formDialog(title, body, foot, {width = 576} = {}){
  const s = document.createElement("div"); s.className = "cs9-scrim md12s";
  s.innerHTML = `<div class="md12" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="width:min(${width}px, calc(100vw - 32px))">
    <div class="hd"><h2>${esc(title)}</h2><button type="button" class="x" data-x aria-label="Close">${aic("X", 20)}</button></div>
    <div class="bd">${body}</div>${foot ? `<div class="ft">${foot}</div>` : ""}</div>`;
  document.body.appendChild(s);
  const close = () => { s.remove(); document.removeEventListener("keydown", kd, true); };
  const kd = e => { if (e.key === "Escape"){ e.stopPropagation(); close(); } };
  s.addEventListener("mousedown", e => { if (e.target === s) close(); });
  s.querySelector("[data-x]").onclick = close; document.addEventListener("keydown", kd, true);
  s.close = close;
  return s;
}
CS9.formDialog = formDialog;
function projectDialog9({title, ok, p = {}, onSave}){
  const isNew = ok === "Create";
  const d = formDialog(title, `<div class="pd12">
      <div class="f"><label class="lab" for="pd12n">Name</label><input id="pd12n" class="inp" placeholder="Project name" value="${esc(p.name || "")}" maxlength="255"></div>
      <div class="f"><label class="lab" for="pd12d">Description</label><textarea id="pd12d" class="inp" rows="3" placeholder="Describe what this project is about">${esc(p.description || "")}</textarea>
        <p class="hint">This helps you tell your projects apart. It isn’t part of the instructions to Claude.</p></div>
      <div class="f"><label class="lab" for="pd12i">Instructions for Claude</label><textarea id="pd12i" class="inp" rows="6" placeholder="${esc(PROJ_INSTR_PH)}">${esc(p.instructions || "")}</textarea>
        <p class="hint">Claude reads these in every session in this project. Use them for background, conventions, and rules.${isNew ? " You can edit them later." : ""}</p></div>
      <p class="pd12-err" role="status" hidden></p>
    </div>`, `<button type="button" class="md12-cancel" data-no>Cancel</button><button type="button" class="md12-pri" data-yes>${ok}</button>`);
  const n = d.querySelector("#pd12n"), yes = d.querySelector("[data-yes]");
  const upd = () => { yes.disabled = !n.value.trim(); }; n.addEventListener("input", upd); upd(); setTimeout(() => n.focus(), 30);
  d.querySelector("[data-no]").onclick = () => d.close();
  yes.onclick = async () => {
    yes.disabled = true; yes.textContent = isNew ? "Creating..." : "Saving...";
    const r = await onSave({name: n.value.trim(), description: d.querySelector("#pd12d").value, instructions: d.querySelector("#pd12i").value}).catch(e => ({error: String(e.message || e)}));
    if (r && r.error){ const er = d.querySelector(".pd12-err"); er.hidden = false; er.textContent = r.error; yes.textContent = ok; upd(); return; }
    d.close();
  };
  return d;
}
async function projectSettings(pid){
  const p = await api("/api/project_info", {org: S.org, id: pid}).catch(() => ({}));
  projectDialog9({title: "Project settings", ok: "Save", p, onSave: async v => {
    const r = await apost("/api/project_save", Object.assign({id: pid, org: S.org}, v)); if (r.error) return r;
    await loadProjects9(); setProjButton(); if (location.hash === "#/" || location.hash === "") route(); return r;
  }});
}
function newProjectDialog(){
  projectDialog9({title: "New project", ok: "Create", onSave: async v => {
    const r = await apost("/api/project_save", Object.assign({org: S.org}, v)); if (r.error) return r;
    await loadProjects9(); S.project = r.id; setProjButton(); go("#/new"); loadSessions(true); return r;
  }});
}
function downloadProject(pid){ location.href = `/api/projzip?org=${encodeURIComponent(S.org)}&project=${encodeURIComponent(pid)}`; }
function dialog(title, body, {width} = {}){
  const s = document.createElement("div"); s.className = "cs9-scrim";
  s.innerHTML = `<div class="cs9-dialog" role="dialog"${width ? ` style="width:${width}px"` : ""}><div class="dh"><b>${esc(title)}</b><button class="cs9-ib" data-x aria-label="Close">${aic("X", 20)}</button></div><div class="db">${body}</div></div>`;
  document.body.appendChild(s);
  const close = () => { s.remove(); document.removeEventListener("keydown", kd); };
  const kd = e => { if (e.key === "Escape") close(); };
  s.addEventListener("mousedown", e => { if (e.target === s) close(); });
  s.querySelector("[data-x]").onclick = close; document.addEventListener("keydown", kd);
  return s;
}
CS9.dialog = dialog;

// account menu (sidebar gear and the home page's organization button), as Claude Science lays it out:
// the signed-in email, the account's organizations (team first, "Personal", "<plan> plan", a check on the
// current one), Settings, Documentation ↗, Sign out. Here the account is Claude Code's own sign-in.
// the user guide ships inside the app (static/help.md), so it works offline and doesn't depend on any website
async function helpDialog(){
  const t = await fetch("/static/help.md", {cache: "no-store"}).then(r => r.ok ? r.text() : "").catch(() => "");
  const html = t && window.marked ? (window.DOMPurify ? DOMPurify.sanitize(marked.parse(t, {gfm: true})) : esc(t)) : `<pre style="white-space:pre-wrap">${esc(t || "The user guide isn't in this copy of the app.")}</pre>`;
  dialog("Dou Hua guide", `<div class="k12md" style="max-height:min(70vh,640px);overflow:auto">${html}</div>`, {width: 640});
}
CS9.help = helpDialog;
async function accountInfo(force){
  if (!force && CS9.acct && Date.now() - CS9.acctT < 60e3) return CS9.acct;
  CS9.acct = await api("/api/account").catch(() => ({})); CS9.acctT = Date.now();
  return CS9.acct;
}
CS9.accountInfo = accountInfo;
const docsItem = () => `<div class="mi" data-k="docs">${aic("Book", 20)}<span style="flex:1">Documentation</span><span class="ext12">${aic("ArrowUpRight", 16)}</span></div>`;
function orgRow9(o, email){
  const lead = o.team ? `<span class="av12 sq">${aic("Organization", 20)}</span>` : `<span class="av12 rd">${esc(((email || "?")[0] || "?").toUpperCase())}</span>`;
  // the current organization stays put when clicked (no data-k), as Claude Science keeps its menu open
  return `<div class="mi acct12${o.current ? " cur" : ""}" ${o.current ? "" : `data-k="org:${esc(o.uuid)}"`} role="menuitemradio" aria-checked="${!!o.current}">${lead}` +
    `<span class="tx"><span class="t">${esc(o.label)}</span>${o.plan ? `<span class="s">${esc(o.plan)} plan</span>` : ""}</span>` +
    `${o.current ? `<span class="chk">${aic("Check", 20)}</span>` : ""}</div>`;
}
async function openAccountMenu(btn, {align = "left", place = "up"} = {}){
  const a = await accountInfo(true);
  let h;
  if (!a.loggedIn) h = mi("signin", "Sign in with Claude", "UserCircle") + mi("settings", "Settings", "Settings") + docsItem();
  else {
    h = `<div class="who12" title="${esc(a.email || "")}">${esc(a.email || "Signed in")}</div>`;
    if ((a.orgs || []).length) h += `<div role="group">${a.orgs.map(o => orgRow9(o, a.email)).join("")}</div><div class="sep"></div>`;
    h += mi("settings", "Settings", "Settings") + docsItem() + '<div class="sep"></div>' + mi("signout", "Sign out", "Logout");
  }
  csMenuOpen(btn, h, {align, place, cls: "acct12m", onClick: async k => {
    if (k === "settings") return openCustomize("general");
    if (k === "docs") return helpDialog();
    if (k === "signin") return signIn9();
    if (k === "signout") return signOut9();
    if (k.startsWith("org:")){ const o = (a.orgs || []).find(x => x.uuid === k.slice(4)); if (o && !o.current) return switchOrg9(o); }
  }});
}
function confirm9(title, html, ok, {danger = false, cancel = "Cancel"} = {}){
  return new Promise(res => {
    const d = dialog(title, `<div class="cs9-fval" style="color:var(--cs-t2)">${html}</div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px"><button class="cs9-btn" data-no>${esc(cancel)}</button><button class="cs9-btn ${danger ? "danger" : "primary"}" data-yes>${esc(ok)}</button></div>`, {width: 420});
    const done = v => { d.remove(); res(v); };
    d.querySelector("[data-no]").onclick = () => done(false);
    d.querySelector("[data-yes]").onclick = () => done(true);
    d.querySelector("[data-x]").addEventListener("click", () => res(false));
  });
}
CS9.confirm = confirm9;
async function signOut9(){
  if (!await confirm9("Sign out?", "Any running sessions will stop. Claude Code on this Mac signs out too, including in Terminal; your records stay where they are.", "Sign out", {danger: true})) return;
  const r = await apost("/api/auth_logout", {}).catch(e => ({error: String(e)}));
  CS9.acct = null;
  if (r && r.error) return toast9("Couldn't sign out: " + r.error);
  toast9("Signed out of Claude Code"); refreshAccountUI();
}
async function signIn9(){
  await apost("/api/auth_login", {}).catch(() => {});
  toast9("Finish signing in in the Terminal window"); waitForSignIn9(null);
}
async function switchOrg9(o){
  if (!await confirm9(`Switch to ${esc(o.label)}?`, `Claude Code signs in again in a Terminal window: choose <b>${esc(o.label)}</b> on the page that opens in your browser. Any running sessions will stop.`, "Continue")) return;
  await apost("/api/auth_login", {}).catch(() => {});
  toast9("Finish signing in in the Terminal window"); waitForSignIn9(CS9.acct && CS9.acct.orgId);
}
function waitForSignIn9(fromOrg){
  clearInterval(CS9.signT); let n = 0;
  CS9.signT = setInterval(async () => {
    const a = await accountInfo(true);
    if ((a.loggedIn && a.orgId !== fromOrg) || ++n > 60){ clearInterval(CS9.signT); refreshAccountUI(); if (a.loggedIn && a.orgId !== fromOrg) toast9(`Signed in${a.orgName ? " to " + a.orgName : ""}`); }
  }, 4000);
}
function refreshAccountUI(){
  accountInfo(true).then(a => {
    const b = $("#home-acct"); if (b) homeAcctButton(b, a);
    if (typeof syncComposer === "function") syncComposer();
    const cz = document.querySelector(".czbox"); if (cz && typeof CZ_RENDER === "object" && cz.dataset.sec === "general"){ const body = cz.querySelector(".czbody"); body && CZ_RENDER.general(body); }
  });
}
CS9.refreshAccountUI = refreshAccountUI;
CS9.signOut = signOut9; CS9.signIn = signIn9;
function homeAcctButton(b, a){
  const org = a && a.loggedIn ? a.orgName : null;
  b.innerHTML = aic(org ? "Organization" : "UserCircle", 20);
  b.setAttribute("aria-label", `Account menu — ${org || (a && a.email) || "signed out"}`); b.dataset.tip = org || (a && a.email) || "Account";
}
function toast9(t){ if (typeof toast === "function") return toast(t); const d = document.createElement("div"); d.className = "toast12"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3500); }
CS9.accountMenu = openAccountMenu;
(function(){ const g = $("#settings"); const ng = g.cloneNode(true); g.replaceWith(ng); ng.title = ""; ng.setAttribute("aria-label", "Account menu"); ng.onclick = () => openAccountMenu(ng); })();

// Claude Science sidebar groups: Pinned, Active, Today, Yesterday, This week, Older
function sideGroups(list){
  const now = Date.now(), pinned = [], active = [], g = {today: [], yesterday: [], week: [], older: []};
  for (const s of list){
    if (s.starred_at){ pinned.push(s); continue; }
    const upd = s.updated_at || s.created_at || 0;
    if (s.status === "processing" || s.status === "awaiting_user_response" || s.status === "awaiting_plan_approval" || s.ccrun || now - upd < 1800e3){ active.push(s); continue; }
    const days = (now - upd) / 864e5;
    g[days < 1 ? "today" : days < 2 ? "yesterday" : days < 7 ? "week" : "older"].push(s);
  }
  pinned.sort((a, b) => (a.starred_at || 0) - (b.starred_at || 0));
  active.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
  for (const k in g) g[k].sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
  const out = [];
  if (pinned.length) out.push(["Pinned", pinned]);
  if (active.length) out.push(["Active", active]);
  for (const [k, l] of [["today", "Today"], ["yesterday", "Yesterday"], ["week", "This week"], ["older", "Older"]]) if (g[k].length) out.push([l, g[k]]);
  return out;
}
function sideRow(s){
  const need = s.status === "awaiting_user_response" || s.status === "awaiting_plan_approval";
  const run = s.status === "processing" || s.ccrun;
  // status mark: spinning while Claude works; a solid dot once it stopped (blue = finished since you last looked)
  const fresh = !run && !need && CS9.unread.has(s.id) && s.id !== S.root;
  const tip = run ? "Running" : need ? "Needs you" : s.status === "failed" ? "Stopped with an error" : fresh ? "Finished — not opened yet" : "Stopped";
  const ind = run ? `<span class="st run" title="${tip}"><span class="spin9"></span></span>` : `<span class="st dot ${need ? "need" : s.status === "failed" ? "fail" : fresh ? "new" : ""}" title="${tip}"></span>`;
  return `<a class="sitem ${s.id === S.root ? "on" : ""} ${s.is_hidden ? "hid" : ""} ${s.local ? "loc" : ""}" data-id="${esc(s.id)}">${ind}<span class="nm${need ? " need" : ""}">${esc(s.name || (s.task_summary || "").slice(0, 50) || "Untitled")}</span>${need ? `<span class="sr-only">— needs your input</span>` : run ? `<span class="sr-only">— working</span>` : ""}` +
    `<button class="cs9-rowmenu" data-rowmenu="${esc(s.id)}" aria-label="Session actions">${aic("DotsVertical", 16)}</button></a>`;
}
loadSessions = async function(reset){
  if (!CS9.projects.length) await loadProjects9();
  if (!S.project){   // after a reload, stay in the project you were in (Claude Science keeps it in the address)
    const k = localStorage.getItem("csv.project." + S.org);
    S.project = k && CS9.projects.some(p => p.id === k) ? k : CS9.defaultProject();
  }
  setProjButton();
  const [ss, ls, running] = await Promise.all([
    S.noData ? [] : api("/api/sessions", {org: S.org, project: S.project, q: S.q, limit: 1000, hidden: $("#hidden").checked ? 1 : ""}).catch(() => []),
    api("/api/local_sessions").catch(() => []),
    api("/api/running").catch(() => [])]);
  const runKeys = new Set(running.map(r => r.key));
  const loc = ls.filter(l => (l.project_id || CS9.defaultProject()) === S.project)
    .map(l => ({id: l.id, name: l.name || "New session", updated_at: l.updated_at, created_at: l.created_at, local: true}));
  const all = ss.concat(loc).map(s => Object.assign(s, {ccrun: runKeys.has(s.id)}));
  if ((typeof UISET === "object" ? UISET.pinned_across : true) !== false && !S.q){
    const have = new Set(all.map(x => x.id));
    const xs = await api("/api/sessions", {org: S.org, limit: 1000, pinned: 1}).catch(() => []);
    xs.filter(x => x.starred_at && !have.has(x.id)).forEach(x => all.push(Object.assign(x, {xproj: true, ccrun: runKeys.has(x.id)})));
    ls.filter(l => l.starred_at && !have.has(l.id) && (l.project_id || CS9.defaultProject()) !== S.project)
      .forEach(l => all.push({id: l.id, name: l.name || "New session", updated_at: l.updated_at, created_at: l.created_at, starred_at: l.starred_at, local: true, xproj: true}));
  }
  CS9.sideRows = all;
  const comp = CS9.computeMeta || "";
  let h = `<div class="cs9-files"><a class="cs9-navrow" data-nav9="files">${aic("Files", 16)}<span>Files</span></a>` +
    `<a class="cs9-navrow" data-nav9="compute">${aic("Activity", 16)}<span>Compute</span><span class="meta" id="cs9cmeta">${esc(comp)}</span></a></div>`;
  for (const [label, l] of sideGroups(all)) h += `<div class="sgroup">${label}</div>` + l.map(sideRow).join("");
  if (!all.length) h += `<div class="sgroup">No sessions yet</div>`;
  $("#slist").innerHTML = h;
  CS9.runKeys = runKeys;
};
// keep the marks live: every 3 s ask which conversations are running; redraw the list when that changes,
// and remember the ones that finished while you were elsewhere (blue dot until you open them)
CS9.unread = new Set(JSON.parse(localStorage.getItem("csv.unread") || "[]"));
CS9.saveUnread = () => localStorage.setItem("csv.unread", JSON.stringify([...CS9.unread].slice(-200)));
CS9.runWatch = setInterval(async () => {
  if (document.hidden && !CS9.runKeys?.size) return;
  const r = await api("/api/running").catch(() => null); if (!r) return;
  const now = new Set(r.map(x => x.key)), before = CS9.runKeys || new Set();
  let changed = now.size !== before.size || [...now].some(k => !before.has(k));
  for (const k of before) if (!now.has(k) && k !== S.root){ CS9.unread.add(k); changed = true; }
  if (changed){ CS9.saveUnread(); CS9.runKeys = now; loadSessions(false); }
}, 3000);
window.addEventListener("hashchange", () => {
  const m = location.hash.match(/^#\/s\/([^/?]+)/);
  if (m && CS9.unread.delete(decodeURIComponent(m[1]))){ CS9.saveUnread();
    document.querySelectorAll(`#slist .sitem[data-id="${CSS.escape(decodeURIComponent(m[1]))}"] .st.new`).forEach(e => e.classList.remove("new")); }
});
$("#slist").onclick = e => {
  const rm = e.target.closest("[data-rowmenu]"); if (rm){ e.preventDefault(); e.stopPropagation(); return rowMenu(rm, rm.dataset.rowmenu); }
  const nv = e.target.closest("[data-nav9]");
  if (nv){ const n = nv.dataset.nav9; if (S.root){ setRail(true); return railTab(n); } return go(`#/${n}`); }
  const it = e.target.closest(".sitem"); if (it) go(`#/s/${it.dataset.id}`);
};
function rowMenu(btn, id){
  const r = btn.getBoundingClientRect();
  return CS9.sessionMenu(r.left, r.bottom + 4, id, btn);
}
function confirmDelete9(id){
  const d = dialog("Delete session?", `<div class="cs9-fval" style="color:var(--cs-t2)">This deletes the session and its Claude Code thread from this app. Files it saved in outputs stay on disk.</div>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px"><button class="cs9-btn" data-no>Cancel</button><button class="cs9-btn danger" data-yes>Delete</button></div>`, {width: 420});
  d.querySelector("[data-no]").onclick = () => d.remove();
  d.querySelector("[data-yes]").onclick = async () => { d.remove(); await apost("/api/local_delete", {id}); if (S.root === id) go("#/"); loadSessions(true); };
}
CS9.confirmDelete = confirmDelete9;
// project of the open session drives the sidebar, as in Claude Science
const _openSession9 = openSession;
openSession = async function(id, ...rest){
  let r;
  try { r = await _openSession9(id, ...rest); }
  catch (e){ console.error("openSession", e); }      // one bad message must not leave the sidebar on another project
  const pid = String(id).startsWith("L-") ? null : S.meta?.project_id;
  let want = pid;
  if (String(id).startsWith("L-")){ const ls = await api("/api/local_sessions").catch(() => []); const l = ls.find(x => x.id === id); want = (l && l.project_id) || CS9.defaultProject(); }
  if (want && want !== S.project){ S.project = want; loadSessions(true); } else { $$("#slist .sitem").forEach(x => x.classList.toggle("on", x.dataset.id === id)); setProjButton(); }
  sessionHeader9();
  return r;
};
// header chips exactly as Claude Science: plan · subagents · notebook · session menu
async function sessionHeader9(){
  const m = S.meta || {};
  const plan = $("#tplan"), sub = $("#tsub"), nb = $("#tnb"), menu = $("#tmenu");
  if (plan){ plan.innerHTML = aic("Checklist", 16); plan.title = ""; plan.setAttribute("aria-label", "Plan"); }
  if (sub){ sub.innerHTML = aic("Agent", 16); sub.title = ""; const n = (m.children || []).length, done = (m.children || []).filter(c => c.status === "completed").length;
    sub.setAttribute("aria-label", done === n ? `${n} subagents done` : `${done} of ${n} subagents done`); }
  if (nb){ nb.innerHTML = aic("CodeBlock", 16); nb.title = ""; nb.setAttribute("aria-label", "Open the live kernel notebook — watch cells stream and run code in the agent's kernels"); }
  if (menu){ menu.innerHTML = aic("DotsVertical", 16); menu.title = ""; menu.setAttribute("aria-label", "Session menu"); }
  if (plan && S.root && !String(S.root).startsWith("L-")){
    const key = S.root; const p = await api("/api/plan", {org: S.org, id: S.root}).catch(() => undefined);
    if (S.root !== key || p === undefined) return;
    if (!p){ plan.remove(); return; }
    const {steps, done} = planCount9(p);
    if (steps.length) plan.setAttribute("aria-label", `Plan — ${done} of ${steps.length} steps done`); else plan.remove();
  }
}
// new local sessions belong to the current project
const _apost9 = apost;
apost = async function(u, b, ...r){ if (u === "/api/local_new") b = Object.assign({}, b || {}, {project_id: S.project || CS9.defaultProject()}); return _apost9(u, b, ...r); };
// a project link opens its most recent session (Claude Science has no separate project page)
viewProject = function(pid){ return openProject(pid); };

/* ---------------------------------------------------------------- home */
viewHome = async function(){
  $("#shell").classList.add("home");
  $("#main").innerHTML = `<div class="body" style="overflow:auto;height:100%"><div class="cs9-home" id="home9"></div></div>`;
  const d = await api("/api/home", {org: S.org, hidden: hiddenOn9() ? 1 : 0}).catch(() => null); if (!d) return;
  CS9.home = d; CS9.projects = d.projects;
  const run = await api("/api/running").catch(() => []);
  const clause = [];
  // Claude Science's summary (ProjectDashboard Mn): "N waiting on you · M running", or "M running", or nothing when all
  // caught up; the compute clause follows only a summary, and reads "0 B compute" when nothing is loaded
  const nRun = (d.running || 0) + (run || []).length;
  if (d.waiting) clause.push(`<b onclick="CS9.openNow()">${d.waiting} waiting on you</b>${nRun ? ` · ${nRun} running` : ""}`);
  else if (nRun) clause.push(`${nRun} running`);
  await refreshComputeMeta9();
  if (clause.length){ const nk = (CS9.kernels || []).length + (CS9.csKernels || []).length, rss = CS9.computeRss || 0;
    clause.push(`<button class="${nk && rss > 0 ? "" : "idle"}" onclick="CS9.computeMonitor()">${nk && rss > 0 ? fmtMem9(rss) : "0 B"} compute</button>`); }
  const now = d.now.slice(0, 6).map(nowCard).join("");
  $("#home9").innerHTML = `
    <div class="cs9-hhead"><div class="ttl"><div><h1>Dou Hua</h1><span class="beta">Beta</span></div>${window.dhMascot ? dhMascot() : ""}${clause.length ? `<span class="clause">${clause.join(" · ")}</span>` : ""}</div>
      <div class="acts"><button class="cs9-ib" aria-label="Search" onclick="openPalette()">${aic("Search", 20)}</button>
        <button class="cs9-ib" id="home-acct" aria-label="Account menu">${aic("Organization", 20)}</button>
        <button class="cs9-btn" onclick="CS9.newProjectDialog()">${aic("Add", 20)}New project</button></div></div>
    ${now ? `<div class="cs9-now">${now}</div>` : ""}
    <div class="cs9-cols">
      <section class="cs9-sec"><h2>${aic("Projects", 16)}Projects</h2><div class="cs9-card">${d.projects.filter(p => !p.archived_at && !p.deleted_at).map(projRow).join("") || `<div class="cs9-prow" style="cursor:default"><span class="nm"><span style="color:var(--cs-t3)">No projects</span></span></div>`}</div>${archivedBlock(d.projects)}</section>
      <section class="cs9-sec"><h2>${aic("Clock", 16)}Recent sessions</h2><div class="cs9-card">${d.recent.map(recentRow).join("") || `<div class="cs9-rrow" style="cursor:default"><span class="p">No finished sessions yet</span></div>`}</div></section>
    </div>`;
  $("#home-acct").onclick = e => openAccountMenu(e.currentTarget, {align: "right", place: "down"});
  accountInfo().then(a => { const b = $("#home-acct"); if (b) homeAcctButton(b, a); });
  $("#home9").onclick = e => {
    const pa = e.target.closest("[data-pact]"); if (pa){ e.stopPropagation(); return projActions(pa, pa.dataset.pact); }
    if (e.target.closest("[data-archt]")){ CS9.showArch = !CS9.showArch; return viewHome(); }
    const pl = e.target.closest("[data-plink]"); if (pl){ e.stopPropagation(); return openProject(pl.dataset.plink); }
    const pr = e.target.closest("[data-proj]"); if (pr) return openProject(pr.dataset.proj);
    const sr = e.target.closest("[data-sess]"); if (sr) return go(`#/s/${sr.dataset.sess}`);
  };
};
function nowCard(it){
  const b = it.kind === "needs_input" ? (it.plan ? ["Plan ready", ""] : ["Needs you", ""]) : it.kind === "running" ? ["Running", "neutral"] :
    it.status === "failed" ? ["Failed", "bad"] : ["Completed", "ok"];
  const when = it.kind === "needs_input" ? "waiting " + csAge(it.updated_at) : it.kind === "running" ? "active " + csAge(it.updated_at) : csAge(it.completed_at || it.updated_at);
  return `<div class="cs9-ncard" data-sess="${esc(it.id)}"><div><div class="t">${esc(it.name)}</div><div class="p" data-plink="${esc(it.project_id || "")}">${esc(it.project_name)}</div></div>
    ${it.kind !== "unseen_completed" && it.status_line ? `<div class="sl">${esc(it.status_line)}</div>` : ""}
    <div class="ft"><span class="cs9-badge ${b[1]}">${it.kind === "running" ? `<span class="rdots" aria-hidden="true"><span class="running-dot"></span><span class="running-dot"></span><span class="running-dot"></span></span>` : "<i></i>"}${b[0]}</span><span class="w">${esc(when)}</span></div></div>`;
}
CS9.openNow = () => { const it = CS9.home?.now.find(x => x.kind === "needs_input"); if (it) go(`#/s/${it.id}`); };
function archivedBlock(ps){
  const arch = ps.filter(p => p.archived_at && !p.deleted_at), gone = ps.filter(p => p.deleted_at);
  let h = "";
  if (arch.length) h += `<button class="cs9-archt" data-archt aria-expanded="${CS9.showArch ? "true" : "false"}">${aic("Archive", 16)}<span>Archived</span><span class="n">${arch.length}</span>${aic(CS9.showArch ? "CaretUp" : "CaretDown", 12)}</button>` +
    (CS9.showArch ? `<div class="cs9-card cs9-arch">${arch.map(projRow).join("")}</div>` : "");
  if (gone.length) h += `<div class="cs9-archt" style="cursor:default">${aic("Trash", 16)}<span>Deleted in this app</span><span class="n">${gone.length}</span></div><div class="cs9-card cs9-arch">${gone.map(projRow).join("")}</div>`;
  return h;
}
function projRow(p){
  return `<div class="cs9-prow${p.archived_at || p.deleted_at ? " off" : ""}" data-proj="${esc(p.id)}"><span class="nm"><span>${esc(projName(p))}</span>${p.pinned_at && !p.deleted_at ? `<span class="cs9-pin" title="Pinned">${aic("PinFilled", 12)}</span>` : ""}${p.example ? `<span class="cs9-tag">Example</span>` : ""}</span>
    ${p.waiting ? `<span class="wait"><i></i>${p.waiting}</span>` : ""}${p.running ? `<span class="runc"><span class="rdots" aria-hidden="true"><span class="running-dot"></span><span class="running-dot"></span><span class="running-dot"></span></span><span>${p.running}</span></span>` : ""}
    <span class="cnt">${p.sessions}<small>sessions</small></span><span class="age" title="${esc(csAgoLong(p.last_active))}">${csAge(p.last_active)}</span>
    <button class="pact" data-pact="${esc(p.id)}" aria-label="Project actions">${aic("DotsHorizontal", 20)}</button></div>`;
}
function recentRow(s){
  return `<button class="cs9-rrow" data-sess="${esc(s.id)}"><span class="ring ${s.status === "failed" ? "fail" : ""}" title="${s.status === "failed" ? "Stopped with an error" : "Stopped"}"></span><span class="tx"><div class="t">${esc(s.name)}</div><div class="p">${esc(s.project_name)}</div></span>
    <span class="age" title="${esc(csAgoLong(s.finished_at))}">${csAge(s.finished_at)}</span></button>`;
}
function projActions(btn, pid){
  const p = ((CS9.home && CS9.home.projects) || CS9.projects || []).find(x => x.id === pid) || {id: pid};
  const h = p.deleted_at ? mi("restore", "Restore project", "ArrowCounterClockwise")
    : mi(p.pinned_at ? "unpin" : "pin", p.pinned_at ? "Unpin project" : "Pin project", p.pinned_at ? "PinSlash" : "Pin") + mi("settings", "Settings", "Settings") +
      mi(p.archived_at ? "unarchive" : "archive", p.archived_at ? "Unarchive project" : "Archive project", "Archive") + '<div class="sep"></div>' + mi("delete", "Delete project", "Trash", "danger");
  csMenuOpen(btn, h, {width: 168, onClick: async k => {
    if (k === "settings") return projectSettings(pid);
    if (k === "delete") return deleteProjectDialog(p);
    const body = {id: pid};
    if (k === "pin" || k === "unpin") body.pinned = k === "pin";
    if (k === "archive" || k === "unarchive") body.archived = k === "archive";
    if (k === "restore") body.deleted = false;
    const r = await apost("/api/project_flags", body).catch(e => ({error: String(e && e.message || e)}));
    if (r && r.error) return toast(r.error);
    afterProjectChange(pid, k);
  }});
}
function deleteProjectDialog(p){
  const n = p.sessions || 0;
  const d = dialog("Delete project?", `<div class="cs9-fval" style="color:var(--cs-t2)">“${esc(projName(p))}”${n ? ` and its ${n} session${n === 1 ? "" : "s"}` : ""} will be removed from Dou Hua. Nothing on your Mac is deleted: turn on Show hidden sessions (Settings → General) to see it again and restore it.</div>
    <div class="cs9-dfoot"><button class="cs9-btn" data-no>Cancel</button><button class="cs9-btn danger" data-yes>Delete</button></div>`, {width: 448});
  d.querySelector("[data-no]").onclick = () => d.remove();
  const y = d.querySelector("[data-yes]");
  y.onclick = async () => {
    y.disabled = true; y.textContent = "Deleting...";
    const r = await apost("/api/project_flags", {id: p.id, deleted: true}).catch(e => ({error: String(e && e.message || e)}));
    if (r && r.error){ y.disabled = false; y.textContent = "Delete"; return toast(r.error); }
    d.remove(); afterProjectChange(p.id, "delete");
  };
}
async function afterProjectChange(pid, k){
  if ((k === "delete" || k === "archive") && S.project === pid){ S.project = null; try { localStorage.removeItem("csv.project." + S.org); } catch (x) {} }
  await loadProjects9();
  if (location.hash === "" || location.hash === "#/" || location.hash === "#") viewHome(); else { setProjButton(); loadSessions(true); }
}
CS9.projActions = projActions;
CS9.newProjectDialog = newProjectDialog;

/* ---------------------------------------------------------------- boot */
window.CS9_BOOT = async function(){
  const orgs = await api("/api/orgs");
  if (!orgs.length){ S.org = ""; S.noData = true; await loadSessions(true); return; }
  $("#org").innerHTML = orgs.map(o => `<option value="${o.id}">${o.id}</option>`).join("");
  S.org = localStorage.getItem("csv.org"); if (!orgs.find(o => o.id === S.org)) S.org = orgs[0].id;
  $("#org").value = S.org;
  await loadProjects9();
  await loadSessions(true);
};

function planCount9(p){
  const st = (p && p._status) || {};
  const steps = ((p && p.phases) || []).flatMap(ph => [...(ph.steps || []), ...(ph.delegations || []).flatMap(d => d.steps || [])]);
  const done = steps.filter(x => ((st[x.title] || {}).status || x.status) === "completed").length;
  return {steps, done};
}
CS9.planCount = planCount9;

/* ---------------------------------------------------------------- live compute meta ("1 · 172.5 MB") */
function fmtMem9(b){ if (!b) return "0 MB"; const mb = b / 1048576; return mb >= 1024 ? (mb / 1024).toFixed(1) + " GB" : mb.toFixed(1) + " MB"; }
CS9.fmtMem = fmtMem9;
async function refreshComputeMeta9(){
  const st = await api("/api/kernels").catch(() => null); if (!st) return;
  const csk = (st.cs_kernels || []).filter(k => !S.org || k.org === S.org);
  const ks = st.kernels || []; const rss = ks.reduce((a, k) => a + (k.rss || 0), 0) + csk.reduce((a, k) => a + (k.rss || 0), 0);
  const n = ks.length + csk.length;
  CS9.kernels = ks; CS9.csKernels = csk; CS9.computeRss = rss;
  CS9.computeMeta = n ? (rss > 0.1 * 1024 ** 3 ? `${n} · ${fmtMem9(rss)}` : `${n}`) : "";   // CS adds the memory past 0.1 GiB
  const el = $("#cs9cmeta"); if (el) el.textContent = CS9.computeMeta;
}
CS9.refreshCompute = refreshComputeMeta9;
refreshComputeMeta9(); setInterval(refreshComputeMeta9, 10000);

/* ---------------------------------------------------------------- Compute monitor (dialog, as in Claude Science) */
CS9.computeMonitor = function(){
  const hist = {};             // rid -> {m:[], c:[]}
  const s = dialog("Compute monitor", `<div class="cs9-cm" id="cs9cm"><div class="cm-stats" id="cmstats"></div><div class="cm-list" id="cmlist"></div></div>`, {width: 768});
  s.querySelector(".cs9-dialog").classList.add("cs9-cmdlg");
  const spark = (arr, max) => {
    if (!arr.length) return "";
    const w = 95.2, h = 20, n = Math.max(arr.length, 2), mx = Math.max(max || 0, ...arr, 1e-9);
    const pts = arr.map((v, i) => `${(i / (n - 1) * w).toFixed(1)},${(h - 2 - v / mx * (h - 4)).toFixed(1)}`).join(" ");
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="rgb(41,119,214)" stroke-width="1.2"/></svg>`;
  };
  let t = 0;
  async function tick(){
    if (!document.body.contains(s)){ clearInterval(t); return; }
    const st = await api("/api/kernels").catch(() => null); if (!st) return;
    const ks = st.kernels || [];
    const rss = ks.reduce((a, k) => a + (k.rss || 0), 0), cpu = ks.reduce((a, k) => a + (k.cpu || 0), 0);
    const memPct = Math.min(100, rss / st.mem_total * 100), othPct = Math.max(0, Math.min(100 - memPct, (st.mem_used - rss) / st.mem_total * 100));
    const cpuPct = Math.min(100, cpu / st.cores * 100), busyPct = Math.max(0, Math.min(100 - cpuPct, (st.busy - cpu) / st.cores * 100));
    const gb = b => (b / 1073741824).toFixed(1) + " GB";
    $("#cmstats").innerHTML = `
      <div class="cm-b"><div class="cm-n"><span class="big">${fmtMem9(rss)}</span><span class="sm">of ${gb(st.mem_total)} memory</span></div>
        <div class="cm-bar" title="Machine memory in use — kernels, then other processes"><i style="width:${memPct}%"></i><i class="o" style="width:${othPct}%"></i></div></div>
      <div class="cm-b"><div class="cm-n"><span class="big">${cpu.toFixed(1)} cores</span><span class="sm">by kernels · ~${Math.round(st.busy)} of ${st.cores} cores busy</span></div>
        <div class="cm-bar" title="Machine CPU busy — kernels, then other processes"><i style="width:${cpuPct}%"></i><i class="o" style="width:${busyPct}%"></i></div></div>
      <div class="cm-k"><div class="big">${ks.length}</div><div class="sm">kernel${ks.length === 1 ? "" : "s"} · ${ks.length} running</div><div class="sm">${gb(st.disk_free)} disk free of ${gb(st.disk_total)}</div></div>`;
    const bySess = {};
    for (const k of ks){
      (bySess[k.key] = bySess[k.key] || []).push(k);
      const h = hist[k.rid] = hist[k.rid] || {m: [], c: []};
      h.m.push(k.rss); h.c.push(k.cpu); if (h.m.length > 40){ h.m.shift(); h.c.shift(); }
    }
    const names = {}; $$("#slist .sitem").forEach(a => { names[a.dataset.id] = a.querySelector(".nm")?.textContent; });
    $("#cmlist").innerHTML = Object.keys(bySess).length ? Object.entries(bySess).map(([key, arr]) => {
      const r9 = arr.reduce((a, k) => a + k.rss, 0), c9 = arr.reduce((a, k) => a + k.cpu, 0);
      return `<section class="cm-s"><div class="cm-sh"><button class="cm-st" data-open="${esc(key)}">${aic("CaretRight", 12)}<span class="ring"></span><span class="nm">${esc(names[key] || arr[0].title || key)}</span>
          <span class="meta">${arr.length} kernel${arr.length === 1 ? "" : "s"} · ${fmtMem9(r9)} · ${c9.toFixed(1)} cores</span></button></div>` +
        arr.map(k => `<div class="cm-kr">${aic("CaretRight", 12)}<span class="lang" title="Claude Code">${aic("CommandLine", 14)}</span>
          <div class="tx"><div class="a">running ${csAge(k.started)} · ${k.procs} process${k.procs === 1 ? "" : "es"}</div><div class="b">${esc(k.title || "Claude Code")}</div></div>
          <span class="col"><span class="v"><span>${fmtMem9(k.rss)}</span><em>mem</em></span>${spark(hist[k.rid].m)}</span>
          <span class="col"><span class="v"><span>${k.cpu.toFixed(1)} cores</span><em>cpu</em></span>${spark(hist[k.rid].c, 1)}</span>
          <button class="stop" data-stop="${esc(k.rid)}" title="Stop / kill kernel" aria-label="Stop / kill kernel">${aic("Stop", 14)}</button></div>`).join("") + `</section>`;
    }).join("") : `<div class="cm-empty">No live kernels</div>`;
  }
  s.addEventListener("click", async e => {
    const st = e.target.closest("[data-stop]"); if (st){ await apost("/api/stop", {rid: st.dataset.stop}).catch(() => {}); tick(); return; }
    const op = e.target.closest("[data-open]"); if (op){ s.querySelector("[data-x]").click(); go(`#/s/${op.dataset.open}`); }
  });
  tick(); t = setInterval(tick, 2000);
};

/* ---------------------------------------------------------------- ⌘K palette (as in Claude Science)
   Home: "Search" — Projects · Recent artifacts · Recent sessions · New project.
   In a project: "Command palette" — Recent artifacts · Recent sessions · Commands,
   with @ / # scopes, ⇧↵ to mention and ⌘↵ to open alongside. Picks are remembered
   (count, decaying with a 7-day half-life) and float to the top, as in Claude Science. */
const PAL_ICON = {"project": [[true, "M15.82 7a1.5 1.5 0 0 1 1.498 1.576l-.019.171-1.165 7A1.5 1.5 0 0 1 14.654 17H5.347a1.5 1.5 0 0 1-1.48-1.253l-1.165-7A1.5 1.5 0 0 1 4.182 7zM4.181 8a.5.5 0 0 0-.493.582l1.166 7a.5.5 0 0 0 .493.418h9.307a.5.5 0 0 0 .493-.418l1.166-7 .006-.112A.5.5 0 0 0 15.82 8z"], [false, "M15.5 5a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1zM14 3a.5.5 0 0 1 0 1H6a.5.5 0 0 1 0-1z"]], "artifact": "M11.586 2a1.5 1.5 0 0 1 1.06.44l2.914 2.914a1.5 1.5 0 0 1 .44 1.06V16.5a1.5 1.5 0 0 1-1.5 1.5h-9a1.5 1.5 0 0 1-1.492-1.347L4 16.5v-13A1.5 1.5 0 0 1 5.5 2zM5.5 3a.5.5 0 0 0-.5.5v13a.5.5 0 0 0 .5.5h9a.5.5 0 0 0 .5-.5V7h-2.5A1.5 1.5 0 0 1 11 5.5V3zm5.753 6.467a.5.5 0 0 1 .747.431l.01 1.44 1.243.73.055.037a.5.5 0 0 1-.055.827l-1.242.728L12 15.102l-.005.065a.5.5 0 0 1-.742.366L10 14.82l-1.253.713A.5.5 0 0 1 8 15.102l-.01-1.442-1.243-.728a.5.5 0 0 1-.055-.827l.055-.037 1.243-.73.01-1.44a.5.5 0 0 1 .747-.431l1.253.712zm-1.006 1.721a.5.5 0 0 1-.494 0l-.758-.431-.007.874-.005.064a.5.5 0 0 1-.242.364l-.752.441.752.441.054.037a.5.5 0 0 1 .193.391l.007.873.758-.43a.5.5 0 0 1 .494 0l.759.43.006-.873a.5.5 0 0 1 .247-.428l.753-.441-.753-.441a.5.5 0 0 1-.247-.428l-.006-.874zM12 5.5a.5.5 0 0 0 .5.5h2.293L12 3.207z", "session": "M10 2.5a7.5 7.5 0 0 1 0 15H3a.5.5 0 0 1-.354-.854l1.71-1.71A7.5 7.5 0 0 1 10 2.5m0 1a6.5 6.5 0 0 0-4.597 11.097l.063.076a.5.5 0 0 1-.063.63L4.207 16.5H10a6.5 6.5 0 1 0 0-13m3.29 5.804a.5.5 0 0 1 .92.392c-.36.84-1.046 1.554-1.96 1.554-.613 0-1.122-.321-1.5-.785-.378.464-.887.785-1.5.785s-1.122-.321-1.5-.785c-.378.464-.887.785-1.5.785a.5.5 0 0 1 0-1c.338 0 .754-.28 1.04-.946l.034-.067a.5.5 0 0 1 .886.067l.112.231c.276.5.632.715.928.715.338 0 .755-.28 1.04-.946l.034-.067a.5.5 0 0 1 .886.067l.112.231c.276.5.632.715.928.715.338 0 .755-.28 1.04-.946", "bolt": "M8.958 2.63c.973-1.311 3.042-.345 2.663 1.242L10.634 8h4.379c1.232 0 1.939 1.404 1.205 2.393l-5.176 6.977c-.973 1.311-3.043.345-2.663-1.242L9.366 12H4.987c-1.232 0-1.939-1.404-1.205-2.394zm1.69 1.01c.127-.53-.563-.851-.887-.415l-5.176 6.977a.5.5 0 0 0 .402.798H10a.5.5 0 0 1 .486.616L9.352 16.36c-.127.53.563.851.887.414l5.176-6.976A.5.5 0 0 0 15.013 9H10a.5.5 0 0 1-.486-.616z", "search": "M8.5 2a6.5 6.5 0 0 1 4.935 10.728l4.419 4.419.064.078a.5.5 0 0 1-.693.693l-.079-.064-4.419-4.42A6.5 6.5 0 1 1 8.5 2m0 1a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11", "along": "M14.5 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0V6.707l-8.147 8.147a.5.5 0 0 1-.707-.707L13.293 6H7.5a.5.5 0 0 1 0-1z"};
function palSvg(kind, px){
  px = px || 20;
  const p = PAL_ICON[kind];
  const paths = Array.isArray(p) ? p.map(([ev, d]) => `<path${ev ? ' fill-rule="evenodd" clip-rule="evenodd"' : ""} d="${d}"/>`).join("") : `<path d="${p}"/>`;
  return `<svg width="${px}" height="${px}" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">${paths}</svg>`;
}
const PAL_AT = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>`;
const PAL_HASH = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></svg>`;

function palAgo(t){
  if (!t) return "";
  const n = Math.floor((Date.now() - t) / 6e4);
  if (n < 1) return "just now";
  if (n < 60) return `${n} minute${n === 1 ? "" : "s"} ago`;
  const r = Math.floor(n / 60); if (r < 24) return `${r} hour${r === 1 ? "" : "s"} ago`;
  const s = Math.floor(r / 24); if (s === 1) return "yesterday"; if (s < 7) return `${s} days ago`;
  const o = Math.floor(s / 7); if (o < 5) return `${o} week${o === 1 ? "" : "s"} ago`;
  const i = Math.floor(s / 30); return i < 12 ? `${i} month${i === 1 ? "" : "s"} ago` : new Date(t).toLocaleDateString();
}
const PAL_MRU = "csv.search-mru";
function palMru(){ try { const v = JSON.parse(localStorage.getItem(PAL_MRU) || "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; } }
function palMruBump(id){
  try {
    const r = palMru(); r[id] = { count: (Number(r[id] && r[id].count) || 0) + 1, lastUsed: Date.now() };
    const ks = Object.keys(r);
    if (ks.length > 200) ks.sort((a, b) => (r[a].lastUsed || 0) - (r[b].lastUsed || 0)).slice(0, ks.length - 200).forEach(k => delete r[k]);
    localStorage.setItem(PAL_MRU, JSON.stringify(r));
  } catch {}
}
function palMruScore(e, now){ if (!e || !(e.count > 0)) return 0; const d = Math.max(0, (now - e.lastUsed) / 864e5); return e.count * Math.exp(-Math.LN2 * d / 7); }
const palAge = t => t ? Math.max(0, (Date.now() - t) / 864e5) : 9999;
const palRecency = d => 1 + .5 / (1 + d / 14);
// every query word (split at punctuation, camelCase and letter/digit seams, as file names are) must be
// found in some field: a whole word scores 4, a word start 3, a seam inside a word 2, anywhere else 1
function palMatch(q, fields){
  let toks = palWords(q); if (!toks.length) toks = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!toks.length) return null;
  const prep = fields.map(([txt, w]) => [String(txt || ""), String(txt || "").toLowerCase(), palWords(txt), w]);
  let tot = 0;
  for (const t of toks){
    let best = 0;
    for (const [, low, ws, w] of prep){
      if (!low) continue;
      let sc = 0;
      if (ws.includes(t)) sc = 4;
      else if (ws.some(x => x.startsWith(t))) sc = 3;
      else { const i = low.indexOf(t); if (i >= 0 && (t.length >= 3 || /[^\x00-\x7f]/.test(t))) sc = /[-_./ ()\[\]]/.test(low[i - 1] || " ") ? 2 : 1; }
      best = Math.max(best, sc * w);
    }
    if (!best) return null; tot += best;
  }
  return tot;
}
// a session matches on its title, or on its task summary (Claude Science's fields; a summary-only hit ranks by recency)
function palSessMatch(q, s){ const t = palMatch(q, [[s.title, 1]]); if (t !== null) return t; return palMatch(q, [[s.summary, 1]]) !== null ? .7 * Math.max(1, palWords(q).length) : null; }
function palExt(fn){ const m = /\.([A-Za-z0-9]{1,8})$/.exec(fn || ""); return m ? m[1].toUpperCase() : ""; }
function palCycleTab(dir){
  if (typeof RAIL === "undefined" || !RAIL.panels || !RAIL.panels.length) return;
  const i = Math.max(0, RAIL.panels.indexOf(RAIL.tab)), n = RAIL.panels.length;
  setRail(true); railTab(RAIL.panels[(i + dir + n) % n]);
}
// "Close matches" (Dou Hua's own rule): when nothing matches outright, a row whose words
// cover at least a third of the query's words (prefix match, 3+ letters) is offered, best coverage first.
const PAL_SPLIT = /[_\-.\s/\\\[\](){}]+/;
function palWords(t){
  const out = [];
  for (const part of String(t || "").split(PAL_SPLIT)){
    if (!part) continue;
    for (const w of part.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([a-zA-Z])(\d)|(\d)([a-zA-Z])/g, (m, a, b, c, d) => a ? a + " " + b : c + " " + d).split(" "))
      if (w) out.push(w.toLowerCase());
  }
  return out;
}
function palFuzzy(q, fields){
  const qs = palWords(q).filter(w => w.length >= 2); if (!qs.length) return null;
  let best = null;
  for (const [txt, w] of fields){
    if (!txt) continue;
    const ws = palWords(txt), low = String(txt).toLowerCase();
    let hit = 0;
    for (const k of qs) if (ws.some(x => x.startsWith(k) || (k.length >= 3 && x.length >= 3 && k.startsWith(x))) || (k.length >= 3 && low.includes(k))) hit++;
    const cov = hit / qs.length;
    if (cov >= 1 / 3){ const sc = cov * w; if (best === null || sc > best) best = sc; }
  }
  return best;
}
const PAL_COMMANDS = [
  { id: "session.new", label: "New session", kw: "new session chat conversation start blank", meta: "⌘N", run: () => go("#/new") },
  { id: "help.documentation", label: "Open documentation", kw: "docs documentation help guide manual learn", icon: "Book", run: () => helpDialog() },
  { id: "compute.monitor", label: "Compute monitor", kw: "compute kernels kernel memory ram cpu usage resources monitor jobs running",
    meta: () => { const ks = CS9.kernels || []; return ks.length ? `${ks.length} kernel${ks.length === 1 ? "" : "s"} · ${fmtMem9(CS9.computeRss || 0)}` : null; },
    run: () => CS9.computeMonitor() },
  { id: "tab.next", label: "Switch to next tab", kw: "tab next switch cycle session right", meta: "⌥⌘→", icon: "ArrowRight", run: () => palCycleTab(1) },
  { id: "tab.previous", label: "Switch to previous tab", kw: "tab previous back switch cycle session left", meta: "⌥⌘←", icon: "ArrowLeft", run: () => palCycleTab(-1) },
];

CS9.palette = async function(q0){
  if (document.querySelector(".cs9-palov")) return;
  const inSession = !!(typeof S !== "undefined" && S.root);
  const home = !inSession && (location.hash === "" || location.hash === "#/" || location.hash === "#");
  const pid = home ? null : (S.project || (CS9.defaultProject && CS9.defaultProject()) || null);
  const mode = pid ? "project" : "all";
  const st = { q: q0 || "", scope: "all", sel: 0, rows: [], more: {}, data: null };
  const ov = document.createElement("div"); ov.className = "cs9-palov";
  ov.innerHTML = `<div class="cs9-pal" role="dialog" aria-modal="true" aria-label="${mode === "all" ? "Search" : "Command palette"}"><div class="box">
    <div class="hd">${palSvg("search")}<span class="scope"></span><input role="combobox" aria-expanded="true" aria-autocomplete="list" autocomplete="off" spellcheck="false"><span class="pchip"></span></div>
    <div class="lst"><ul role="listbox"></ul></div><div class="ft"></div></div></div>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector("input"), ul = ov.querySelector("ul"), ft = ov.querySelector(".ft");
  inp.value = st.q; inp.focus();
  const close = () => { ov.remove(); document.removeEventListener("keydown", onDocKey, true); };
  ov.addEventListener("mousedown", e => { if (!e.target.closest(".box")) close(); });

  const placeholder = () => mode === "all" ? "Search projects, artifacts, sessions…"
    : st.scope === "artifacts" ? "Search artifacts…" : st.scope === "sessions" ? "Search sessions…" : "Search this project…";

  function build(){
    const D = st.data; if (!D) return [];
    const q = st.q.trim(), now = Date.now(), mru = palMru();
    const own = mode === "project";
    const sess = own ? D.sessions.filter(s => s.project_id === pid) : D.sessions;
    const arts = own ? D.artifacts.filter(a => a.project_id === pid) : D.artifacts;
    const wantA = st.scope !== "sessions", wantS = st.scope !== "artifacts", wantC = own && st.scope === "all";
    const sRow = (s, sc, xp) => ({ type: "session", key: "session:" + s.id, label: s.title,
      sub: [(!own || xp) ? s.project : null, xp ? null : `${s.count} artifact${s.count === 1 ? "" : "s"}`, palAgo(s.updated_at)].filter(Boolean).join(" · "), s, score: sc });
    const aRow = (a, sc, xp) => ({ type: "artifact", key: "artifact:" + a.id, label: a.filename,
      sub: [a.session || null, (!own || xp) ? a.project : null, palAgo(a.created_at)].filter(Boolean).join(" · "),
      meta: own ? "" : palExt(a.filename), a, score: sc,
      thumb: (a.content_type || "").startsWith("image/") ? artUrl(a.version_id) : null });
    const byMru = (list, key) => [...list].sort((x, y) => palMruScore(mru[key(y)], now) - palMruScore(mru[key(x)], now) || palAge(key === aKey ? x.created_at : x.updated_at) - palAge(key === aKey ? y.created_at : y.updated_at));
    const aKey = a => "artifact:" + a.id, sKey = s => "session:" + s.id;
    const G = [];
    if (!q){
      if (mode === "all") G.push({ label: "Projects", rows: [...D.projects].sort((x, y) => (y.last_active || 0) - (x.last_active || 0)).map(p => ({ type: "project", key: "project:" + p.id, label: p.name, p })) });
      const scoped = st.scope !== "all", lim = scoped ? 20 : null;
      if (wantA){
        const all = byMru(arts, aKey), n = lim ? (st.more.a ? all.length : lim) : 8, rows = all.slice(0, n).map(a => aRow(a, 1));
        const rest = all.length - rows.length;
        if (st.scope === "artifacts" && rest > 0) rows.push({ type: "more", key: "more:a", label: `+${rest} more artifact${rest === 1 ? "" : "s"} — browse all artifacts in the panel`, run: () => { close(); if (S.root){ setRail(true); railTab("files"); } else go("#/files"); } });
        if (rows.length) G.push({ label: st.scope === "artifacts" && rest === 0 ? "All artifacts" : "Recent artifacts", rows });
      }
      if (wantS){
        const all = byMru(sess, sKey), n = lim ? (st.more.s ? all.length : lim) : 5, rows = all.slice(0, n).map(s => sRow(s, 1));
        const rest = all.length - rows.length;
        if (st.scope === "sessions" && rest > 0) rows.push({ type: "more", key: "more:s", label: `+${rest} more session${rest === 1 ? "" : "s"} — show more`, run: () => { st.more.s = true; draw(); } });
        if (rows.length) G.push({ label: st.scope === "sessions" && rest === 0 ? "All sessions" : "Recent sessions", rows });
      }
      if (wantC) G.push({ label: "Commands", rows: PAL_COMMANDS.map(c => ({ type: "command", key: "command:" + c.id, label: c.label, c })) });
    } else {
      if (mode === "all"){
        const ps = D.projects.map(p => ({ p, sc: palMatch(q, [[p.name, 1]]) })).filter(x => x.sc !== null).sort((x, y) => y.sc - x.sc);
        if (ps.length) G.push({ label: "Projects", rows: ps.map(({ p }) => ({ type: "project", key: "project:" + p.id, label: p.name, p })) });
      }
      const sHits = wantS ? sess.map(s => ({ s, sc: palSessMatch(q, s) })).filter(x => x.sc !== null).map(x => ({ ...x, sc: x.sc * palRecency(palAge(x.s.updated_at)) + palMruScore(mru[sKey(x.s)], now) })).sort((x, y) => y.sc - x.sc) : [];
      const aHits = wantA ? arts.map(a => ({ a, sc: palMatch(q, [[a.filename, 1], [a.session, .5]]) })).filter(x => x.sc !== null).map(x => ({ ...x, sc: x.sc * palRecency(palAge(x.a.created_at)) + palMruScore(mru[aKey(x.a)], now) })).sort((x, y) => y.sc - x.sc) : [];
      const sl = st.more.s || st.scope === "sessions" ? 20 : 8, al = st.more.a || st.scope === "artifacts" ? 20 : 8;
      const sg = sHits.length ? { label: "Sessions", rows: sHits.slice(0, sl).map(x => sRow(x.s, x.sc)) } : null;
      const ag = aHits.length ? { label: "Artifacts", rows: aHits.slice(0, al).map(x => aRow(x.a, x.sc)) } : null;
      if (sg && sHits.length > sl){ const r = sHits.length - sl; sg.rows.push({ type: "more", key: "more:s", label: `+${r} more ${r === 1 ? "match" : "matches"} — show more`, run: () => { st.more.s = true; draw(); } }); }
      if (ag && aHits.length > al){ const r = aHits.length - al; ag.rows.push({ type: "more", key: "more:a", label: `+${r} more ${r === 1 ? "match" : "matches"} — show more`, run: () => { st.more.a = true; draw(); } }); }
      const sFirst = sHits.length && (!aHits.length || sHits[0].sc >= aHits[0].sc);
      for (const g of sFirst ? [sg, ag] : [ag, sg]) if (g) G.push(g);
      if (!sHits.length && !aHits.length && (wantA || wantS)){
        // nothing matched outright: Claude Science falls back to fuzzy "Close matches" (8 at most)
        const cm = [];
        if (wantS) for (const x of sess){ const f = palFuzzy(q, [[x.title, 1], [x.summary, .7]]); if (f !== null) cm.push(sRow(x, f * palRecency(palAge(x.updated_at)))); }
        if (wantA) for (const x of arts){ const f = palFuzzy(q, [[x.filename, 1], [x.session, .7]]); if (f !== null) cm.push(aRow(x, f * palRecency(palAge(x.created_at)))); }
        cm.sort((x, y) => y.score - x.score);
        const rows = cm.slice(0, 8);
        if (own){
          if (wantA) rows.push({ type: "more", key: "browse", label: "Browse all artifacts", run: () => { close(); if (S.root){ setRail(true); railTab("files"); } else go("#/files"); } });
          else if (st.scope === "sessions") rows.push({ type: "more", key: "everywhere", label: "Search everywhere instead", run: () => { st.scope = "all"; draw(); } });
        }
        if (cm.length) G.push({ label: "Close matches", rows });
        else if (own && rows.length) G.push({ label: null, rows });
      }
      if (own && st.scope === "all"){
        const xs = D.sessions.filter(s => s.project_id !== pid).map(s => ({ r: s, t: "s", sc: palSessMatch(q, s) }))
          .concat(D.artifacts.filter(a => a.project_id !== pid).map(a => ({ r: a, t: "a", sc: palMatch(q, [[a.filename, 1]]) })))
          .filter(x => x.sc !== null).sort((x, y) => y.sc - x.sc).slice(0, 5);
        if (xs.length) G.push({ label: "Other projects", rows: xs.map(x => x.t === "s" ? sRow(x.r, x.sc, true) : aRow(x.r, x.sc, true)) });
      }
      if (wantC){
        const cs = PAL_COMMANDS.map(c => ({ c, sc: palMatch(q, [[c.label, 1], [c.kw, .5]]) })).filter(x => x.sc !== null).sort((x, y) => y.sc - x.sc);
        if (cs.length) G.push({ label: "Commands", rows: cs.map(({ c }) => ({ type: "command", key: "command:" + c.id, label: c.label, c })) });
      }
      // Claude Science lists no full-text row in the palette (v1.5.3)
    }
    if (mode === "all") G.push({ label: null, rows: [{ type: "newproject", key: "cmd:new-project", label: "New project", run: () => { close(); newProjectDialog(); } }] });
    return G.filter(g => g.rows.length);
  }

  function rowHtml(r, i){
    const on = i === st.sel;
    const sel = `role="option" id="cs9pal-${i}" data-idx="${i}" aria-selected="${on}"`;
    if (r.type === "more") return `<li ${sel} class="acc${on ? " on" : ""}">${esc(r.label)}</li>`;
    if (r.type === "newproject") return `<li ${sel} class="acc${on ? " on" : ""}"><span class="ic">${palSvg("bolt")}</span>New project</li>`;
    let ic, right = "";
    if (r.type === "project"){ ic = `<span class="ic t4">${palSvg("project")}</span>`; right = `<span class="tm">${esc(palAgo(r.p.last_active))}</span>`; }
    else if (r.type === "artifact") ic = `<span class="ic t3">${palSvg("artifact")}${r.thumb ? `<img src="${esc(r.thumb)}" alt="" loading="lazy" onerror="this.style.display='none'">` : ""}</span>`;
    else if (r.type === "session") ic = `<span class="ic acc-t">${palSvg("session")}</span>`;
    else ic = `<span class="ic t4">${r.c.icon ? aic(r.c.icon, 16) : aic("SlashShortcutCommand", 18)}</span>`;
    if (r.type === "artifact" || r.type === "session"){
      if (mode === "project" && on){
        right = `<span class="acts"><button type="button" tabindex="-1" data-act="mention" aria-label="Add ${esc(r.label)} to the composer as ${r.type === "session" ? "a #" : "an @"}mention" title="Add to composer as ${r.type === "session" ? "#" : "@"}mention (⇧↵)">${r.type === "session" ? PAL_HASH : PAL_AT}</button>` +
          (r.type === "artifact" ? `<button type="button" tabindex="-1" data-act="along" aria-label="Open ${esc(r.label)} alongside the session" title="Open alongside (⌘↵)"><span class="ab">${palSvg("along", 16)}</span></button>` : "") + `</span>`;
      } else if (r.type === "session" && mode === "project") right = `<span class="sbadge"><span>Session</span></span>`;
      else if (r.meta) right = `<span class="ext">${esc(r.meta)}</span>`;
    } else if (r.type === "command"){
      const m = typeof r.c.meta === "function" ? r.c.meta() : r.c.meta;
      if (m) right = `<kbd>${esc(m)}</kbd>`;
    }
    const sub = r.type === "command" ? "Command" : r.sub;
    return `<li ${sel} class="row${on ? " on" : ""}">${on ? '<span class="bar" aria-hidden="true"></span>' : ""}${ic}<div class="tx"><div class="t">${esc(r.label)}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ""}</div>${right}</li>`;
  }

  function draw(keepSel){
    const G = build();
    st.rows = G.flatMap(g => g.rows);
    if (!keepSel || st.sel >= st.rows.length) st.sel = Math.min(st.sel, Math.max(0, st.rows.length - 1));
    if (!st.data){ ul.innerHTML = `<li class="empty"><span class="spin"></span></li>`; }
    else {
      let k = 0;
      const results = st.rows.filter(r => r.type !== "newproject" && r.key !== "fulltext").length;
      ul.innerHTML = G.map((g, gi) => `<li role="presentation">${g.label ? `<div class="gl">${esc(g.label)}</div>` : ""}<ul role="group"${g.label ? ` aria-label="${esc(g.label)}"` : ""}>${g.rows.map(r => rowHtml(r, k++)).join("")}</ul></li>`).join("")
        + (st.q.trim() && !results ? `<li class="empty">No matches for <span>“${esc(st.q.trim())}”</span> ${mode === "all" ? "across your projects" : `in ${esc(D_name())} or your other projects`}</li>` : "");
      if (st.q.trim() && !results){ const e = ul.querySelector(".empty"); const g = ul.firstElementChild; if (e && g && e !== g) ul.insertBefore(e, g); }
    }
    inp.placeholder = placeholder();
    inp.setAttribute("aria-activedescendant", st.rows.length ? `cs9pal-${st.sel}` : "");
    ov.querySelector(".scope").innerHTML = st.scope !== "all" ? `<button type="button" aria-label="Clear ${st.scope} scope"><span style="text-transform:capitalize">${st.scope}</span><span class="x" aria-hidden="true">×</span></button>` : "";
    const cur = st.rows[st.sel];
    const hint = (k, t) => `<span class="h"><kbd>${k}</kbd>${t}</span>`;
    let f = hint("↑↓", "navigate") + hint("↵", "open");
    if (mode === "project"){
      if (cur && (cur.type === "artifact" || cur.type === "session")) f += hint("⇧↵", "mention");
      if (cur && cur.type === "artifact") f += hint("⌘↵", "alongside");
      f += hint("esc", "close");
      if (st.scope !== "all") f += `<span class="r">${hint("⌫", "clear filter")}${st.q.trim() ? "" : st.scope === "artifacts" ? hint("#", "sessions") : hint("@", "artifacts")}</span>`;
      else if (!st.q.trim()) f += `<span class="r">${hint("@", "artifacts")}${hint("#", "sessions")}</span>`;
    } else f += hint("esc", "close");
    ft.innerHTML = f;
    const el = ul.querySelector(`[data-idx="${st.sel}"]`); if (el) el.scrollIntoView({ block: "nearest" });
  }
  const D_name = () => (st.data && st.data.project && st.data.project.name) || "this project";

  function pick(r, how){
    if (!r) return;
    if (r.type === "more" || r.type === "newproject"){ r.run(); return; }
    if (r.type === "command"){ close(); r.c.run(); return; }
    if (r.type === "project"){ palMruBump(r.key); close(); CS9.openProject(r.p.id); return; }
    palMruBump(r.key);
    if (how === "mention" && mode === "project"){
      const ta = $("#sprompt"); close();
      if (!ta) return;
      const ins = r.type === "artifact" ? "@" + r.a.filename : "#" + r.s.title;
      const pos = ta.selectionStart ?? ta.value.length;
      const pre = ta.value.slice(0, pos), lead = pre && !/\s$/.test(pre) ? " " : "";
      ta.value = pre + lead + ins + " " + ta.value.slice(pos);
      const np = (pre + lead + ins + " ").length; ta.setSelectionRange(np, np);
      S.refs = S.refs || []; S.refs.push({ ins, ref: r.type === "artifact" ? ["art", r.a.version_id] : ["sess", r.s.id] });
      if (typeof syncComposer === "function") syncComposer(); ta.focus(); return;
    }
    close();
    if (r.type === "session"){ if (S.root !== r.s.id) go(`#/s/${r.s.id}`); return; }
    const a = r.a;
    if (how === "along") return openRailFile(a.version_id, a.filename);
    // as in Claude Science: the artifact opens in the full preview over the page you are on
    if (window.CS10 && CS10.openFull){
      api("/api/artifact_info", { org: S.org, vid: a.version_id }).then(info => info ? CS10.openFull(info) : Promise.reject())
        .catch(() => { location.href = `/?file=${encodeURIComponent(a.version_id)}#/s/${a.root}`; });
      return;
    }
    location.href = `/?file=${encodeURIComponent(a.version_id)}#/s/${a.root}`;
  }
  const move = dir => { if (!st.rows.length) return; st.sel = dir === "home" ? 0 : dir === "end" ? st.rows.length - 1 : Math.max(0, Math.min(st.rows.length - 1, st.sel + dir)); draw(true); };
  inp.addEventListener("input", () => {
    const v = inp.value;
    if (mode === "project" && st.scope === "all" && (v === "@" || v === "#")){ st.scope = v === "@" ? "artifacts" : "sessions"; inp.value = ""; st.q = ""; st.sel = 0; st.more = {}; draw(); return; }
    st.q = v; st.sel = 0; st.more = {}; draw();
  });
  function onDocKey(e){
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.target !== inp) return;
    if (e.key === "ArrowDown"){ e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp"){ e.preventDefault(); move(-1); }
    else if (e.key === "PageDown" || e.key === "PageUp"){ e.preventDefault(); move(e.key === "PageDown" ? 8 : -8); }
    else if ((e.key === "Home" || e.key === "End") && inp.selectionStart === inp.selectionEnd && inp.selectionStart === (e.key === "Home" ? 0 : inp.value.length)){ e.preventDefault(); move(e.key === "Home" ? "home" : "end"); }
    else if (e.key === "Enter"){
      e.preventDefault(); if (e.repeat) return;
      const r = st.rows[st.sel];
      if ((e.metaKey || e.ctrlKey) && r && r.type === "artifact" && mode === "project") pick(r, "along");
      else if (e.shiftKey && r && (r.type === "artifact" || r.type === "session")) pick(r, "mention");
      else pick(r);
    } else if (e.key === "Backspace" && !inp.value && st.scope !== "all"){ e.preventDefault(); st.scope = "all"; st.sel = 0; st.more = {}; draw(); }
  }
  document.addEventListener("keydown", onDocKey, true);
  ul.addEventListener("mousemove", e => { const li = e.target.closest("[data-idx]"); if (li && +li.dataset.idx !== st.sel){ st.sel = +li.dataset.idx; draw(true); } });
  ul.addEventListener("mousedown", e => {
    if (e.button !== 0) return;
    const b = e.target.closest("[data-act]"), li = e.target.closest("[data-idx]"); if (!li) return;
    e.preventDefault(); e.stopPropagation();
    pick(st.rows[+li.dataset.idx], b ? b.dataset.act : undefined);
  });
  ov.querySelector(".scope").addEventListener("mousedown", e => { if (e.target.closest("button")){ e.preventDefault(); st.scope = "all"; st.sel = 0; draw(); inp.focus(); } });
  if (mode === "project"){
    const pc = ov.querySelector(".pchip");
    const setChip = n => { pc.innerHTML = `<span title="Searching in ${esc(n)}">${esc(n.length > 34 ? n.slice(0, 33) + "…" : n)}</span>`; };
    setChip((CS9.projectName && CS9.projectName(pid)) || "");
  }
  draw();
  try { st.data = await api("/api/palette", { org: S.org, project: pid || "" }); }
  catch (e){ st.data = { projects: [], sessions: [], artifacts: [] }; }
  if (mode === "project" && st.data.project && st.data.project.named !== false){ const pc = ov.querySelector(".pchip"); const n = st.data.project.name; pc.innerHTML = `<span title="Searching in ${esc(n)}">${esc(n.length > 34 ? n.slice(0, 33) + "…" : n)}</span>`; }
  if (document.body.contains(ov)) draw();
};
window.openPalette = q => CS9.palette(q);
document.addEventListener("keydown", e => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
  const k = e.key.toLowerCase();
  if (k === "k"){ e.preventDefault(); e.stopImmediatePropagation(); const o = document.querySelector(".cs9-palov"); if (o){ o.remove(); return; } CS9.palette(); }
  else if (k === "n" && !document.querySelector(".cs9-palov")){ e.preventDefault(); go("#/new"); }
}, true);
document.addEventListener("keydown", e => {
  if (e.metaKey && e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft") && S.root){ e.preventDefault(); palCycleTab(e.key === "ArrowRight" ? 1 : -1); }
});

// ---- step figures, drafts, lightbox, attachment chips, reply-figure actions (v1.1.0) ----
// Follows Claude Science's cell-images-inset / tool-chip / cell-image-lightbox rules.
(function(){
const MAX2 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>';
const IMGOFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="2" y2="22"/><path d="M10.41 10.41a2 2 0 1 1-2.83-2.83"/><line x1="13.5" x2="6" y1="13.5" y2="21"/><line x1="18" x2="21" y1="12" y2="15"/><path d="M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59"/><path d="M21 15V5a2 2 0 0 0-2-2H9"/></svg>';
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cellExt = ct => { const t = ((ct || "").split("/")[1] || "png").toLowerCase(); return t === "jpeg" ? "jpg" : (t.replace(/[^a-z0-9]/g, "") || "png"); };
function cellUrl(p, frame){
  if (p.url) return p.url;
  if (p.sha256) return `/api/cellimg?org=${encodeURIComponent(S.org)}&frame=${encodeURIComponent(frame || "")}&sha=${p.sha256}&ext=${cellExt(p.content_type)}`;
  if (p.path) return `/api/cellimg?org=${encodeURIComponent(S.org)}&path=${encodeURIComponent(p.path)}`;
  return null;
}
// Claude Science's xsn(): keep the extension and the last 7 characters whole, truncate the head
function midSplit(e){
  const t = e.lastIndexOf("."), n = t > 0 && t < e.length - 1, r = n ? e.slice(0, t) : e, s = n ? e.slice(t) : "";
  if (s.length > 14) return ["", e];
  const o = Math.min(7, 14 - s.length), i = Array.from(r);
  if (i.length <= o + 1) return ["", e];
  const l = i.slice(i.length - o).join("") + s;
  return [e.slice(0, e.length - l.length), l];
}
CS9.midSplit = midSplit;
// Claude Science's ion(): is this step showing an earlier draft of a figure redrawn later in the same prompt?
function earlier(list){
  const t = list.filter(p => !p.crop); if (!t.length) return null;
  let ord;
  for (const [i, p] of t.entries()){ const r = p.render; if (!r || r.n === r.of) return null; const o = `${r.n} of ${r.of}`; if (i === 0) ord = o; else if (ord !== o) ord = undefined; }
  return { filename: t.length === 1 ? t[0].filename : undefined, count: t.length, ordinal: ord };
}
const natStyle = (w, h, n) => { const r = h > n ? n / h : 1; return `display:block;width:${Math.max(1, Math.round(w * r))}px;max-width:100%;height:auto;max-height:${n}px;aspect-ratio:auto ${w} / ${h}`; };
function figHtml(p, i, fill, cls){
  if (!p.url) return naHtml(p, fill, cls);
  const nat = !fill && p.width && p.height ? natStyle(p.width, p.height, 300) : "";
  return `<button type="button" class="cf ${cls}" data-i="${i}" title="${E(p.filename)} — click to enlarge"><img src="${E(p.url)}" alt="${E(p.filename)}" decoding="async" class="${fill ? "fill" : (nat ? "" : "auto")}"${nat ? ` style="${nat}"` : ""}><span class="cap"><span class="fn">${E(p.filename)}</span>${MAX2}</span></button>`;
}
function naHtml(p, fill, cls){
  const nat = !fill && p.width && p.height ? (() => { const r = p.height > 300 ? 300 / p.height : 1; return `width:${Math.max(1, Math.round(p.width * r))}px;max-width:100%;max-height:300px;aspect-ratio:auto ${p.width} / ${p.height};height:auto`; })() : "";
  return `<div class="na ${fill ? "fill" : ""} ${cls || ""}" title="${E(p.filename)} — file no longer available"${nat ? ` style="${nat}"` : ""}>${IMGOFF}<span class="fn">${E(p.filename)}</span></div>`;
}
function card(imgs){
  const el = document.createElement("div"); el.className = "cs-cellins"; el._imgs = imgs;
  if (imgs.length === 1){ el.innerHTML = figHtml(imgs[0], 0, false, ""); }
  else {
    const cols = imgs.length <= 2 ? 2 : 3, shown = imgs.length > 6 ? imgs.slice(0, 5) : imgs, more = imgs.length - shown.length;
    const cls = p => (p.width && p.height && p.width / p.height > 2.2) ? "wide" : (cols === 2 ? "h170" : "h128");
    el.innerHTML = `<div class="g c${cols}">${shown.map((p, i) => figHtml(p, i, true, cls(p))).join("")}${more > 0 ? `<button type="button" class="more" data-i="${shown.length}">+${more} more</button>` : ""}</div>`;
  }
  el.querySelectorAll("img").forEach(img => {
    img.addEventListener("error", () => { const b = img.closest(".cf"); if (!b) return; const p = imgs[+b.dataset.i]; p.url = null;
      const fill = img.classList.contains("fill"); b.outerHTML = naHtml(p, fill, [...b.classList].filter(c => c !== "cf").join(" ")); }, { once: true });
    img.addEventListener("load", () => { const b = img.closest(".cf"); if (!b || !img.naturalHeight) return;
      if (img.classList.contains("fill") && img.naturalWidth / img.naturalHeight > 2.2 && !b.classList.contains("wide")){ b.classList.remove("h170", "h128"); b.classList.add("wide"); } }, { once: true });
  });
  return el;
}
function setLabel(st, imgs){
  const rm = st.querySelector(".rm"); if (!rm || st.classList.contains("fail")) return;
  if (st._out == null) st._out = rm.textContent;
  const ea = earlier(imgs);
  rm.classList.remove("mtf");
  if (ea){
    st.classList.add("draft");
    const tail = ea.ordinal ? `draft ${ea.ordinal}` : "earlier drafts";
    if (ea.filename){
      const [h, t] = midSplit(ea.filename);
      rm.classList.add("mtf"); rm.title = `${ea.filename} · ${tail}`;
      rm.innerHTML = `${h ? `<span class="mh" title="${E(ea.filename)}">${E(h)}</span>` : ""}<span class="${h ? "mt" : "mh"}">${E(t)}</span><span class="tl"> · ${E(tail)}</span>`;
    } else { rm.textContent = `${ea.count} figures · ${tail}`; rm.title = rm.textContent; }
    return;
  }
  st.classList.remove("draft");
  const n = imgs.length, f = `${n} figure${n === 1 ? "" : "s"}`;
  rm.textContent = st._out ? `${f} · ${st._out}` : f; rm.title = rm.textContent;
}
// list: Claude Science _cell_images entries for one tool call (or fallbacks with .url)
CS9.cellFigures = function(st, list, frame){
  if (!st || !list || !list.length) return;
  const imgs = list.map(p => ({ ...p, url: cellUrl(p, frame) }));
  const old = st.nextElementSibling; if (old && (old.classList.contains("cs-cellins") || old.classList.contains("sfig"))) old.remove();
  st.after(card(imgs));
  setLabel(st, imgs);
};
// ---- lightbox
CS9.lightbox = function(imgs, idx){
  document.querySelector(".cs-lb")?.remove();
  const prevFocus = document.activeElement;
  const ov = document.createElement("div"); ov.className = "cs-lb"; ov.tabIndex = -1; ov.dataset.testid = "cell-image-lightbox";
  const draw = () => {
    const p = imgs[idx], many = imgs.length > 1;
    ov.innerHTML = `${many ? `<div class="cnt">${idx + 1} / ${imgs.length}</div><button type="button" class="nav l" aria-label="Previous image">‹</button>` : ""}`
      + (p.url ? `<img src="${E(p.url)}" alt="${E(p.filename)}">` : `<div class="na">${IMGOFF}<span class="mono">${E(p.filename)}</span> — file no longer available</div>`)
      + `<div class="meta"><span class="mono">${E(p.filename)}</span>${p.url ? `<span>·</span><a class="open">${p.sha256 || p.vid ? "Open file ↗" : "Save file"}</a>` : ""}<span>·</span><span>esc to close</span></div>`
      + (many ? `<button type="button" class="nav r" aria-label="Next image">›</button>` : "");
    const im = ov.querySelector("img"); if (im) im.addEventListener("error", () => { p.url = null; draw(); }, { once: true });
  };
  const nav = d => { idx = (idx + d + imgs.length) % imgs.length; draw(); };
  const close = () => { document.removeEventListener("keydown", key, true); ov.remove(); try { prevFocus && prevFocus.focus({ preventScroll: true }); } catch (e) {} };
  const key = e => {
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.key === "Escape"){ stop(); close(); }
    else if (e.key === "ArrowRight"){ stop(); nav(1); }
    else if (e.key === "ArrowLeft"){ stop(); nav(-1); }
    else if (["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].includes(e.key)){ stop(); }
    else if (e.key === "Tab"){ stop(); const f = [...ov.querySelectorAll("button, a")]; if (!f.length) return; const c = f.indexOf(document.activeElement);
      (c === -1 ? f[e.shiftKey ? f.length - 1 : 0] : f[(c + (e.shiftKey ? -1 : 1) + f.length) % f.length]).focus(); }
  };
  ov.addEventListener("click", e => {
    const t = e.target;
    if (t.closest(".nav")){ e.stopPropagation(); nav(t.closest(".nav").classList.contains("l") ? -1 : 1); return; }
    if (t.closest("a.open")){ e.stopPropagation(); const p = imgs[idx]; close();
      if (p.vid && typeof openRailFile === "function") openRailFile(p.vid, p.filename); else if (typeof viewFile === "function") viewFile(p.url, p.filename, "image/"); return; }
    if (t.closest("img, .meta, .na")){ e.stopPropagation(); return; }
    close();
  });
  document.addEventListener("keydown", key, true);
  draw(); document.body.appendChild(ov); ov.focus();
};
document.addEventListener("click", e => {
  const b = e.target.closest(".cs-cellins .cf, .cs-cellins .more"); if (!b) return;
  e.stopPropagation(); e.preventDefault();
  const c = b.closest(".cs-cellins"); CS9.lightbox(c._imgs || [], +b.dataset.i || 0);
}, true);
// ---- figures in replies: hover actions beside the image (Add comment, Open fullscreen)
const _mdR = md;
md = function(text){
  return _mdR(text).replace(/<img ([^>]*?)>/g, (all, attrs) => {
    const src = (attrs.match(/src="([^"]+)"/) || [])[1] || ""; const vid = (src.match(/[?&]vid=([0-9a-f-]{36})/) || [])[1] || "";
    const alt = (attrs.match(/alt="([^"]*)"/) || [])[1] || "";
    return `<span class="cs-rimg"${vid ? ` data-vid="${vid}"` : ""} data-alt="${alt}"><span class="in">${all}<span class="acts"><button type="button" class="ra-c" aria-label="Add comment" title="Add comment">${aic("ChatAdd", 20)}</button><button type="button" class="ra-f" aria-label="Open fullscreen" title="Open fullscreen  ⌘-click">${aic("Expand", 20)}</button></span></span></span>`;
  });
};
function rimgItems(w){ const img = w.querySelector("img"); const vid = w.dataset.vid, i = vid && (S.vmap || {})[vid];
  return [{ url: img ? img.getAttribute("src") : null, filename: (i && i.filename) || w.dataset.alt || "image", vid }]; }
document.addEventListener("click", e => {
  const w = e.target.closest(".prose .cs-rimg"); if (!w) return;
  const btn = e.target.closest(".acts button");
  if (btn){ e.stopPropagation(); e.preventDefault();
    if (btn.classList.contains("ra-f")){ CS9.lightbox(rimgItems(w), 0); return; }
    const ta = document.querySelector("#sprompt"); if (!ta) return;
    const it = rimgItems(w)[0], ins = "@" + it.filename, pos = ta.selectionStart ?? ta.value.length;
    const pre = ta.value.slice(0, pos), lead = pre && !/\s$/.test(pre) ? " " : "";
    ta.value = pre + lead + ins + " " + ta.value.slice(pos); const np = (pre + lead + ins + " ").length; ta.setSelectionRange(np, np);
    if (it.vid){ S.refs = S.refs || []; S.refs.push({ ins, ref: ["art", it.vid] }); }
    if (typeof syncComposer === "function") syncComposer(); ta.focus(); return; }
  if (e.target.tagName === "IMG" && (e.metaKey || e.ctrlKey)){ e.stopPropagation(); e.preventDefault(); CS9.lightbox(rimgItems(w), 0); return; }
  if (e.target.tagName === "IMG" && w.dataset.vid && typeof openRailFile === "function"){ e.stopPropagation(); e.preventDefault(); openRailFile(w.dataset.vid, rimgItems(w)[0].filename); }
}, true);
// ---- attachment chips in the person's messages (opens the file beside the conversation)
document.addEventListener("click", e => {
  const c = e.target.closest(".ububble .ufile"); if (!c) return;
  e.stopPropagation(); e.preventDefault();
  if (c.dataset.vid && typeof openRailFile === "function") openRailFile(c.dataset.vid, c.dataset.name);
}, true);
CS9.ufileChip = a => `<span class="ufile" data-vid="${E(a.version_id || "")}" data-name="${E(a.filename || "")}" title="${E(a.filename || "")}"><span>${aic("File", 12)}<span class="n">${E(a.filename || "file")}</span></span></span>`;
})();

// ---- expanded step card, as Claude Science's tool detail (v1.1.0) ----
(function(){
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CARET = '<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.134 3.16a.5.5 0 0 1 .626-.088l.08.062 7 6.5a.5.5 0 0 1 .068.655l-.068.077-7 6.5a.5.5 0 1 1-.68-.732L12.767 10 6.16 3.866l-.067-.076a.5.5 0 0 1 .04-.63"/></svg>';
const caret = () => `<span class="car"><span class="b">${CARET}</span></span>`;
const LABEL = { powershell: "PowerShell", operon: "Repl" };
const toolLabel = n => LABEL[n] || String(n || "").split(/[_-]/).map(r => r && r[0].toUpperCase() + r.slice(1)).join(" ");
const HIDDEN = { save_artifacts: ["language"] };
const CODE_TOOLS = { bash: "command", powershell: "command", python: "code", r: "code", repl: "code", operon: "code", compute_provider: "code", code_execution: "code", Bash: "command" };
function argVal(v){
  const s = typeof v === "string" ? v : JSON.stringify(v, null, 2);
  if (s != null && s.length <= 200 && !s.includes("\n")) return `<span class="av">${E(s)}</span>`;
  const sum = Array.isArray(v) ? `${v.length} item${v.length === 1 ? "" : "s"}` : (v !== null && typeof v === "object") ? `${Object.keys(v).length} field${Object.keys(v).length === 1 ? "" : "s"}` : `${E((s || "").replace(/\s+/g, " ").slice(0, 64).trimEnd())}…`;
  return `<div class="ag"><button type="button" class="at" aria-expanded="false">${caret()}<span class="s">${sum}</span></button><div class="ab"><pre>${E(s || "")}</pre></div></div>`;
}
function outToggle(label, inner, open){
  return `<div class="xo${open ? " open" : ""}"><button type="button" class="xt" aria-expanded="${open ? "true" : "false"}" data-l="${E(label)}">${caret()}<span class="tx">${open ? "Hide" : "Show"} ${E(label)}</span></button><div class="xob"><div class="pt">${inner}</div></div></div>`;
}
function zb(run){
  const so = (run.stdout || "").trim().length > 0, se = (run.stderr || "").trim().length > 0, ar = run.artifacts && run.artifacts.length > 0, ex = run.exit_code !== 0;
  let h = `<div class="zb">`;
  if (ex || ar) h += `<div class="zr">${ex ? `<span class="zx">exited with code ${E(run.exit_code)}</span>` : ""}${ar ? `<span class="za">${run.artifacts.length} artifact${run.artifacts.length !== 1 ? "s" : ""} created</span>` : ""}</div>`;
  if (so) h += `<div><div class="zl">stdout</div><div class="xbox"><pre>${E(run.stdout)}</pre></div></div>`;
  if (se) h += `<div><div class="zl err">stderr</div><div class="xbox err"><pre>${E(run.stderr)}</pre></div></div>`;
  if (ar) h += `<div><div class="zl">artifacts</div><div class="zas">${run.artifacts.map(a => `<span title="${E(a.content_type)} (${((a.size_bytes || 0) / 1024).toFixed(1)} KB)">${E(a.filename)}</span>`).join("")}</div></div>`;
  if (!so && !se && !ar) h += `<p class="zn">No text output</p>`;
  return h + `</div>`;
}
function fmt(t){
  try { return JSON.stringify(JSON.parse(t), null, 2); } catch (e) {}
  try { return JSON.stringify(JSON.parse(t.replace(/\bNone\b/g, "null").replace(/\bTrue\b/g, "true").replace(/\bFalse\b/g, "false").replace(/'/g, '"')), null, 2); } catch (e) {}
  return t;
}
function inputHtml(b, m, bi){
  const lang = typeof langOf === "function" ? langOf(b.name) : "";
  const more = b.truncated && m && m.idx != null && !m.cc ? `<a class="full" data-idx="${m.idx}" data-b="${bi}">Show full input</a>` : "";
  if (b.code != null || CODE_TOOLS[b.name]){
    const env = b.env;
    return `<div class="xh"><span class="xl">${E(toolLabel(b.name))}</span>${env ? `<span class="xe"><span class="k">env</span><span class="v" title="${E(env)}">${E(env)}</span></span>` : ""}</div>`
      + `<div class="xcode"><pre><code data-lang="${E(lang)}" class="language-${E(lang)}">${E(b.code ?? "")}</code></pre></div>${more}`;
  }
  let obj = null; try { obj = JSON.parse(b.input); } catch (e) {}
  if (obj && typeof obj === "object" && !Array.isArray(obj)){
    const hide = new Set(HIDDEN[b.name] || []);
    const ent = Object.entries(obj).filter(([k]) => k !== "human_description" && !k.startsWith("_") && !hide.has(k));
    if (!ent.length) return more;
    return `<div class="xkv">${ent.map(([k, v]) => `<span class="k">${E(k)}</span>${argVal(v)}`).join("")}</div>${more}`;
  }
  return b.input ? `<div class="xbox"><pre>${E(b.input)}</pre></div>${more}` : more;
}
function resultHtml(r, m, bi){
  const more = r.truncated && m && m.idx != null && !m.cc ? `<a class="full" data-idx="${m.idx}" data-b="${bi}">Show full output${r.length ? ` (${Number(r.length).toLocaleString("en-US")} characters)` : ""}</a>` : "";
  const run = r.run;
  if (run){
    if (r.is_error || run.exit_code !== 0) return `<div class="xerrbox">${zb(run)}</div>${more}`;
    return outToggle("output", zb(run), false) + more;
  }
  const t = r.text || "";
  if (r.is_error) return `<div class="xbox err big"><pre>${E(t)}</pre></div>${more}`;
  if (/^(### |## )|\n(### |## )/.test(t)) return `<div class="xmd prose">${md(t)}</div>${more}`;
  return outToggle("output", `<div class="xbox big"><pre>${E(fmt(t))}</pre></div>`, false) + more;
}
CS9.xcard = function(st){
  const b = st._b; if (!b) return;
  const r = st._r, body = st.querySelector(".step-b"); if (!body) return;
  body.innerHTML = `<div class="xcard">${inputHtml(b, st._m, st._bi)}${r ? `<div class="xres">${resultHtml(r, st._rm, st._rbi)}</div>` : ""}</div>`;
  if (st.classList.contains("open") && typeof hl === "function") hl(st);
};
const _addStepC = addStep;
addStep = function(host, b, m, bi){
  _addStepC(host, b, m, bi);
  const st = [...host.querySelectorAll(`.step[data-tu="${CSS.escape(b.id || "")}"]`)].pop();
  if (st){ st._b = b; st._m = m; st._bi = bi; CS9.xcard(st); }
};
const _attachC = attachResult;
attachResult = function(host, r, m, bi){
  const st = _attachC(host, r, m, bi);
  if (st && st._b){ st._r = r; st._rm = m; st._rbi = bi; CS9.xcard(st); }
  return st;
};
document.addEventListener("click", e => {
  const t = e.target.closest(".xcard .xt, .xcard .at"); if (!t) return;
  e.stopPropagation(); e.preventDefault();
  const box = t.parentElement, open = !box.classList.contains("open");
  box.classList.toggle("open", open); t.setAttribute("aria-expanded", open ? "true" : "false");
  if (t.classList.contains("xt")) t.querySelector(".tx").textContent = `${open ? "Hide" : "Show"} ${t.dataset.l}`;
}, true);
})();
// "Show full input/output" inside the card: fetch the whole block and redraw the card
document.addEventListener("click", async e => {
  const a = e.target.closest(".xcard a.full"); if (!a) return;
  e.preventDefault(); e.stopPropagation();
  const st = a.closest(".step"); if (!st) return;
  a.textContent = "Loading…";
  try {
    const b = await api("/api/block", { org: S.org, id: S.frame, idx: a.dataset.idx, b: a.dataset.b });
    if (b.type === "tool_result") st._r = b; else if (b.type === "tool_use") st._b = { ...st._b, ...b };
    CS9.xcard(st);
  } catch (err) { a.textContent = "Could not load the full text"; }
}, true);

// ---- code highlighting as Claude Science draws it: Prism grammars, Claude Science's palette (v1.1.0) ----
// Tokenizer and grammars follow Prism (MIT, prismjs.com); colours follow Claude Science's code theme.
(function(){
function Token(type, content, alias, matched){ this.type = type; this.content = content; this.alias = alias; this.length = (matched || "").length | 0; }
function LL(){ const head = { value: null, prev: null, next: null }, tail = { value: null, prev: head, next: null }; head.next = tail; this.head = head; this.tail = tail; this.length = 0; }
function addAfter(list, node, value){ const next = node.next, n = { value, prev: node, next }; node.next = n; next.prev = n; list.length++; return n; }
function removeRange(list, node, count){ let next = node.next, i = 0; for (; i < count && next !== list.tail; i++) next = next.next; node.next = next; next.prev = node; list.length -= i; }
function toArray(list){ const a = []; let n = list.head.next; while (n !== list.tail){ a.push(n.value); n = n.next; } return a; }
function matchPattern(pattern, pos, text, lookbehind){
  pattern.lastIndex = pos; const m = pattern.exec(text);
  if (m && lookbehind && m[1]){ const l = m[1].length; m.index += l; m[0] = m[0].slice(l); }
  return m;
}
function matchGrammar(text, list, grammar, startNode, startPos, rematch){
  for (const token in grammar){
    if (!Object.prototype.hasOwnProperty.call(grammar, token) || !grammar[token]) continue;
    let patterns = grammar[token]; patterns = Array.isArray(patterns) ? patterns : [patterns];
    for (let j = 0; j < patterns.length; ++j){
      if (rematch && rematch.cause === token + "," + j) return;
      const po = patterns[j], inside = po.inside, lookbehind = !!po.lookbehind, greedy = !!po.greedy, alias = po.alias;
      if (greedy && !po.pattern.global){ const flags = po.pattern.toString().match(/[imsuy]*$/)[0]; po.pattern = RegExp(po.pattern.source, flags + "g"); }
      const pattern = po.pattern || po;
      for (let cur = startNode.next, pos = startPos; cur !== list.tail; pos += cur.value.length, cur = cur.next){
        if (rematch && pos >= rematch.reach) break;
        let str = cur.value;
        if (list.length > text.length) return;
        if (str instanceof Token) continue;
        let removeCount = 1, match;
        if (greedy){
          match = matchPattern(pattern, pos, text, lookbehind);
          if (!match || match.index >= text.length) break;
          const from = match.index, to = match.index + match[0].length;
          let p = pos; p += cur.value.length;
          while (from >= p){ cur = cur.next; p += cur.value.length; }
          p -= cur.value.length; pos = p;
          if (cur.value instanceof Token) continue;
          for (let k = cur; k !== list.tail && (p < to || typeof k.value === "string"); k = k.next){ removeCount++; p += k.value.length; }
          removeCount--;
          str = text.slice(pos, p); match.index -= pos;
        } else {
          match = matchPattern(pattern, 0, str, lookbehind);
          if (!match) continue;
        }
        const from = match.index, matchStr = match[0], before = str.slice(0, from), after = str.slice(from + matchStr.length);
        const reach = pos + str.length;
        if (rematch && reach > rematch.reach) rematch.reach = reach;
        let removeFrom = cur.prev;
        if (before){ removeFrom = addAfter(list, removeFrom, before); pos += before.length; }
        removeRange(list, removeFrom, removeCount);
        const wrapped = new Token(token, inside ? tokenize(matchStr, inside) : matchStr, alias, matchStr);
        cur = addAfter(list, removeFrom, wrapped);
        if (after) addAfter(list, cur, after);
        if (removeCount > 1){
          const nested = { cause: token + "," + j, reach };
          matchGrammar(text, list, grammar, cur.prev, pos, nested);
          if (rematch && nested.reach > rematch.reach) rematch.reach = nested.reach;
        }
      }
    }
  }
}
function tokenize(text, grammar){
  const rest = grammar.rest;
  if (rest){ for (const t in rest) grammar[t] = rest[t]; delete grammar.rest; }
  const list = new LL(); addAfter(list, list.head, text);
  matchGrammar(text, list, grammar, list.head, 0);
  return toArray(list);
}
const L = {};
// python
L.python = {
  "comment": { pattern: /(^|[^\\])#.*/, lookbehind: true, greedy: true },
  "string-interpolation": {
    pattern: /(?:f|fr|rf)(?:("""|''')[\s\S]*?\1|("|')(?:\\.|(?!\2)[^\\\r\n])*\2)/i, greedy: true,
    inside: {
      "interpolation": {
        pattern: /((?:^|[^{])(?:\{\{)*)\{(?!\{)(?:[^{}]|\{(?!\{)(?:[^{}]|\{(?!\{)(?:[^{}])+\})+\})+\}/, lookbehind: true,
        inside: { "format-spec": { pattern: /(:)[^:(){}]+(?=\}$)/, lookbehind: true }, "conversion-option": { pattern: /![sra](?=[:}]$)/, alias: "punctuation" }, rest: null }
      },
      "string": /[\s\S]+/
    }
  },
  "triple-quoted-string": { pattern: /(?:[rub]|br|rb)?("""|''')[\s\S]*?\1/i, greedy: true, alias: "string" },
  "string": { pattern: /(?:[rub]|br|rb)?("|')(?:\\.|(?!\1)[^\\\r\n])*\1/i, greedy: true },
  "function": { pattern: /((?:^|\s)def[ \t]+)[a-zA-Z_]\w*(?=\s*\()/g, lookbehind: true },
  "class-name": { pattern: /(\bclass\s+)\w+/i, lookbehind: true },
  "decorator": { pattern: /(^[\t ]*)@\w+(?:\.\w+)*/m, lookbehind: true, alias: ["annotation", "punctuation"], inside: { "punctuation": /\./ } },
  "keyword": /\b(?:_(?=\s*:)|and|as|assert|async|await|break|case|class|continue|def|del|elif|else|except|exec|finally|for|from|global|if|import|in|is|lambda|match|nonlocal|not|or|pass|print|raise|return|try|while|with|yield)\b/,
  "builtin": /\b(?:__import__|abs|all|any|apply|ascii|basestring|bin|bool|buffer|bytearray|bytes|callable|chr|classmethod|cmp|coerce|compile|complex|delattr|dict|dir|divmod|enumerate|eval|execfile|file|filter|float|format|frozenset|getattr|globals|hasattr|hash|help|hex|id|input|int|intern|isinstance|issubclass|iter|len|list|locals|long|map|max|memoryview|min|next|object|oct|open|ord|pow|property|range|raw_input|reduce|reload|repr|reversed|round|set|setattr|slice|sorted|staticmethod|str|sum|super|tuple|type|unichr|unicode|vars|xrange|zip)\b/,
  "boolean": /\b(?:False|None|True)\b/,
  "number": /\b0(?:b(?:_?[01])+|o(?:_?[0-7])+|x(?:_?[a-f0-9])+)\b|(?:\b\d+(?:_\d+)*(?:\.(?:\d+(?:_\d+)*)?)?|\B\.\d+(?:_\d+)*)(?:e[+-]?\d+(?:_\d+)*)?j?(?!\w)/i,
  "operator": /[-+%=]=?|!=|:=|\*\*?=?|\/\/?=?|<[<=>]?|>[=>]?|[&|^~]/,
  "punctuation": /[{}[\];(),.:]/
};
L.python["string-interpolation"].inside["interpolation"].inside.rest = L.python;
// R
L.r = {
  "comment": /#.*/,
  "string": { pattern: /(['"])(?:\\.|(?!\1)[^\\\r\n])*\1/, greedy: true },
  "percent-operator": { pattern: /%[^%\s]*%/, alias: "operator" },
  "boolean": /\b(?:FALSE|TRUE)\b/,
  "ellipsis": /\.\.(?:\.|\d+)/,
  "number": [/\b(?:Inf|NaN)\b/, /(?:\b0x[\dA-Fa-f]+(?:\.\d*)?|\b\d+(?:\.\d*)?|\B\.\d+)(?:[EePp][+-]?\d+)?[iL]?/],
  "keyword": /\b(?:NA|NA_character_|NA_complex_|NA_integer_|NA_real_|NULL|break|else|for|function|if|in|next|repeat|while)\b/,
  "operator": /->?>?|<(?:=|<?-)?|[>=!]=?|::?|&&?|\|\|?|[+*\/^$@~]/,
  "punctuation": /[(){}\[\],;]/
};
// bash
(function(){
  const envVars = "\\b(?:BASH|BASHOPTS|BASH_ALIASES|BASH_ARGC|BASH_ARGV|BASH_CMDS|BASH_COMPLETION_COMPAT_DIR|BASH_LINENO|BASH_REMATCH|BASH_SOURCE|BASH_VERSINFO|BASH_VERSION|COLORTERM|COLUMNS|COMP_WORDBREAKS|DBUS_SESSION_BUS_ADDRESS|DEFAULTS_PATH|DESKTOP_SESSION|DIRSTACK|DISPLAY|EUID|GDMSESSION|GDM_LANG|GNOME_KEYRING_CONTROL|GNOME_KEYRING_PID|GPG_AGENT_INFO|GROUPS|HISTCONTROL|HISTFILE|HISTFILESIZE|HISTSIZE|HOME|HOSTNAME|HOSTTYPE|IFS|INSTANCE|JOB|LANG|LANGUAGE|LC_ADDRESS|LC_ALL|LC_IDENTIFICATION|LC_MEASUREMENT|LC_MONETARY|LC_NAME|LC_NUMERIC|LC_PAPER|LC_TELEPHONE|LC_TIME|LESSCLOSE|LESSOPEN|LINES|LOGNAME|LS_COLORS|MACHTYPE|MAILCHECK|MANDATORY_PATH|NO_AT_BRIDGE|OLDPWD|OPTERR|OPTIND|ORBIT_SOCKETDIR|OSTYPE|PAPERSIZE|PATH|PIPESTATUS|PPID|PS1|PS2|PS3|PS4|PWD|RANDOM|REPLY|SECONDS|SELINUX_INIT|SESSION|SESSIONTYPE|SESSION_MANAGER|SHELL|SHELLOPTS|SHLVL|SSH_AUTH_SOCK|TERM|UID|UPSTART_EVENTS|UPSTART_INSTANCE|UPSTART_JOB|UPSTART_SESSION|USER|WINDOWID|XAUTHORITY|XDG_CONFIG_DIRS|XDG_CURRENT_DESKTOP|XDG_DATA_DIRS|XDG_GREETER_DATA_DIR|XDG_MENU_PREFIX|XDG_RUNTIME_DIR|XDG_SEAT|XDG_SEAT_PATH|XDG_SESSION_DESKTOP|XDG_SESSION_ID|XDG_SESSION_PATH|XDG_SESSION_TYPE|XDG_VTNR|XMODIFIERS)\\b";
  const commandAfterHeredoc = { pattern: /(^(["']?)\w+\2)[ \t]+\S.*/, lookbehind: true, alias: "punctuation", inside: null };
  const insideString = {
    "bash": commandAfterHeredoc,
    "environment": { pattern: RegExp("\\$" + envVars), alias: "constant" },
    "variable": [
      { pattern: /\$?\(\([\s\S]+?\)\)/, greedy: true, inside: {
        "variable": [{ pattern: /(^\$\(\([\s\S]+)\)\)/, lookbehind: true }, /^\$\(\(/],
        "number": /\b0x[\dA-Fa-f]+\b|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:[Ee]-?\d+)?/,
        "operator": /--|\+\+|\*\*=?|<<=?|>>=?|&&|\|\||[=!+\-*/%<>^&|]=?|[?~:]/,
        "punctuation": /\(\(?|\)\)?|,|;/ } },
      { pattern: /\$\((?:\([^)]+\)|[^()])+\)|`[^`]+`/, greedy: true, inside: { "variable": /^\$\(|^`|\)$|`$/ } },
      { pattern: /\$\{[^}]+\}/, greedy: true, inside: {
        "operator": /:[-=?+]?|[!\/]|##?|%%?|\^\^?|,,?/, "punctuation": /[\[\]]/,
        "environment": { pattern: RegExp("(\\{)" + envVars), lookbehind: true, alias: "constant" } } },
      /\$(?:\w+|[#?*!@$])/
    ],
    "entity": /\\(?:[abceEfnrtv\\"]|O?[0-7]{1,3}|U[0-9a-fA-F]{8}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{1,2})/
  };
  L.bash = {
    "shebang": { pattern: /^#!\s*\/.*/, alias: "important" },
    "comment": { pattern: /(^|[^"{\\$])#.*/, lookbehind: true },
    "function-name": [
      { pattern: /(\bfunction\s+)[\w-]+(?=(?:\s*\(?:\s*\))?\s*\{)/, lookbehind: true, alias: "function" },
      { pattern: /\b[\w-]+(?=\s*\(\s*\)\s*\{)/, alias: "function" }
    ],
    "for-or-select": { pattern: /(\b(?:for|select)\s+)\w+(?=\s+in\s)/, alias: "variable", lookbehind: true },
    "assign-left": { pattern: /(^|[\s;|&]|[<>]\()\w+(?:\.\w+)*(?=\+?=)/, inside: { "environment": { pattern: RegExp("(^|[\\s;|&]|[<>]\\()" + envVars), lookbehind: true, alias: "constant" } }, alias: "variable", lookbehind: true },
    "parameter": { pattern: /(^|\s)-{1,2}(?:\w+:[+-]?)?\w+(?:\.\w+)*(?=[=\s]|$)/, alias: "variable", lookbehind: true },
    "string": [
      { pattern: /((?:^|[^<])<<-?\s*)(\w+)\s[\s\S]*?(?:\r?\n|\r)\2/, lookbehind: true, greedy: true, inside: insideString },
      { pattern: /((?:^|[^<])<<-?\s*)(["'])(\w+)\2\s[\s\S]*?(?:\r?\n|\r)\3/, lookbehind: true, greedy: true, inside: { "bash": commandAfterHeredoc } },
      { pattern: /(^|[^\\](?:\\\\)*)"(?:\\[\s\S]|\$\([^)]+\)|\$(?!\()|`[^`]+`|[^"\\`$])*"/, lookbehind: true, greedy: true, inside: insideString },
      { pattern: /(^|[^$\\])'[^']*'/, lookbehind: true, greedy: true },
      { pattern: /\$'(?:[^'\\]|\\[\s\S])*'/, greedy: true, inside: { "entity": insideString.entity } }
    ],
    "environment": { pattern: RegExp("\\$?" + envVars), alias: "constant" },
    "variable": insideString.variable,
    "function": { pattern: /(^|[\s;|&]|[<>]\()(?:add|apropos|apt|apt-cache|apt-get|aptitude|aspell|automysqlbackup|awk|basename|bash|bc|bconsole|bg|bzip2|cal|cargo|cat|cfdisk|chgrp|chkconfig|chmod|chown|chroot|cksum|clear|cmp|column|comm|composer|cp|cron|crontab|csplit|curl|cut|date|dc|dd|ddrescue|debootstrap|df|diff|diff3|dig|dir|dircolors|dirname|dirs|dmesg|docker|docker-compose|du|egrep|eject|env|ethtool|expand|expect|expr|fdformat|fdisk|fg|fgrep|file|find|fmt|fold|format|free|fsck|ftp|fuser|gawk|git|gparted|grep|groupadd|groupdel|groupmod|groups|grub-mkconfig|gzip|halt|head|hg|history|host|hostname|htop|iconv|id|ifconfig|ifdown|ifup|import|install|ip|java|jobs|join|kill|killall|less|link|ln|locate|logname|logrotate|look|lpc|lpr|lprint|lprintd|lprintq|lprm|ls|lsof|lynx|make|man|mc|mdadm|mkconfig|mkdir|mke2fs|mkfifo|mkfs|mkisofs|mknod|mkswap|mmv|more|most|mount|mtools|mtr|mutt|mv|nano|nc|netstat|nice|nl|node|nohup|notify-send|npm|nslookup|op|open|parted|passwd|paste|pathchk|ping|pkill|pnpm|podman|podman-compose|popd|pr|printcap|printenv|ps|pushd|pv|quota|quotacheck|quotactl|ram|rar|rcp|reboot|remsync|rename|renice|rev|rm|rmdir|rpm|rsync|scp|screen|sdiff|sed|sendmail|seq|service|sftp|sh|shellcheck|shuf|shutdown|sleep|slocate|sort|split|ssh|stat|strace|su|sudo|sum|suspend|swapon|sync|sysctl|tac|tail|tar|tee|time|timeout|top|touch|tr|traceroute|tsort|tty|umount|uname|unexpand|uniq|units|unrar|unshar|unzip|update-grub|uptime|useradd|userdel|usermod|users|uudecode|uuencode|v|vcpkg|vdir|vi|vim|virsh|vmstat|wait|watch|wc|wget|whereis|which|who|whoami|write|xargs|xdg-open|yarn|yes|zenity|zip|zsh|zypper)(?=$|[)\s;|&])/, lookbehind: true },
    "keyword": { pattern: /(^|[\s;|&]|[<>]\()(?:case|do|done|elif|else|esac|fi|for|function|if|in|select|then|until|while)(?=$|[)\s;|&])/, lookbehind: true },
    "builtin": { pattern: /(^|[\s;|&]|[<>]\()(?:\.|:|alias|bind|break|builtin|caller|cd|command|continue|declare|echo|enable|eval|exec|exit|export|getopts|hash|help|let|local|logout|mapfile|printf|pwd|read|readarray|readonly|return|set|shift|shopt|source|test|times|trap|type|typeset|ulimit|umask|unalias|unset)(?=$|[)\s;|&])/, lookbehind: true, alias: "class-name" },
    "boolean": { pattern: /(^|[\s;|&]|[<>]\()(?:false|true)(?=$|[)\s;|&])/, lookbehind: true },
    "file-descriptor": { pattern: /\B&\d\b/, alias: "important" },
    "operator": { pattern: /\d?<>|>\||\+=|=[=~]?|!=?|<<[<-]?|[&\d]?>>|\d[<>]&?|[<>][&=]?|&[>&]?|\|[&|]?/, inside: { "file-descriptor": { pattern: /^\d/, alias: "important" } } },
    "punctuation": /\$?\(\(?|\)\)?|\.\.|[{}[\];\\]/,
    "number": { pattern: /(^|\s)(?:[1-9]\d*|0)(?:[.,]\d+)?\b/, lookbehind: true }
  };
  commandAfterHeredoc.inside = L.bash;
  const copy = ["comment","function-name","for-or-select","assign-left","parameter","string","environment","function","keyword","builtin","boolean","file-descriptor","operator","punctuation","number"];
  const inside = insideString.variable[1].inside;
  for (const k of copy) inside[k] = L.bash[k];
})();
L.json = {
  "property": { pattern: /(^|[^\\])"(?:\\.|[^\\"\r\n])*"(?=\s*:)/, lookbehind: true, greedy: true },
  "string": { pattern: /(^|[^\\])"(?:\\.|[^\\"\r\n])*"(?!\s*:)/, lookbehind: true, greedy: true },
  "comment": { pattern: /\/\/.*|\/\*[\s\S]*?(?:\*\/|$)/, greedy: true },
  "number": /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/i,
  "punctuation": /[{}[\],]/,
  "operator": /:/,
  "boolean": /\b(?:false|true)\b/,
  "null": { pattern: /\bnull\b/, alias: "keyword" }
};
const ALIAS = { py: "python", python3: "python", ipython: "python", R: "r", sh: "bash", shell: "bash", zsh: "bash", console: "bash", bash: "bash", python: "python", r: "r", json: "json" };
// Claude Science's theme: later classes win, as react-syntax-highlighter merges them in order
const ST = {
  comment: "c", prolog: "c", doctype: "c", cdata: "c", punctuation: "c", string: "s", char: "s", "attr-value": "s", inserted: "s", regex: "s",
  boolean: "n", number: "n", url: "n", constant: "v", symbol: "v", property: "v", variable: "v", "attr-name": "v",
  keyword: "k", operator: "k", important: "k!", deleted: "k", entity: "k", function: "f", builtin: "f", decorator: "f", "function-variable": "f",
  tag: "t", selector: "t", "class-name": "t", namespace: "o", bold: "b", italic: "i"
};
const VAR = { c: "--hl-comment", s: "--hl-string", n: "--hl-number", v: "--hl-variable", k: "--hl-keyword", f: "--hl-func", t: "--hl-cls" };
const E = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
function styleOf(classes){
  let color = null, bold = false, italic = false, op = null;
  for (const c of classes){ const k = ST[c]; if (!k) continue;
    if (k === "b") bold = true; else if (k === "i") italic = true; else if (k === "o") op = ".7";
    else if (k === "k!"){ color = VAR.k; bold = true; } else color = VAR[k]; }
  let s = ""; if (color) s += `color:var(${color});`; if (bold) s += "font-weight:bold;"; if (italic) s += "font-style:italic;"; if (op) s += `opacity:${op};`;
  return s;
}
function render(t){
  if (typeof t === "string") return E(t);
  if (Array.isArray(t)) return t.map(render).join("");
  const al = t.alias ? (Array.isArray(t.alias) ? t.alias : [t.alias]) : [];
  const st = styleOf([t.type, ...al]);
  return `<span class="token ${t.type}${al.length ? " " + al.join(" ") : ""}"${st ? ` style="${st}"` : ""}>${render(t.content)}</span>`;
}
CS9.highlight = function(code, lang){
  const g = L[ALIAS[lang] || ALIAS[String(lang || "").toLowerCase()]];
  if (!g || code.length > 512 * 1024) return null;
  try { return render(tokenize(code, g)); } catch (e) { return null; }
};
// highlight code in a container the way Claude Science does; other languages stay plain, in the theme's text colour
const _hlPrev = typeof hl === "function" ? hl : null;
hl = function(el){
  if (!el) return;
  el.querySelectorAll("pre code").forEach(c => {
    if (c.dataset.cshl) return;
    const lang = c.dataset.lang || ((c.className.match(/language-([\w+-]+)/) || [])[1]) || "";
    const html = CS9.highlight(c.textContent, lang);
    c.dataset.cshl = "1"; c.classList.add("cs-code");
    if (html != null) c.innerHTML = html;
    else if (lang && window.hljs){ try { hljs.highlightElement(c); } catch (e) {} }
  });
};
})();

// ---- "Edit content" in the file viewer (v1.1.0) ----
// Claude Science saves an edit as a new version. Its records stay read-only here, so an edit is saved
// as a copy in this app's outputs/edited folder and the original file is left as it was.
(function(){
const EDITABLE = /\.(md|markdown|txt|text|csv|tsv|json|py|r|sh|bash|zsh|yaml|yml|toml|tex|bib|html?|css|js|ts|sql|log|ini|cfg|conf)$/i;
const PEN = '<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.728 2.88a1.5 1.5 0 0 1 1.946-.847l2.792 1.1a1.5 1.5 0 0 1 .845 1.945l-3.92 9.953a1.5 1.5 0 0 1-.452.615l-.088.066-3.143 2.186a.75.75 0 0 1-1.135-.362l-.026-.095-.81-3.742a1.5 1.5 0 0 1 .071-.867zm-2.99 10.319a.5.5 0 0 0-.023.288l.73 3.376 2.835-1.971.058-.047a.5.5 0 0 0 .122-.18l2.637-6.698-3.721-1.466zm4.57-10.236a.5.5 0 0 0-.65.283L9.743 5.57l3.722 1.467.917-2.327a.5.5 0 0 0-.283-.648z"/></svg>';
CS9.viewerEdit = function(el, vid, info){
  if (info.content_type === "application/x-plan" || !EDITABLE.test(info.filename || "")) return;
  const bar = el.querySelector(".vbar"); if (!bar || bar.querySelector(".vedit")) return;
  const first = bar.querySelector(".ibtn");
  const b = document.createElement("button"); b.type = "button"; b.className = "ibtn vedit"; b.title = "Edit content"; b.setAttribute("aria-label", "Edit"); b.innerHTML = PEN;
  first ? bar.insertBefore(b, first) : bar.appendChild(b);
  b.onclick = async ev => {
    ev.stopPropagation();
    const pv = el.querySelector("#vprev"); if (!pv) return;
    let text = ""; try { text = await (await fetch(artUrl(vid))).text(); } catch (e) { return; }
    const keep = [...bar.children].filter(c => c.style.display !== "none");
    keep.forEach(c => { if (!c.classList.contains("vstep")) c.dataset.hid = "1", c.style.display = "none"; });
    const err = document.createElement("span"); err.className = "verr";
    const cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "vtxtbtn"; cancel.textContent = "Cancel";
    const save = document.createElement("button"); save.type = "button"; save.className = "vtxtbtn primary"; save.textContent = "Save copy";
    save.title = "Saves an edited copy in this app's outputs; the Claude Science file is not changed";
    bar.append(err, cancel, save);
    const old = pv.innerHTML; const ta = document.createElement("textarea"); ta.className = "vedit-ta"; ta.value = text; ta.spellcheck = false;
    pv.innerHTML = ""; pv.appendChild(ta); ta.focus();
    const done = () => { err.remove(); cancel.remove(); save.remove(); bar.querySelectorAll("[data-hid]").forEach(c => { c.style.display = ""; delete c.dataset.hid; }); pv.innerHTML = old; };
    cancel.onclick = done;
    ta.onkeydown = e => { if (e.key === "Escape"){ e.preventDefault(); done(); } if ((e.metaKey || e.ctrlKey) && e.key === "s"){ e.preventDefault(); save.click(); } };
    save.onclick = async () => {
      save.disabled = true; err.textContent = "";
      try {
        const r = await apost("/api/save_copy", { name: info.filename, text: ta.value });
        if (!r || !r.ok) throw new Error((r && r.error) || "could not save");
        done(); if (typeof toast === "function") toast(`Saved a copy to ${r.rel}. The Claude Science file is unchanged.`);
      } catch (e) { err.textContent = String(e.message || e); save.disabled = false; }
    };
  };
};
})();
// tab strip edge fades, as Claude Science
(function(){
  const strip = document.getElementById("railtabs"); if (!strip) return;
  const row = strip.parentElement; if (!row) return;
  const l = document.createElement("div"), r = document.createElement("div"); l.className = "tfade l"; r.className = "tfade r"; row.append(l, r);
  const upd = () => { const max = strip.scrollWidth - strip.clientWidth; l.classList.toggle("on", strip.scrollLeft > 1); r.classList.toggle("on", max - strip.scrollLeft > 1); };
  strip.addEventListener("scroll", upd, { passive: true }); new MutationObserver(upd).observe(strip, { childList: true }); window.addEventListener("resize", upd); setTimeout(upd, 300);
})();
// small notice at the bottom of the window
if (typeof window.toast !== "function") window.toast = function(msg, ms){
  const t = document.createElement("div"); t.className = "cs-toast"; t.textContent = msg; document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("on")); setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 250); }, ms || 4200);
};

/* ================================================================ Files pane (artifact library), built as Claude Science builds it:
   project-wide, grouped Pinned / Your uploads / one group per session, 5-column cards, virtualized rows. */
(function(){
const LIB = window.LIB = { org: null, proj: null, data: null, sel: {kind: "artifacts"}, q: "", collapsed: new Set(), showAll: false,
  flat: [], tops: [], total: 0, win: [-1, -1], thumbs: new Map(), host: null };
const ROW_H = 188, HEAD_H = 36, LIST_H = 40;

/* ---- Claude Science's time formats (Pke / Lke) */
function pke(t){
  if (!t || !isFinite(t) || t <= 0) return "";
  const n = Math.floor((Date.now() - t) / 6e4); if (n < 1) return "now"; if (n < 60) return n + "m";
  const r = Math.floor(n / 60); if (r < 24) return r + "h";
  const s = Math.floor(r / 24); if (s < 7) return s + "d";
  const o = Math.floor(s / 7); if (o < 5) return o + "w";
  const i = Math.floor(s / 30);
  return i < 12 ? i + "mo" : new Date(t).toLocaleDateString(undefined, {month: "short", year: "2-digit"});
}
function lke(t){ const x = pke(t); return x === "" ? "" : x === "now" ? "just now" : /^\d+(?:m|h|d|w|mo)$/.test(x) ? x + " ago" : x; }
window.csPke = pke; window.csLke = lke;
// the app's short ages follow Claude Science too (weeks, then months, then "Mon 'YY")
window.csAge = ms => pke(ms);

/* ---- kinds (Claude Science's bm / x2 / typeGroups) */
const STRUCT = [".pdb", ".cif", ".mmcif", ".pdb.gz", ".cif.gz", ".ent"], MOL = [".sdf", ".mol", ".mol2", ".smi", ".smiles", ".xyz"], MSA = [".a3m", ".sto", ".aln", ".clustal", ".stockholm"];
const IMG_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|tiff?)$/i;
function kindOf(ct, fn){
  const f = (fn || "").toLowerCase(); ct = (ct || "").toLowerCase();
  if (f === "plan.json" || (f.startsWith("plan_") && f.endsWith(".json"))) return "plan";
  if (ct === "application/x-ipynb+json" || f.endsWith(".ipynb")) return "notebook";
  if (STRUCT.some(x => f.endsWith(x))) return "structure";
  if (MSA.some(x => f.endsWith(x))) return "msa";
  if (MOL.some(x => f.endsWith(x))) return "molecule";
  if (f.endsWith(".tex") || f.endsWith(".latex")) return "latex";
  if (ct.startsWith("image/") || IMG_EXT.test(f)) return "image";
  if (ct === "video/mp4" || ct === "video/webm" || /\.(mp4|webm)$/.test(f)) return "video";
  if (ct === "application/pdf" || f.endsWith(".pdf")) return "pdf";
  if (ct === "text/csv" || ct === "text/tab-separated-values" || f.endsWith(".csv") || f.endsWith(".tsv")) return "csv";
  if (f.endsWith(".parquet")) return "parquet";
  if (/\.(xlsx|xls|ods)$/.test(f) || ct.includes("spreadsheet") || ct.includes("ms-excel")) return "spreadsheet";
  if (ct === "text/markdown" || f.endsWith(".md") || f.endsWith(".markdown")) return "markdown";
  if (f.endsWith(".docx") || ct.includes("wordprocessingml")) return "docx";
  if (ct === "text/html" || f.endsWith(".html")) return "html";
  if (ct.startsWith("text/") || ct === "application/json") return "text";
  if (/\.(py|r|sh|js|ts|json|ya?ml|txt|log|toml|sql|c|cpp|h|go|rs|rb|java|css)$/.test(f)) return "text";
  return "unsupported";
}
function typeGroup(it){
  if (it.upload) return 5;
  const k = kindOf(it.ct, it.fn);
  if (k === "image") return 0;
  if (k === "structure" || k === "molecule" || k === "msa") return 1;
  if (k === "csv" || k === "spreadsheet" || k === "parquet") return 2;
  if (["markdown", "docx", "pdf", "latex", "plan", "html", "notebook"].includes(k)) return 3;
  return 4;
}
function iconKind(ct, fn){ // x2 → procedural icon name
  const n = (ct || "").toLowerCase(), r = ((fn || "").toLowerCase().split(".").pop()) || "";
  if (n.includes("csv") || n.includes("tsv") || n.includes("spreadsheet") || n.includes("ms-excel") || n.includes("parquet") || ["csv", "tsv", "xlsx", "xls", "ods", "parquet"].includes(r)) return "Spreadsheet";
  if (n.includes("json") || n.includes("python") || n.includes("javascript") || ["py", "js", "ts", "json", "r", "sh", "yaml", "yml"].includes(r)) return "Code";
  if (n.includes("graphml") || r === "graphml" || r === "gml") return "File";
  if (["fasta", "fa", "fas", "fna", "faa", "ffn", "frn"].includes(r) || n.includes("alignment")) return "DNA";
  if (r === "h5" || r === "anndata" || n.includes("expression")) return "Chart";
  return "File";
}

/* ---- middle-truncated file name (C4 / xsn) */
function splitName(e){
  const t = e.lastIndexOf("."), has = t > 0 && t < e.length - 1, stem = has ? e.slice(0, t) : e, ext = has ? e.slice(t) : "";
  if (ext.length > 14) return ["", e];
  const o = Math.min(7, 14 - ext.length), ch = Array.from(stem);
  if (ch.length <= o + 1) return ["", e];
  const tail = ch.slice(ch.length - o).join("") + ext;
  return [e.slice(0, e.length - tail.length), tail];
}
function nameHTML(fn){
  const [h, t] = splitName(fn || "");
  return `<span class="lc-mt" title="${esc(fn)}">${h ? `<span class="tr">${esc(h)}</span>` : ""}<span class="${h ? "sh" : "tr"}">${esc(t)}</span></span>`;
}

/* ---- data */
async function loadLib(){
  const pid = S.meta && S.meta.project_id;
  if (!pid){ LIB.data = {items: [], hidden: [], sessions: {}}; LIB.proj = null; return; }
  if (LIB.data && LIB.proj === pid && LIB.org === S.org && Date.now() - (LIB.at || 0) < 15000) return;
  const r = await api("/api/library", {org: S.org, project: pid});
  const F = r.fields; const map = a => { const o = {}; F.forEach((k, i) => o[k] = a[i]); return {id: o.id, vid: o.vid, fn: o.filename, ct: o.content_type, size: o.size, created: o.created, root: o.root, upload: !!o.upload, prio: o.priority, agent: o.agent, vnum: o.vnum}; };
  LIB.data = {items: r.items.map(map), hidden: r.hidden.map(map), sessions: r.sessions};
  LIB.proj = pid; LIB.org = S.org; LIB.at = Date.now();
}
window.LIB_RESET = () => { LIB.at = 0; };
function sessTitle(id, short){
  const s = LIB.data.sessions[id]; if (!s) return "Deleted session";
  const nm = (s[0] || "").trim();
  return nm && nm !== "Untitled session" ? nm : (short ? `Untitled · ${id.slice(0, 8)}` : `Untitled session · ${id.slice(0, 8)}`);
}
const sortKey = () => "csv.libsort." + (LIB.proj || "");
const getSort = () => { const v = localStorage.getItem(sortKey()); return v === "recent" || v === "name" ? v : "created"; };
const getLayout = () => localStorage.getItem("csv.liblayout") === "list" ? "list" : "grid";
const SORTS = [["created", "Newest first"], ["recent", "Recently viewed"], ["name", "Name A–Z"]];
function views(){ try { return JSON.parse(localStorage.getItem("csv.libviews") || "{}"); } catch (e) { return {}; } }
function noteView(id){ const v = views(); v[id] = Date.now(); const ks = Object.keys(v); if (ks.length > 3000) ks.sort((a, b) => v[a] - v[b]).slice(0, ks.length - 3000).forEach(k => delete v[k]); localStorage.setItem("csv.libviews", JSON.stringify(v)); }

function buildGroups(){
  const d = LIB.data, sel = LIB.sel, q = LIB.q.trim().toLowerCase();
  let base = sel.kind === "hidden" ? d.hidden : d.items;
  if (sel.kind === "uploads") base = base.filter(a => a.upload);
  if (sel.kind === "artifacts" && sel.sessionId) base = base.filter(a => a.root === sel.sessionId);
  const byCreated = (a, b) => (b.created || 0) - (a.created || 0);
  if (q){
    const g = base.filter(a => a.fn.toLowerCase().includes(q)).sort(byCreated);
    return g.length ? [{sid: "_results", label: "Results", items: g, latest: Math.max(...g.map(a => a.created || 0))}] : [];
  }
  const groups = new Map();
  for (const a of base){ const k = a.prio === "user_starred" ? "_starred" : a.upload ? "_uploads" : (a.root || "_loose"); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(a); }
  const sort = getSort(), v = sort === "recent" ? views() : null;
  const cmp = sort === "recent" ? ((a, b) => ((v[b.id] || 0) - (v[a.id] || 0)) || byCreated(a, b))
    : sort === "name" ? ((a, b) => a.fn.localeCompare(b.fn, undefined, {sensitivity: "base", numeric: true}) || byCreated(a, b))
    : ((a, b) => (typeGroup(a) - typeGroup(b)) || byCreated(a, b));
  const out = [];
  for (const [k, items] of groups){
    items.sort(cmp);
    out.push({sid: k, label: k === "_starred" ? "Pinned" : k === "_uploads" ? "Your uploads" : k === "_loose" ? "Unfiled" : sessTitle(k), items,
      latest: items.reduce((m, a) => Math.max(m, a.created || 0), 0)});
  }
  const rank = s => s === "_starred" ? 0 : s === "_uploads" ? 1 : 2;
  out.sort((a, b) => rank(a.sid) - rank(b.sid) || b.latest - a.latest);
  return out;
}
/* columns follow the pane width (5 when there is room, as in Claude Science; fewer when the pane is narrow) */
function libCols(){
  const sc = $("#libsc"), w = sc ? sc.clientWidth : 0;
  return LIB.cols = w ? Math.max(2, Math.min(5, Math.floor((w - 32 + 12) / (150 + 12)))) : (LIB.cols || 5);
}
function flatten(groups){
  const grid = getLayout() === "grid", flat = [], tops = []; let y = 0;
  for (const g of groups){
    flat.push({t: "h", g}); tops.push(y); y += HEAD_H;
    const collapsed = g.sid !== "_results" && LIB.collapsed.has(g.sid);
    if (collapsed) continue;
    if (grid){ const n = libCols(); for (let i = 0; i < g.items.length; i += n){ flat.push({t: "r", g, items: g.items.slice(i, i + n)}); tops.push(y); y += ROW_H; } }
    else for (const a of g.items){ flat.push({t: "l", g, items: [a]}); tops.push(y); y += LIST_H; }
  }
  LIB.flat = flat; LIB.tops = tops; LIB.total = y; LIB.groups = groups;
}

/* ---- rendering */
function scopeInfo(){
  const s = LIB.sel;
  if (s.kind === "uploads") return ["Attachment", "Your uploads"];
  if (s.kind === "hidden") return ["EyeSlash", "Hidden"];
  if (s.kind === "host") return s.path ? ["Folder", s.path.replace(/^.*[/\\]/, "") || s.path] : [s.name === "local" ? "Computer" : "CommandLine", s.name === "local" ? (LIB.computer || "This computer") : s.name];
  if (s.sessionId) return ["Folder", sessTitle(s.sessionId, true)];
  return ["Artifacts", "Artifacts"];
}
function isOpen(a){ return (RAIL.panels || []).includes("f:" + a.vid) || (RAIL.panels || []).includes("f:" + a.id); }
function cardHTML(a, idx){
  const th = LIB.thumbs.get(a.vid);
  return `<div class="lc-g"><button type="button" class="lc${isOpen(a) ? " open" : ""}" data-li="${idx}">
      <div class="lc-pv" data-th="${a.vid}">${th != null ? th : ""}</div>
      <div class="lc-ft"><div class="lc-nm">${a.prio === "user_starred" ? aic("PinFilled", 12, {cls: "pin"}) : ""}${nameHTML(a.fn)}</div><div class="lc-ag">${esc(lke(a.created))}${a.agent ? " · " + esc(agentLabel(a.agent)) : ""}</div></div>
    </button><div class="lc-acts">${actBtns(a, idx)}</div></div>`;
}
function actBtns(a, idx){
  return `<button type="button" class="la" data-act="full" data-li="${idx}" aria-label="Open ${esc(a.fn)} fullscreen" title="Open fullscreen">${aic("Expand", 16)}</button>`
    + `<button type="button" class="la" data-act="dl" data-li="${idx}" aria-label="Download ${esc(a.fn)}" title="Download">${aic("Download", 16)}</button>`
    + `<button type="button" class="la" data-act="more" data-li="${idx}" aria-label="More actions for ${esc(a.fn)}" title="More actions">${aic("DotsVertical", 16)}</button>`;
}
function agentLabel(n){ const s = String(n || ""); if (!s) return ""; const u = s.toUpperCase(); const M = {OPERON: "Claude Science", REVIEWER: "Reviewer", AUDITOR: "Reviewer"};
  return M[u] || s.split(/[_\s-]+/).filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" "); }
function rowHTML(a, idx){
  const k = kindOf(a.ct, a.fn);
  const ico = k === "parquet" ? "Database" : /\.(fasta|fa|fas|fna|faa|ffn|frn)$/i.test(a.fn) ? "DNA" : (k === "text" && /\.(py|r|sh|js|ts|go|rs|rb|sql|java|c|cpp|css)$/i.test(a.fn)) ? "Code" : iconKind(a.ct, a.fn);
  return `<div class="lr-g"><button type="button" class="lr${isOpen(a) ? " open" : ""}" data-li="${idx}"><span class="lr-ic">${aic(ico, 16)}</span>
    <span class="lr-nm">${a.prio === "user_starred" ? aic("PinFilled", 12, {cls: "pin"}) : ""}${nameHTML(a.fn)}</span><span class="lr-ag">${esc(lke(a.created))}</span></button><div class="lc-acts lr-acts">${actBtns(a, idx)}</div></div>`;
}
function headHTML(g){
  const col = g.sid !== "_results", closed = col && LIB.collapsed.has(g.sid);
  const cnt = `<span class="lg-n">${g.items.length.toLocaleString()}${g.latest ? " · " + esc(lke(g.latest)) : ""}</span>`;
  const lab = `<span class="lg-l fade-o">${esc(g.label)}</span>`;
  const menu = !g.sid.startsWith("_") && LIB.data.sessions[g.sid] ? `<button type="button" class="lg-m" data-gm="${esc(g.sid)}" aria-label="Actions for session ${esc(g.label)}">${aic("DotsVertical", 16)}</button>` : "";
  if (!col) return `<div class="lg-row nc">${lab}${cnt}</div>`;
  return `<div class="lg-row${menu ? " hm" : ""}"><button type="button" class="lg-b" data-gt="${esc(g.sid)}" aria-expanded="${!closed}"><span class="lg-c${closed ? "" : " open"}">${aic("CaretRight", 12)}</span>${lab}${cnt}</button>${menu}</div>`;
}
function renderWindow(force){
  const sc = $("#libsc"), inn = $("#libin"); if (!sc || !inn) return;
  const top = sc.scrollTop - 400, bot = sc.scrollTop + sc.clientHeight + 400;
  const tops = LIB.tops; let lo = 0, hi = tops.length - 1, first = 0;
  while (lo <= hi){ const m = (lo + hi) >> 1; if (tops[m] <= top){ first = m; lo = m + 1; } else hi = m - 1; }
  let last = first; while (last < tops.length - 1 && tops[last + 1] < bot) last++;
  if (!force && LIB.win[0] === first && LIB.win[1] === last) return;
  LIB.win = [first, last];
  let h = "";
  for (let i = first; i <= last && i < LIB.flat.length; i++){
    const it = LIB.flat[i];
    if (it.t === "h") h += headHTML(it.g);
    else if (it.t === "r") h += `<div class="lgrid" style="grid-template-columns:repeat(${LIB.cols || 5},minmax(0,1fr))">${it.items.map((a, j) => cardHTML(a, i * 8 + j)).join("")}</div>`;
    else h += `<div class="llist">${rowHTML(it.items[0], i * 8)}</div>`;
  }
  inn.style.height = LIB.total + "px";
  const w = $("#libwin"); w.style.transform = `translateY(${tops[first] || 0}px)`; w.innerHTML = h;
  fillThumbs(w);
}
function itemAt(li){ const it = LIB.flat[Math.floor(li / 8)]; return it && it.items ? it.items[li % 8] : null; }

/* ---- thumbnails (what Claude Science draws per kind) */
const PENDING = new Map();
function fillThumbs(root){
  root.querySelectorAll(".lc-pv[data-th]").forEach(el => {
    const vid = el.dataset.th; if (LIB.thumbs.has(vid)) { if (!el.innerHTML) el.innerHTML = LIB.thumbs.get(vid); return; }
    const a = itemAt(+el.closest(".lc-g").querySelector(".lc").dataset.li); if (!a) return;
    thumbFor(a).then(html => { LIB.thumbs.set(vid, html); document.querySelectorAll(`.lc-pv[data-th="${vid}"]`).forEach(x => { x.innerHTML = html; hookThumb(x); }); });
  });
}
function hookThumb(x){
  x.querySelectorAll("img[data-fb]").forEach(img => img.onerror = () => { const html = iconThumb(img.dataset.fb); LIB.thumbs.set(x.dataset.th, html); x.innerHTML = html; });
}
function iconThumb(name){ return `<div class="lt-ic">${aic(name, 28)}</div>`; }
const imgUrl = vid => `/api/thumbimg?org=${encodeURIComponent(S.org)}&vid=${encodeURIComponent(vid)}&w=400`;
function thumbFor(a){
  if (PENDING.has(a.vid)) return PENDING.get(a.vid);
  const k = kindOf(a.ct, a.fn), fb = iconKind(a.ct, a.fn);
  let p;
  if (a.local) p = Promise.resolve(k === "image" ? `<img class="lt-img" loading="lazy" decoding="async" draggable="false" data-fb="${fb}" src="${a.url}">` : iconThumb(fb));
  else if (k === "image") p = Promise.resolve(`<img class="lt-img" loading="lazy" decoding="async" draggable="false" data-fb="${fb}" src="${imgUrl(a.vid)}" alt="">`);
  else if (k === "pdf") p = Promise.resolve(`<div class="lt-pdf"><img loading="lazy" decoding="async" draggable="false" data-fb="${fb}" src="${imgUrl(a.vid)}" alt=""></div>`);
  else if (["csv", "docx", "markdown", "html", "text"].includes(k) && !(k === "csv" && !a.size)) p = api("/api/libthumb", {org: S.org, vid: a.vid}).then(r => renderThumb(r, fb)).catch(() => iconThumb(fb));
  else p = Promise.resolve(iconThumb(k === "parquet" ? "Database" : fb));
  PENDING.set(a.vid, p); return p;
}
CS9.thumbFor = a => thumbFor(a); CS9.hookThumb = x => hookThumb(x);
const plural = (n, w) => `${Number(n).toLocaleString()} ${w}${n === 1 ? "" : "s"}`;
function renderThumb(r, fb){
  if (!r || r.kind === "icon") return iconThumb(r && r.icon || fb);
  if (r.kind === "table"){
    const vis = r.colCount <= 5 ? r.colCount : 4, more = Math.max(0, r.colCount - vis);
    return `<div class="lt-tab"><div class="h">${r.est ? "~" : ""}${plural(r.rows, "row")} · ${plural(r.colCount, "column")}</div><div class="cs">${
      r.cols.slice(0, vis).map(([n, t]) => `<div class="c"><span class="t">${esc(t)}</span><span class="n">${esc(n)}</span></div>`).join("")}${more > 0 ? `<div class="more">+${more} more</div>` : ""}</div></div>`;
  }
  if (r.kind === "docx"){
    let h = "", inUl = false;
    for (const b of r.blocks){
      const inner = esc(b.x); // Claude Science's docx preview drops run formatting
      if (b.t === "li"){ if (!inUl){ h += "<ul>"; inUl = true; } h += `<li>${inner}</li>`; continue; }
      if (inUl){ h += "</ul>"; inUl = false; }
      if (b.t === "table") h += `<table>${b.rows.map((row, i) => `<tr>${row.map(c => i === 0 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
      else h += `<${b.t}>${inner}</${b.t}>`;
    }
    if (inUl) h += "</ul>";
    return `<div class="lt-sc"><div class="lt-in lt-docx">${h}</div></div>`;
  }
  if (r.kind === "markdown"){
    let t = r.text || ""; const fences = (t.match(/^ {0,3}(`{3,}|~{3,})/gm) || []).length; if (fences % 2) t += "\n```\n";
    let h = ""; try { h = window.marked ? marked.parse(t, {gfm: true, breaks: true}) : esc(t); } catch (e) { h = esc(t); }
    if (window.DOMPurify) h = DOMPurify.sanitize(h, {FORBID_TAGS: ["img", "input", "button", "iframe", "video", "audio", "script", "style"]});
    h = h.replace(/<a\b[^>]*>/g, "<span>").replace(/<\/a>/g, "</span>");
    return `<div class="lt-sc"><div class="lt-in lt-md">${h}</div></div>`;
  }
  if (r.kind === "html"){
    let t = r.text || ""; const lt = t.lastIndexOf("<"); if (lt !== -1 && t.indexOf(">", lt) === -1) t = t.slice(0, lt);
    const csp = `<!DOCTYPE html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; frame-src 'none'"></head>`;
    return `<div class="lt-html"><div class="lt-hi"><iframe sandbox="" scrolling="no" tabindex="-1" title="HTML artifact thumbnail (static, non-interactive)" srcdoc="${esc(csp + t)}"></iframe></div></div>`;
  }
  if (r.kind === "code"){
    const code = (CS9.highlight ? CS9.highlight(r.text || "", r.lang) : esc(r.text || ""));
    return `<div class="lt-sc"><div class="lt-in lt-code"><pre><code class="font-mono">${code}</code></pre></div></div>`;
  }
  return iconThumb(fb);
}

/* ---- shell */
function shell(){
  const host = $("#railinfo"); host.className = "rail-b lib"; host.id = "railinfo";
  const [ic, label] = scopeInfo(), grid = getLayout() === "grid", searching = !!LIB.q.trim(), hostView = LIB.sel.kind === "host";
  const showMore = LIB.sel.kind === "artifacts" && !searching;
  host.innerHTML = `<div class="lib-hd"><button type="button" class="cs-b2 lib-src" id="libsrc" aria-haspopup="menu">${aic(ic, 20, {cls: "lead"})}<span class="lab">${esc(label)}</span>${aic("CaretDown", 12, {cls: "car"})}</button>
      <button type="button" class="lib-ib" id="libexp" aria-label="Expand files" title="Expand files">${aic("Expand", 20)}</button></div>
    ${hostView ? "" : `<div class="lib-tb"><label class="lib-q">${aic("Search", 16)}<input id="libq" placeholder="Search artifacts…" aria-label="Search artifacts" autocomplete="off" value="${esc(LIB.q)}"></label>
      <div class="lib-rt">${searching ? "" : `<button type="button" class="cs-b2 lib-sort" id="libsort" aria-label="Sort artifacts: ${esc(SORTS.find(s => s[0] === getSort())[1])}"><span class="in">${esc(SORTS.find(s => s[0] === getSort())[1])}${aic("CaretDown", 12, {cls: "car"})}</span></button>`}
        <div class="lib-seg" role="radiogroup" aria-label="Library layout"><span role="radio" aria-checked="${grid}" aria-label="Grid" data-lay="grid" class="${grid ? "on" : ""}">${aic("Grid", 20)}</span><span role="radio" aria-checked="${!grid}" aria-label="List" data-lay="list" class="${grid ? "" : "on"}">${aic("ListBullet", 20)}</span></div>
        ${showMore ? `<button type="button" class="lib-ib" id="libmore" aria-label="Library actions">${aic("DotsVertical", 20)}</button>` : ""}</div></div>`}
    <div class="lib-sc" id="libsc"><div class="lib-in" id="libin"><div class="lib-win" id="libwin"></div></div></div>`;
  $("#libsrc").onclick = e => scopeMenu(e.currentTarget);
  $("#libexp").onclick = () => go("#/files");
  const q = $("#libq");
  if (q){
    q.oninput = () => { LIB.q = q.value; const pos = q.selectionStart; draw(true); const q2 = $("#libq"); q2.focus(); q2.setSelectionRange(pos, pos); };
    q.onkeydown = e => { if (e.key === "Escape" && q.value){ e.stopPropagation(); q.value = ""; LIB.q = ""; draw(true); $("#libq").focus(); } };
  }
  $("#libsort") && ($("#libsort").onclick = e => {
    const h = `<div class="lbl">Sort by</div>` + SORTS.map(([k, t]) => `<div class="mi" data-k="${k}"><span class="sp1">${esc(t)}</span>${k === getSort() ? `<span class="chk">${aic("Check", 20)}</span>` : ""}</div>`).join("");
    csMenuOpen(e.currentTarget, h, {align: "right", cls: "libmenu", onClick: k => { localStorage.setItem(sortKey(), k); draw(true); }});
  });
  host.querySelectorAll("[data-lay]").forEach(b => b.onclick = () => { localStorage.setItem("csv.liblayout", b.dataset.lay); draw(true); });
  $("#libmore") && ($("#libmore").onclick = e => csMenuOpen(e.currentTarget, `<div class="mi" data-k="dl">${aic("Download", 20)}<span class="sp1">Download artifacts…</span></div>`, {align: "right", cls: "libmenu",
    onClick: () => { if (LIB.sel.sessionId) location.href = `/api/artzip?org=${S.org}&id=${LIB.sel.sessionId}`; else downloadProject(LIB.proj); }}));
  const sc = $("#libsc");
  sc.onscroll = () => renderWindow(false);
  sc.onclick = onClick;
  sc.oncontextmenu = e => { const c = e.target.closest(".lc,.lr"); if (!c) return; e.preventDefault(); const a = itemAt(+c.dataset.li); a && artMenu(c, a, {x: e.clientX, y: e.clientY}); };
}
function onClick(e){
  const gt = e.target.closest("[data-gt]");
  if (gt){ const s = gt.dataset.gt; LIB.collapsed.has(s) ? LIB.collapsed.delete(s) : LIB.collapsed.add(s); flatten(LIB.groups); renderWindow(true); return; }
  const gm = e.target.closest("[data-gm]");
  if (gm){ const sid = gm.dataset.gm; csMenuOpen(gm, `<div class="mi" data-k="dl">${aic("Download", 20)}<span class="sp1">Download artifacts…</span></div>`, {align: "right", cls: "libmenu", onClick: () => { location.href = `/api/artzip?org=${S.org}&id=${sid}`; }}); return; }
  const act = e.target.closest("[data-act]");
  if (act){ const a = itemAt(+act.dataset.li); if (!a) return; e.stopPropagation();
    if (act.dataset.act === "full") return openFull(a);
    if (act.dataset.act === "dl") return download(a);
    if (act.dataset.act === "more") return artMenu(act, a);
  }
  const c = e.target.closest(".lc,.lr"); if (!c) return;
  const a = itemAt(+c.dataset.li); if (!a) return;
  if (e.metaKey || e.ctrlKey) return openFull(a);
  openItem(a);
}
function openItem(a){
  if (a.local) return viewFile(a.url, a.fn, a.ct || "");
  noteView(a.id); openRailFile(a.vid, a.fn);
}
function openFull(a){ if (a.local) return viewFile(a.url, a.fn, a.ct || ""); noteView(a.id); viewFile(artUrl(a.vid), a.fn, a.ct || ""); }
function download(a){ const x = document.createElement("a"); x.href = a.local ? a.url : artUrl(a.vid); x.download = a.fn; document.body.appendChild(x); x.click(); x.remove(); }

/* ---- the artifact context menu (Claude Science's file menu; pin and delete are kept in this app) */
function artMenu(anchor, a, at){
  const many = a.vnum > 1;
  const h = `<div class="am-h">${aic("Artifacts", 16)}<span class="nm">${esc(a.fn)}</span></div><div class="am-s">${a.local ? "Claude Code output" : `Artifact${many ? ` · v${a.vnum} of ${a.vnum}` : ""}`}</div><div class="sep"></div>
    <div class="mi" data-k="open">${aic("Eye", 16)}<span class="sp1">Open</span></div>
    <div class="mi" data-k="full">${aic("Artifacts", 16)}<span class="sp1">Open fullscreen</span></div>
    <div class="mi" data-k="copy">${aic("Link", 16)}<span class="sp1">Copy path</span></div>
    <div class="sep"></div><div class="lbl">History</div>
    ${a.local ? "" : a.prio === "user_starred" ? `<div class="mi" data-k="unpin">${aic("PinSlash", 16)}<span class="sp1">Unpin</span></div>` : `<div class="mi" data-k="pin">${aic("Pin", 16)}<span class="sp1">Pin</span></div>`}
    ${a.local ? "" : `<div class="mi" data-k="prov">${aic("GitFork", 16)}<span class="sp1">Provenance</span></div>
    <div class="mi" data-k="ctx">${aic("ChatSimple", 16)}<span class="sp1">View in context</span></div>
    ${many ? `<div class="mi" data-k="ver">${aic("Clock", 16)}<span class="sp1">Versions</span><span class="r">‹ ${a.vnum}/${a.vnum} ›</span></div>` : ""}`}
    <div class="sep"></div>
    <div class="mi" data-k="dl">${aic("Download", 16)}<span class="sp1">Download</span>${aic("CaretRight", 16, {cls: "r"})}</div>
    <div class="mi danger" data-k="del">${aic("Trash", 16)}<span class="sp1">${a.local ? "Move to Trash" : "Delete"}</span></div>`;
  const m = csMenuOpen(anchor, h, {align: "right", cls: "libmenu amenu", onClick: async k => {
    if (k === "open") return openItem(a);
    if (k === "full") return openFull(a);
    if (k === "dl") return download(a);
    if (k === "pin" || k === "unpin"){
      const r = await apost("/api/art_edit", {org: S.org, artifact_id: a.id, pinned: k === "pin", hidden: false}).catch(e => ({error: String(e && e.message || e)}));
      if (!r || !r.ok) return toast((r && r.error) || "Couldn't save");
      refreshFiles9(); return toast(k === "pin" ? "Pinned" : "Unpinned");
    }
    if (k === "del") return deleteArt(a);
    if (k === "copy"){
      let p = a.local ? a.path : "";
      if (!a.local){ try { const i = await api("/api/artifact_info", {org: S.org, vid: a.vid}); p = i.path || i.file_path || ""; } catch (e) {} }
      navigator.clipboard.writeText(p || a.fn); toast("Copied " + (p ? "path" : "name")); return;
    }
    if (k === "prov" || k === "ver"){ openItem(a); if (k === "prov") setTimeout(() => { const d = $("#railinfo details.card"); if (d){ d.classList.add("show"); d.open = true; d.scrollIntoView({behavior: "smooth"}); } }, 900); return; }
    if (k === "ctx"){ if (a.root && a.root !== S.root) go("#/s/" + a.root); else toast("Created in this session"); }
  }});
  if (at && m){ const r = m.getBoundingClientRect(); m.style.left = Math.min(at.x, innerWidth - r.width - 8) + "px"; m.style.top = Math.min(at.y, innerHeight - r.height - 8) + "px"; }
}
window.csArtMenu = artMenu;
// redraw wherever the files are showing: the Files page and the right-hand Files tab
function refreshFiles9(){
  LIB.at = 0;
  if (document.getElementById("libsc")) { try { draw(true); } catch (x) {} }
  try { if (typeof RAIL !== "undefined" && RAIL.tab === "files" && RAIL_RENDER.files) RAIL_RENDER.files(); } catch (x) {}
}
// Delete: a Claude Science file leaves this app's Files (its record isn't touched; Files → Show hidden brings it back);
// a file Claude Code made here goes to the macOS Trash (drag it back out to restore it)
function deleteArt(a){
  const body = a.local ? `“${esc(a.fn)}” is moved to the Trash. To restore it, drag it back out of the Trash.`
    : `“${esc(a.fn)}” is removed from this app's Files and closed here. Your Claude Science records aren't changed, so you can bring it back from Files → Show hidden.`;
  const d = dialog(a.local ? "Move to Trash?" : `Delete ${a.fn}?`, `<div class="cs9-fval" style="color:var(--cs-t2)">${body}</div>
    <div class="cs9-dfoot"><button class="cs9-btn" data-no>Cancel</button><button class="cs9-btn danger" data-yes>${a.local ? "Move to Trash" : "Delete"}</button></div>`, {width: 448});
  d.querySelector("[data-no]").onclick = () => d.remove();
  const y = d.querySelector("[data-yes]");
  y.onclick = async () => {
    y.disabled = true;
    const r = await (a.local ? apost("/api/output_trash", {path: a.path}) : apost("/api/art_edit", {org: S.org, artifact_id: a.id, deleted: true, pinned: false})).catch(e => ({error: String(e && e.message || e)}));
    if (!r || r.error || r.ok === false){ y.disabled = false; return toast((r && r.error) || "Couldn't delete"); }
    d.remove();
    try { if (typeof RAIL !== "undefined") { const k = "f:" + a.vid; if (RAIL.panels && RAIL.panels.includes(k)) closeRailTab(k); } } catch (x) {}
    refreshFiles9(); toast(a.local ? "Moved to Trash" : "Deleted from this app");
  };
}

/* ---- the scope menu (Artifacts / This computer / Remote) */
async function scopeMenu(btn){
  const d = LIB.data, items = d.items, s = LIB.sel;
  const counts = new Map(); for (const a of items) if (!a.upload && a.root) counts.set(a.root, (counts.get(a.root) || 0) + 1);
  const sess = Object.entries(d.sessions).filter(([id]) => counts.has(id)).sort((a, b) => b[1][1] - a[1][1]).map(([id]) => ({id, title: sessTitle(id, true), count: counts.get(id)}));
  const uploads = items.filter(a => a.upload).length;
  const chk = on => `<span class="ck">${on ? aic("Check", 20) : ""}</span>`;
  const row = (k, ico, label, hint, on, desc, trail) => `<div class="mi${desc ? " two" : ""}" data-k="${esc(k)}"><span class="ic">${aic(ico, 20)}</span>${desc ? `<span class="tw"><span class="t">${esc(label)}</span><span class="d">${esc(desc)}</span></span>` : `<span class="t">${esc(label)}</span>`}<span class="tr">${trail || ""}${chk(on)}${hint != null ? `<span class="hn">${esc(String(hint))}</span>` : ""}</span></div>`;
  const forced = s.kind === "artifacts" && s.sessionId && sess.findIndex(o => o.id === s.sessionId) >= 5, all = LIB.showAll || forced;
  let h = `<div class="lbl">Artifacts</div>` + row("all", "Artifacts", "All artifacts", items.length, s.kind === "artifacts" && !s.sessionId);
  if (uploads) h += row("up", "Attachment", "Your uploads", uploads, s.kind === "uploads");
  h += (all ? sess : sess.slice(0, 5)).map(o => row("s:" + o.id, "Folder", o.title, o.count, s.kind === "artifacts" && s.sessionId === o.id)).join("");
  if (sess.length > 5 && !forced) h += `<div class="mi muted" data-k="more"><span class="t">${all ? "Show fewer" : `Show all ${sess.length} sessions`}</span></div>`;
  if (d.hidden.length) h += row("hid", "EyeSlash", "Hidden", d.hidden.length, s.kind === "hidden");
  let hr = LIB.hostroots; if (!hr){ try { hr = LIB.hostroots = await api("/api/hostroots", {org: S.org}); LIB.computer = hr.computer; } catch (e) { hr = {roots: []}; } }
  h += `<div class="sep"></div><div class="lbl">This computer</div>` + row("h:local", "Computer", hr.computer || "This computer", null, s.kind === "host" && s.name === "local" && !s.path);
  const roots = hr.roots.map((r, i) => [r, i]).sort((a, b) => (a[0].path.length - b[0].path.length) || (a[1] - b[1])).map(x => x[0]);
  h += roots.map(r => row("hp:" + r.path, "Folder", r.path.replace(/^.*[/\\]/, "") || r.path, null, s.kind === "host" && s.path === r.path, r.path,
    `<span class="gm"><span class="rw">${esc(r.mode || "rw")}</span><span class="ov" data-fov="${esc(r.path)}" data-fmode="${esc(r.mode || "rw")}" role="button" aria-label="Folder options">${aic("DotsHorizontal", 16)}</span></span>`)).join("");
  h += `<div class="mi" data-k="addfolder">${aic("Add", 20)}<span class="t">Add folder…</span></div>`;
  const cl = (typeof clusterName === "function" && clusterName()) || "";
  if (cl) h += `<div class="sep"></div><div class="lbl">Remote</div>` + row("h:" + cl, "CommandLine", cl, null, s.kind === "host" && s.name === cl && !s.path, null, `<span class="dot"></span>`);
  const menu = csMenuOpen(btn, h, {cls: "libmenu scopemenu", width: 320, onClick: k => {
    if (k === "more"){ LIB.showAll = !LIB.showAll; setTimeout(() => scopeMenu(btn), 0); return; }
    if (k === "addfolder"){ addFolder9(btn); return; }
    if (k === "all") LIB.sel = {kind: "artifacts"};
    else if (k === "up") LIB.sel = {kind: "uploads"};
    else if (k === "hid") LIB.sel = {kind: "hidden"};
    else if (k.startsWith("s:")) LIB.sel = {kind: "artifacts", sessionId: k.slice(2)};
    else if (k === "h:local") LIB.sel = {kind: "host", name: "local"};
    else if (k.startsWith("hp:")) LIB.sel = {kind: "host", name: "local", path: k.slice(3)};
    else if (k.startsWith("h:")) LIB.sel = {kind: "host", name: k.slice(2)};
    LIB.q = ""; draw(true);
  }});
  if (menu){ const b = btn.getBoundingClientRect(), top = Math.round(b.bottom + 4);
    menu.style.top = top + "px"; menu.style.left = Math.max(8, Math.min(b.left, innerWidth - 328)) + "px"; menu.style.maxHeight = (innerHeight - top - 5) + "px";
    // ⋯ on a folder: read-write / read-only / remove (kept in this app)
    menu.addEventListener("click", e => {
      const o = e.target.closest("[data-fov]"); if (!o) return;
      e.preventDefault(); e.stopPropagation();
      const path = o.dataset.fov, mode = o.dataset.fmode;
      const hh = `<div class="mi" data-k="rw">${(mode === "rw" ? aic("Check", 16) : '<span style="display:inline-block;width:16px"></span>')}<span class="sp1">Read and write</span></div>
        <div class="mi" data-k="r">${(mode === "r" ? aic("Check", 16) : '<span style="display:inline-block;width:16px"></span>')}<span class="sp1">Read only</span></div><div class="sep"></div>
        <div class="mi danger" data-k="rm">${aic("Trash", 16)}<span class="sp1">Remove</span></div>`;
      csMenuOpen(o, hh, {align: "right", width: 180, onClick: async k => {
        const r = await apost("/api/folder_edit", k === "rm" ? {path, remove: true} : {path, mode: k}).catch(err => ({error: String(err && err.message || err)}));
        if (r && r.error) return toast(r.error);
        LIB.hostroots = null; toast(k === "rm" ? "Removed. Claude can no longer use this folder" : k === "r" ? "Read only" : "Read and write");
        if (k === "rm" && LIB.sel && LIB.sel.path === path) LIB.sel = {kind: "host", name: "local"};
        draw(true);
      }});
    }, true);
  }
}
async function addFolder9(btn){
  toast("Choose a folder in the window that opens");
  const r = await apost("/api/folder_add", {}).catch(err => ({error: String(err && err.message || err)}));
  if (!r || r.cancelled) return;
  if (r.error) return toast(r.error);
  LIB.hostroots = null; LIB.sel = {kind: "host", name: "local", path: r.path}; LIB.q = ""; draw(true);
  toast("Claude can now use " + r.path.replace(/^.*\//, ""));
}

/* ---- This computer / Remote: a read-only folder browser */
async function drawHost(){
  const sc = $("#libsc"); const s = LIB.sel;
  if (s.name !== "local"){
    sc.innerHTML = `<div class="lib-empty"><b>${esc(s.name)}</b><span>Remote files are listed by Claude when it works on the cluster. Ask in the session, for example “list my scratch folder”.</span></div>`; return;
  }
  if (!s.path){
    const hr = LIB.hostroots || await api("/api/hostroots", {org: S.org});
    sc.innerHTML = `<div class="hl">${hr.roots.map(r => `<button type="button" class="lr hdir" data-p="${esc(r.path)}"><span class="lr-ic">${aic("Folder", 16)}</span><span class="lr-nm"><span class="lc-mt"><span class="tr">${esc(r.path.replace(/^.*[/\\]/, ""))}</span></span></span><span class="lr-ag">${esc(r.mode)}</span></button>`).join("")}</div>`;
  } else {
    sc.innerHTML = `<div class="lib-empty"><span class="spin"></span></div>`;
    const r = await api("/api/hostls", {org: S.org, path: s.path});
    if (r.error){ sc.innerHTML = `<div class="lib-empty">${esc(r.error)}</div>`; return; }
    const root = (LIB.hostroots && LIB.hostroots.roots || []).find(x => s.path === x.path || s.path.startsWith(x.path + "/"));
    const up = root && s.path !== root.path ? `<button type="button" class="lr hdir" data-p="${esc(s.path.replace(/\/[^/]+$/, ""))}"><span class="lr-ic">${aic("ArrowLeft", 16)}</span><span class="lr-nm">..</span><span class="lr-ag"></span></button>` : "";
    sc.innerHTML = `<div class="hl">${up}${r.entries.map(e => `<button type="button" class="lr ${e.dir ? "hdir" : "hfile"}" data-p="${esc(r.path + "/" + e.name)}"><span class="lr-ic">${aic(e.dir ? "Folder" : iconKind("", e.name), 16)}</span><span class="lr-nm">${nameHTML(e.name)}</span><span class="lr-ag">${e.dir ? "" : esc(lke(e.mtime))}</span></button>`).join("")}${r.entries.length ? "" : `<div class="lib-empty">Empty folder</div>`}</div>`;
  }
  sc.querySelectorAll(".hdir").forEach(b => b.onclick = () => { LIB.sel = {kind: "host", name: "local", path: b.dataset.p}; draw(true); });
  sc.querySelectorAll(".hfile").forEach(b => b.onclick = () => { const p = b.dataset.p; viewFile(`/api/hostfile?org=${encodeURIComponent(S.org)}&path=${encodeURIComponent(p)}`, p.replace(/^.*\//, ""), ""); });
}

/* ---- local (Claude Code) outputs join the library as their own group */
async function localItems(){
  // the files this conversation's Claude Code runs wrote to outputs/ (a new session has none yet)
  const key = S.meta ? (S.meta.local ? S.meta.id : S.root) : null;
  if (!key) return [];
  const fs = await api("/api/outputs_for", {key}).catch(() => []);
  return fs.map(f => ({id: "L:" + f.path, vid: "L:" + f.path, fn: f.path.split("/").pop(), ct: "", size: f.size || 0, created: (f.mtime || 0) * (f.mtime > 1e12 ? 1 : 1000), root: "_local", upload: false, prio: "", agent: "", vnum: 1,
    local: true, path: f.path, url: "/files/" + f.path.split("/").map(encodeURIComponent).join("/")}));
}

async function draw(keepScroll){
  const sc0 = $("#libsc"), y = keepScroll && sc0 ? sc0.scrollTop : 0;
  shell();
  if (LIB.sel.kind === "host") return drawHost();
  let groups = buildGroups();
  if (LIB.local && LIB.local.length && LIB.sel.kind === "artifacts" && !LIB.sel.sessionId && !LIB.q.trim()){
    const li = LIB.local.slice().sort((a, b) => b.created - a.created);
    groups.unshift({sid: "_localout", label: "Claude Code outputs", items: li, latest: li.length ? li[0].created : 0});
  }
  const sc = $("#libsc");
  if (!groups.length){ sc.innerHTML = `<div class="lib-empty">${LIB.q.trim() || LIB.sel.kind !== "artifacts" || LIB.sel.sessionId ? "No artifacts match" : "No artifacts yet"}</div>`; return; }
  flatten(groups); LIB.win = [-1, -1];
  sc.scrollTop = y; renderWindow(true);
}
LIB.draw = draw;

const _prevFiles = RAIL_RENDER.files;
RAIL_RENDER.files = async function(){
  const host = $("#railinfo");
  host.className = "rail-b lib"; host.innerHTML = `<div class="lib-empty"><span class="spin"></span></div>`;
  try {
    await loadLib();
    LIB.local = await localItems();
  } catch (e) { host.innerHTML = `<div class="lib-empty">Could not load files: ${esc(String(e && e.message || e))}</div>`; return; }
  if (RAIL.tab !== "files") return;
  if (LIB.sel.kind === "artifacts" && LIB.sel.sessionId && LIB.data && !LIB.data.sessions[LIB.sel.sessionId]) LIB.sel = {kind: "artifacts"};
  draw(false);
};
// leaving the Files tab restores the normal pane class
const _railTab = window.railTab;
if (typeof _railTab === "function") window.railTab = function(k){ const h = $("#railinfo"); if (h && k !== "files") h.classList.remove("lib"); return _railTab.apply(this, arguments); };
const libRO = new ResizeObserver(() => {
  const sc = $("#libsc"); if (!sc) return;
  if (!libRO.seen.has(sc)){ libRO.seen.add(sc); libRO.observe(sc); }
  const was = LIB.cols; if (LIB.groups && getLayout() === "grid" && libCols() !== was){ flatten(LIB.groups); LIB.win = [-1, -1]; }
  renderWindow(true);
});
libRO.seen = new WeakSet(); libRO.observe(document.body);
new MutationObserver(() => { const sc = $("#libsc"); if (sc && !libRO.seen.has(sc)){ libRO.seen.add(sc); libRO.observe(sc); } }).observe(document.body, {childList: true, subtree: true});
})();

/* ---- sidebar Files / Compute rows light up while their right-pane tab is showing (as in Claude Science) */
function syncNav9(){
  const rail = document.getElementById("rail");
  const vis = !!rail && getComputedStyle(rail).display !== "none" && rail.getBoundingClientRect().width > 0;
  document.querySelectorAll("[data-nav9]").forEach(a => a.classList.toggle("on", !!(S.root && vis && RAIL.tab === a.dataset.nav9)));
}
CS9.syncNav = syncNav9;
{ const _rt = window.railTab; if (typeof _rt === "function") window.railTab = function(){ const r = _rt.apply(this, arguments); setTimeout(syncNav9, 0); return r; }; }
{ const _sr = window.setRail; if (typeof _sr === "function") window.setRail = function(){ const r = _sr.apply(this, arguments); setTimeout(syncNav9, 0); return r; }; }
new MutationObserver(() => syncNav9()).observe(document.getElementById("slist"), {childList: true});

/* ================================================================ Compute pane — Claude Science's kernel panel, piece for piece:
   sticky header (kernel memory, kernel cores, kernels, disk), one group per session, a row per kernel with mem/cpu sparklines
   and an expandable "last cell" drawer, then "runs elsewhere" for cluster jobs. Claude Science's own kernels are shown read-only. */
(function(){
const Z = 31, RING = new Map(), OPEN = new Set(), COLLAPSED = new Set();
let POLL = 0, LAST = null;
const I = b => { b = +b || 0; if (b < 1024) return `${b} B`; if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`; if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`; return `${(b / 1073741824).toFixed(1)} GB`; };
const U = pct => { const n = (pct / 100).toFixed(1); return n === "1.0" ? "1.0 core" : `${n} cores`; };
const pe = (pct, cores) => `~${Math.min(Math.round(pct / 100), cores)} of ${cores} cores`;
const wt = ms => { const t = Math.max(0, Math.floor(ms / 1000)); if (t < 60) return `${t}s`; const n = Math.floor(t / 60); return n < 60 ? `${n}m` : `${Math.floor(n / 60)}h`; };
const vt = ms => { const t = Math.max(0, Math.floor(ms / 1000)); if (t < 60) return `${t}s`; const n = Math.floor(t / 60); return n < 60 ? `${n}:${String(t % 60).padStart(2, "0")}` : `${Math.floor(n / 60)}h ${n % 60}m`; };
const PY = `<svg width="14" height="14" viewBox="0 0 24 24" role="img" aria-label="Python" fill="currentColor"><path d="M11.9 1.5c-5.4 0-5.1 2.3-5.1 2.3v2.4h5.2v.8H4.8S1.5 6.6 1.5 11.9c0 5.3 2.9 5.1 2.9 5.1h1.8v-2.5s-.1-2.9 2.9-2.9h5s2.8 0 2.8-2.7V4.3s.4-2.8-5-2.8Zm-2.8 1.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z"/><path d="M12.1 22.5c5.4 0 5.1-2.3 5.1-2.3v-2.4H12v-.8h7.2s3.3.4 3.3-4.9c0-5.3-2.9-5.1-2.9-5.1h-1.8v2.5s.1 2.9-2.9 2.9h-5s-2.8 0-2.8 2.7v4.6s-.4 2.8 5 2.8Zm2.8-1.6a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z"/></svg>`;
const KW = {
  python: new Set("def class import from for while if else elif return with as in not and or lambda yield try except finally raise pass break continue global assert async await None True False is del".split(" ")),
  r: new Set("library function if else for while repeat return TRUE FALSE NULL NA Inf NaN in next break require".split(" ")),
  shell: new Set("if then else elif fi for in do done while until case esac function return export local set echo cd exec trap".split(" "))};
const TOK = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_.]*)\b|(<-|->|[=+\-*/%<>!&|~^]+)/g;
function tint(line, lang){
  const kw = KW[lang] || KW.python; let out = "", c = 0, l; TOK.lastIndex = 0;
  while ((l = TOK.exec(line)) !== null){
    if (l.index > c) out += esc(line.slice(c, l.index));
    const [d, com, str, num, id, op] = l;
    if (com) out += `<span class="kcp-syn-com">${esc(com)}</span>`;
    else if (str) out += `<span class="kcp-syn-str">${esc(str)}</span>`;
    else if (num) out += `<span class="kcp-syn-num">${esc(num)}</span>`;
    else if (id){ if (kw.has(id)) out += `<span class="kcp-syn-kw">${esc(id)}</span>`;
      else if (line[l.index + d.length] === "("){ const f = id.split("."), v = f.pop(); out += `<span>${f.length ? esc(f.join(".") + ".") : ""}<span class="kcp-syn-fn">${esc(v)}</span></span>`; }
      else out += esc(d); }
    else if (op) out += `<span class="kcp-syn-op">${esc(op)}</span>`;
    c = l.index + d.length;
  }
  return out + (c < line.length ? esc(line.slice(c)) : "");
}
const codeblock = (src, lang) => `<div class="kcp-codeblock">${src.replace(/\n$/, "").split("\n").map((n, i) => `<div><span class="kcp-ln">${i + 1}</span>${tint(n, lang)}${n === "" ? " " : ""}</div>`).join("")}</div>`;
function firstLine(s){ let t = null, n = null; for (const l of String(s || "").split("\n")){ const a = l.trim(); if (!a) continue; if (t === null) t = a; if (a.startsWith("#")) continue; if (/^(import\s|from\s\S+\simport\s|library\s*\(|require\s*\()/.test(a)){ if (n === null) n = a; continue; } return a; } return n ?? t ?? ""; }
function spark(ring, pick, w, h, color, maxOverride, area){
  const p = w / (Z - 2), g = ring.slice(-Z).map(pick).filter(v => v != null);
  if (g.length < 2) return `<span class="kcp-spark-clip" style="width:${w}px;height:${h}px"></span>`;
  const S = maxOverride ?? Math.max(...g) * 1.18 + 1e-9, x = maxOverride != null ? 0 : Math.min(...g) * .92, N = (S - x) || 1, j = (Z - g.length) * p;
  const c = g.map((u, f) => [j + f * p, h - 1.5 - Math.min(1, Math.max(0, (u - x) / N)) * (h - 3)]);
  const d = c.map(([u, f], M) => `${M ? "L" : "M"}${u.toFixed(1)},${f.toFixed(1)}`).join(" ");
  const v = `${d} L${c[c.length - 1][0].toFixed(1)},${h} L${c[0][0].toFixed(1)},${h} Z`, id = "kcpg" + Math.random().toString(36).slice(2, 8);
  return `<span class="kcp-spark-clip" style="width:${w}px;height:${h}px" aria-hidden="true"><svg class="kcp-spark-inner${area ? " live" : ""}" width="${w + p}" height="${h}" data-p="${p}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.22"/><stop offset="100%" stop-color="${color}" stop-opacity="0.02"/></linearGradient></defs>${area ? `<path d="${v}" fill="url(#${id})"/>` : ""}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/></svg></span>`;
}
const meter = (frac, other) => { const r = Math.min(100, Math.max(1, frac * 100)), d = Math.min(100 - r, Math.max(0, other * 100));
  return `<div class="kcp-meter" role="meter"><div class="in"><div class="f" style="width:${r}%"></div>${d > 0 ? `<div class="o" style="width:${d}%"></div>` : ""}</div></div>`; };
const q = (label, value, cls) => `<span class="kcp-q"><span class="v ${cls || ""}">${esc(value)}</span><span class="u">${label}</span></span>`;
function note(key, rss, cpu){ const r = RING.get(key) || []; r.push({t: Date.now(), rss, cpu}); if (r.length > Z) r.shift(); RING.set(key, r); }

function entriesFrom(st){
  const cs = (st.cs_kernels || []).filter(k => k.org === S.org).map(k => ({key: "k:" + k.pid, cs: true, pid: k.pid, root: k.root, project: k.project_name, title: k.session,
    lang: k.language || "python", rss: k.rss || 0, cpu: (k.cpu || 0) * 100, busy: (k.cpu || 0) > 0.05, count: k.execution_count || 0,
    ended: k.last_ended, desc: k.description || "", source: k.last_source || "", truncated: !!k.last_truncated}));
  const mine = (st.kernels || []).map(k => ({key: "r:" + k.rid, mine: true, rid: k.rid, root: k.key, project: null, title: k.title || "Claude Code",
    lang: "shell", rss: k.rss || 0, cpu: (k.cpu || 0) * 100, busy: true, started: k.started, desc: k.title || "Claude Code", procs: k.procs}));
  const all = cs.concat(mine); all.forEach(e => note(e.key, e.rss, e.cpu));
  return all;
}
function rowHTML(e, machine){
  const ring = RING.get(e.key) || [], open = OPEN.has(e.key), now = Date.now();
  const h = e.busy ? "running" : "idle", S_ = h === "idle", x = h === "running";
  const M = wt(now - (e.ended || now)), cnt = e.count || 0;
  const badge = `<span class="kcp-lang ${e.lang === "r" ? "r" : e.lang === "shell" ? "sh" : "py"}">${e.lang === "r" ? "R" : e.lang === "shell" ? "sh" : PY}</span>`;
  let tx;
  if (e.mine) tx = `<div class="kcp-l1"><span class="kcp-t1 d">${esc(e.desc)}</span><span class="kcp-ag">Claude Code</span><span class="kcp-tm">${vt(now - e.started)}</span></div>
      <div class="kcp-l2"><span class="kcp-ld2">${e.procs} process${e.procs === 1 ? "" : "es"}</span></div>`;
  else if (x) tx = `<div class="kcp-l1"><span class="kcp-t1 d">${esc(e.desc || (e.lang === "r" ? "R" : "Python"))}</span></div>
      <div class="kcp-l2"><span class="kcp-src">${esc(firstLine(e.source))}</span></div>`;
  else { const H = e.desc || null;
    tx = `<div class="kcp-l1"><span class="kcp-t1 ${H !== null ? "i" : "f"}">${H !== null ? `idle ${M} · ${cnt} cell${cnt === 1 ? "" : "s"} run` : (e.lang === "r" ? "R" : "Python")}</span></div>
      <div class="kcp-l2">${H !== null ? `<span class="kcp-ld">${esc(H)}</span>` : `<span class="kcp-li">idle ${M} · ${cnt} cell${cnt === 1 ? "" : "s"} run</span>`}</div>`; }
  const memCol = `<span class="kcp-col">${q("mem", I(e.rss), S_ && h !== "idle" ? "dim" : "")}${spark(ring, r => r.rss, 92, 20, "var(--chart-2)", undefined, !S_)}</span>`;
  const cpuCol = `<span class="kcp-col">${q("cpu", U(e.cpu), S_ ? "dim" : "")}${spark(ring, r => r.cpu, 92, 20, "var(--chart-1)", machine.cores ? machine.cores * 100 : undefined, !S_)}</span>`;
  const act = e.mine ? `<button type="button" class="kcp-stop" data-stop="${esc(e.rid)}" aria-label="Stop" title="Stop">${aic("Stop", 14)}</button>`
    : `<button type="button" class="kcp-stop" data-kstop="${esc(String(e.pid || ""))}" aria-label="Stop / kill kernel" title="Stop this kernel">${aic("Stop", 14)}</button>`;
  let drawer = "";
  if (open){
    const head = x ? `<span class="kcp-rdots acc"><span></span><span></span><span></span></span><span class="tn">running cell ${e.mine ? vt(now - e.started) : ""}</span>` : `<span class="lc">last cell</span>`;
    const body = e.mine ? `<div class="kcp-none">Claude Code is working in this session — its steps appear in the conversation.</div>`
      : e.source ? codeblock(e.source, e.lang) + (e.truncated ? `<div class="kcp-none">1 KB preview — full cell in the transcript</div>` : "")
      : `<div class="kcp-none">${cnt > 0 ? `idle — ${cnt === 1 ? "1 cell" : `${cnt} cells`} run, none observed since this view opened` : "idle — no cells run yet"}</div>`;
    drawer = `<div class="kcp-dw"><div class="kcp-dh">${head}</div>${body}</div>`;
  }
  return `<div class="kcp-kr${open ? " open" : ""}" data-testid="kernel-row"><div class="kcp-krb" role="button" tabindex="0" aria-expanded="${open}" data-kk="${esc(e.key)}">
    <span class="kcp-chev${open ? " open" : ""}">${aic("CaretRight", 12)}</span>${badge}<div class="kcp-tx">${tx}</div>${memCol}${cpuCol}<span class="kcp-act">${act}</span></div>
    <div class="kcp-drawer${open ? " kcp-drawer-open" : ""}"><div>${drawer}</div></div></div>`;
}
function jobsHTML(jobs){
  const live = (jobs || []).filter(j => !["COMPLETED", "FAILED", "CANCELLED", "TIMEOUT", "OUT_OF_MEMORY", "NODE_FAIL", "BOOT_FAIL", "DEADLINE", "PREEMPTED"].includes(String(j.state || "").split(" ")[0]));
  if (!live.length) return "";
  const cl = (typeof clusterName === "function" && clusterName()) || "cluster";
  return `<div class="kcp-else"><div class="kcp-elbl">runs elsewhere</div>${live.map(j => { const run = j.state === "RUNNING";
    return `<div class="kcp-job" title="${esc(j.cmd || "")}"><span class="g ${run ? "run" : "wait"}" aria-label="${run ? "Job running" : "Waiting for hardware"}">${run ? "●" : "◌"}</span>
      <span class="n">${esc(j.name || j.id)}</span><span class="m">${esc(cl)} · ${esc(run ? (j.elapsed || "running") : (j.state || "pending").toLowerCase())}${j.node ? " · " + esc(j.node) : ""}</span>
      <button type="button" class="kcp-stop" data-h2c="${esc(j.id)}" aria-label="Cancel job" title="Cancel job">${aic("Stop", 14)}</button></div>`; }).join("")}</div>`;
}
// Stop: Claude Code runs stop at once; a Claude Science kernel is ended after you confirm (what it held in memory is lost)
function stopKernels9(entries){
  const mine = entries.filter(e => e.mine), theirs = entries.filter(e => e.cs && e.pid);
  const done = () => setTimeout(() => { if (RAIL_RENDER.compute) RAIL_RENDER.compute(); refreshComputeMeta9(); }, 800);
  if (mine.length) Promise.all(mine.map(e => apost("/api/stop", {rid: e.rid}))).then(done);
  if (!theirs.length) return;
  const d = dialog(theirs.length === 1 ? "Stop this kernel?" : `Stop ${theirs.length} kernels?`, `<div class="cs9-fval" style="color:var(--cs-t2)">The Python or R process ends and the variables it held in memory are lost. Files it saved, and the session's record, stay as they are.</div>
    <div class="cs9-dfoot"><button class="cs9-btn" data-no>Cancel</button><button class="cs9-btn danger" data-yes>Stop</button></div>`, {width: 420});
  d.querySelector("[data-no]").onclick = () => d.remove();
  const y = d.querySelector("[data-yes]");
  y.onclick = async () => {
    y.disabled = true;
    const rs = await Promise.all(theirs.map(e => apost("/api/cs_kernel_stop", {pid: e.pid}).catch(err => ({error: String(err && err.message || err)}))));
    d.remove();
    const bad = rs.find(r => r && r.error); if (bad) toast(bad.error); else toast(theirs.length === 1 ? "Kernel stopped" : "Kernels stopped");
    done();
  };
}
function render(host, st, jobs){
  const all = entriesFrom(st);
  const machine = {cores: st.cores || 0, total: st.mem_total || 0, hostCores: st.cores || 0, totalPct: st.total_cpu_pct ?? (st.busy || 0) * 100};
  const kRss = all.length ? all.reduce((a, e) => a + e.rss, 0) : null, kCpu = all.reduce((a, e) => a + e.cpu, 0), busyN = all.filter(e => e.busy).length;
  const v = machine.hostCores ? machine.totalPct / (machine.hostCores * 100) : null, $f = machine.hostCores ? kCpu / (machine.hostCores * 100) : 0, u = v == null ? 0 : Math.max(0, v - $f);
  const shells = all.filter(e => e.lang === "shell").length, kernN = all.length - shells;
  const word = shells > 0 ? [kernN > 0 ? `${kernN} kernel${kernN === 1 ? "" : "s"}` : null, `${shells} command${shells === 1 ? "" : "s"}`].filter(Boolean).join(" · ") : `kernel${kernN === 1 ? "" : "s"}`;
  const header = `<div class="kcp-sent"></div><div class="kcp-hd"><div class="kcp-hrow">
      <div class="kcp-m"><div class="kcp-vl"><span class="v">${kRss === null ? "—" : I(kRss)}</span><span class="l">${machine.total ? `of ${I(machine.total)} memory` : "memory"}</span></div>${meter(machine.total && kRss !== null ? kRss / machine.total : 0, 0)}</div>
      <div class="kcp-m"><div class="kcp-vl"><span class="v">${U(kCpu)}</span><span class="l">${v != null ? `by kernels · ${pe(machine.totalPct, machine.hostCores)} busy` : "CPU"}</span></div>${meter($f, u)}</div>
      <div class="kcp-c"><div class="v">${all.length}</div><div class="l">${word} · ${busyN} running</div>${st.disk_free != null ? `<div class="d">${I(st.disk_free)} disk free${st.disk_total ? ` of ${I(st.disk_total)}` : ""}</div>` : ""}</div>
    </div><div class="kcp-fade"></div></div>`;
  const groups = new Map();
  for (const e of all){ const g = e.root || e.key; if (!groups.has(g)) groups.set(g, {root: e.root, title: e.title || "Untitled session", project: e.project, entries: [], cur: !!(S.root && e.root === S.root)}); groups.get(g).entries.push(e); }
  const gs = [...groups.values()].map(g => Object.assign(g, {rss: g.entries.reduce((a, e) => a + e.rss, 0), cpu: g.entries.reduce((a, e) => a + e.cpu, 0), busy: g.entries.filter(e => e.busy).length}))
    .sort((a, b) => a.cur !== b.cur ? (a.cur ? -1 : 1) : b.rss - a.rss);
  const list = gs.length ? `<div class="kcp-list">${gs.map(g => { const closed = COLLAPSED.has(g.root), n = g.entries.length;
      return `<section class="kcp-sec"><div class="kcp-gbox"><div class="kcp-gh"><button type="button" class="kcp-gb" data-kg="${esc(g.root)}" aria-expanded="${!closed}">
        <span class="kcp-chev${closed ? "" : " open"}">${aic("CaretRight", 12)}</span>${g.busy ? `<span class="kcp-rdots"><span></span><span></span><span></span></span>` : `<span class="kcp-idle-ring"></span>`}
        ${g.project ? `<span class="kcp-pn">${esc(g.project)} ›</span>` : ""}<span class="kcp-gt">${esc(g.title)}</span>${g.cur ? `<span class="kcp-cur">current</span>` : ""}
        <span class="kcp-gs">${n} kernel${n === 1 ? "" : "s"} · ${I(g.rss)} · ${U(g.cpu)}</span></button>
        <button type="button" class="kcp-gm" data-kgm="${esc(g.root)}" aria-label="Session actions">${aic("DotsVertical", 16)}</button></div></div>
        ${closed ? "" : g.entries.map(e => rowHTML(e, machine)).join("")}</section>`; }).join("")}</div>`
    : `<div class="kcp-empty"><div class="t">No live kernels</div><div class="s">Kernels appear here the moment any session starts computing on this machine.</div></div>`;
  const sc = host.scrollTop;
  host.innerHTML = header + list + jobsHTML(jobs);
  host.scrollTop = sc;
  host.querySelector(".kcp-fade").classList.toggle("on", host.scrollTop > 0);
  requestAnimationFrame(() => host.querySelectorAll(".kcp-spark-inner.live").forEach(svg => { svg.style.transition = "none"; svg.style.transform = "translateX(0)"; svg.getBoundingClientRect(); svg.style.transition = "transform 2s linear"; svg.style.transform = `translateX(${-svg.dataset.p}px)`; }));
  return gs;
}
let GS = [];
RAIL_RENDER.compute = async function(){
  const host = $("#railinfo"); if (!host) return;
  host.classList.remove("lib"); host.classList.add("kcp");
  if (!host.querySelector(".kcp-hd")) host.innerHTML = `<div class="kcp-empty"><span class="spin"></span></div>`;
  const my = ++POLL;
  const [st, jobs] = await Promise.all([api("/api/kernels", {org: S.org, detail: 1}).catch(() => null), api("/api/h2jobs").catch(() => [])]);
  if (my !== POLL || RAIL.tab !== "compute" || !st) return;
  LAST = {st, jobs};
  GS = render(host, st, jobs);
  host.onscroll = () => { const f = host.querySelector(".kcp-fade"); if (f) f.classList.toggle("on", host.scrollTop > 0); };
  host.onclick = ev => {
    const gb = ev.target.closest("[data-kg]"); if (gb){ const g = gb.dataset.kg; COLLAPSED.has(g) ? COLLAPSED.delete(g) : COLLAPSED.add(g); GS = render(host, LAST.st, LAST.jobs); return; }
    const gm = ev.target.closest("[data-kgm]");
    if (gm){ const g = GS.find(x => x.root === gm.dataset.kgm); const mine = !!g && g.entries.length > 0;
      csMenuOpen(gm, `<div class="mi" data-k="open">${aic("ArrowUpRight", 16)}<span>Open session</span></div><div class="mi" data-k="stop" title="">${aic("StopCircle", 16)}<span>Stop all</span></div>`,
        {align: "end", width: 180, onClick: k => { if (k === "open" && g && g.root) go("#/s/" + g.root);
          if (k === "stop" && mine) stopKernels9(g.entries); }});
      return; }
    const sp = ev.target.closest("[data-stop]"); if (sp){ ev.stopPropagation(); apost("/api/stop", {rid: sp.dataset.stop}).then(() => setTimeout(RAIL_RENDER.compute, 800)); return; }
    const ks = ev.target.closest("[data-kstop]"); if (ks){ ev.stopPropagation(); const e = (GS || []).flatMap(g => g.entries).find(x => String(x.pid) === ks.dataset.kstop); if (e) stopKernels9([e]); return; }
    const hc = ev.target.closest("[data-h2c]");
    if (hc){ if (hc.dataset.sure){ hc.innerHTML = '<span class="spin"></span>'; apost("/api/h2cancel", {id: hc.dataset.h2c}).finally(() => RAIL_RENDER.compute()); }
      else { hc.dataset.sure = 1; hc.title = "Click again to cancel this job"; hc.classList.add("warn"); } return; }

    const kk = ev.target.closest("[data-kk]"); if (kk){ const k = kk.dataset.kk; OPEN.has(k) ? OPEN.delete(k) : OPEN.add(k); GS = render(host, LAST.st, LAST.jobs); }
  };
  host.onkeydown = ev => { const kk = ev.target.closest && ev.target.closest("[data-kk]"); if (kk && (ev.key === "Enter" || ev.key === " ")){ ev.preventDefault(); kk.click(); } };
  clearTimeout(RAIL_RENDER.compute.t);
  RAIL_RENDER.compute.t = setTimeout(function tick(){ if (RAIL.tab !== "compute" || !document.contains(host)) return; if (document.hidden){ RAIL_RENDER.compute.t = setTimeout(tick, 2000); return; } RAIL_RENDER.compute(); }, 2000);
};
{ const _rt2 = window.railTab; if (typeof _rt2 === "function") window.railTab = function(k){ const h = $("#railinfo"); if (h && k !== "compute"){ h.classList.remove("kcp"); h.onscroll = null; h.onclick = null; h.onkeydown = null; } return _rt2.apply(this, arguments); }; }
})();


/* ================================================================ Notebook pane — Claude Science's kernel notebook:
   the session's first 500 cells, a chip per environment (+ "Agent SDK"), a picker for the kernel instance, cells with
   [index] · language, highlighted code with line numbers, collapsible output, and the read-only footer. */
(function(){
const NB = {root: null, data: null, agent: null, env: null, inst: null, loading: false};
const SPECIAL = new Set(["skill-sidecar", "host-tool"]);
const IMG = /\.(png|jpe?g|gif|webp)$/i;
const SDK = "sdk:operon";
const agentLabel9 = n => { const s = String(n || ""); if (!s) return ""; const M = {OPERON: "Claude Science", REVIEWER: "Reviewer", AUDITOR: "Reviewer"}; return M[s.toUpperCase()] || s.split(/[_\s-]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" "); };
const timeOf = ms => { const d = new Date(+ms); return isNaN(d) ? null : d.toLocaleTimeString([], {hour: "numeric", minute: "2-digit"}); };
const envLabel = (lang, env) => { const s = lang === "r" ? "R" : "Python"; return String(env || "").toLowerCase() === lang ? s : `${s} — ${env}`; };
const isBash = r => r.language === "bash" || String(r.kernel_id || "").startsWith("bash:");
const caret = `<svg width="8" height="5" viewBox="0 0 8 5" fill="none" aria-hidden="true" class="nbk-car"><path d="M1 1l3 3 3-3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`;

function agents(recs, root){
  const m = new Map();
  for (const r of recs){
    if (!r.kernel_id || SPECIAL.has(r.kernel_id) || isBash(r) || (r.kernel_kind !== "analysis" && r.kernel_kind !== "operon")) continue;
    let a = m.get(r.frame_id); if (!a){ a = {analysis: 0, sdk: 0, latest: 0, agentName: null, delegateName: null}; m.set(r.frame_id, a); }
    r.kernel_kind === "operon" ? a.sdk++ : a.analysis++;
    if (r.created_at > a.latest) a.latest = r.created_at;
    if (r.agent_name) a.agentName = r.agent_name; if (r.delegate_name) a.delegateName = r.delegate_name;
  }
  const out = [];
  for (const [fid, a] of m){ const isRoot = fid === root;
    if (isRoot ? a.analysis + a.sdk > 0 : a.analysis > 0)
      out.push({frameId: fid, isRoot, label: isRoot ? "Main agent" : (a.delegateName || (a.agentName ? `${agentLabel9(a.agentName)} · ${fid.slice(0, 8)}` : fid.slice(0, 8))), agentName: a.agentName, cells: a.analysis + a.sdk, latest: a.latest}); }
  return out.sort((x, y) => x.isRoot !== y.isRoot ? (x.isRoot ? -1 : 1) : y.latest - x.latest);
}
function endedInstances(recs){
  const m = new Map();
  for (const r of recs){
    if (r.kernel_kind !== "analysis" || !r.kernel_id || SPECIAL.has(r.kernel_id) || isBash(r)) continue;
    const i = m.get(r.kernel_id);
    if (i){ i.cellCount++; if (r.created_at > i.endedAt) i.endedAt = r.created_at; if (r.agent_name) i.agentName = r.agent_name; }
    else m.set(r.kernel_id, {kernelId: r.kernel_id, frameId: r.frame_id, language: r.language, environment: r.conda_env || r.language, agentName: r.agent_name || null, endedAt: r.created_at, cellCount: 1});
  }
  return [...m.values()].sort((a, b) => b.endedAt - a.endedAt);
}
function sdkInstances(recs){
  const m = new Map();
  for (const r of recs){
    if (r.kernel_kind !== "operon" || !r.kernel_id) continue;
    const i = m.get(r.kernel_id);
    if (i){ i.cellCount++; if (r.created_at > i.endedAt) i.endedAt = r.created_at; if (r.agent_name) i.agentName = r.agent_name; }
    else m.set(r.kernel_id, {kernelId: r.kernel_id, frameId: r.frame_id, language: r.language, environment: r.conda_env || "_operon", agentName: r.agent_name || null, endedAt: r.created_at, cellCount: 1});
  }
  return [...m.values()].sort((a, b) => b.endedAt - a.endedAt);
}
function envGroups(ended){
  const m = new Map();
  for (const i of ended){ const k = `${i.language}:${i.environment}`; let g = m.get(k); if (!g){ g = {envKey: k, language: i.language, environment: i.environment, ended: [], latest: 0}; m.set(k, g); }
    g.ended.push(i); if (i.endedAt > g.latest) g.latest = i.endedAt; }
  return [...m.values()].sort((a, b) => b.latest - a.latest);
}
// highlighted source split into lines, keeping token spans balanced across line breaks
function hlLines(src, lang){
  const html = (CS9.highlight && CS9.highlight(src, lang)) || esc(src);
  const lines = []; let cur = "", stack = [];
  const re = /(<span[^>]*>)|(<\/span>)|(\n)|([^<\n]+|<)/g; let m;
  while ((m = re.exec(html)) !== null){
    if (m[1]){ stack.push(m[1]); cur += m[1]; }
    else if (m[2]){ stack.pop(); cur += m[2]; }
    else if (m[3]){ cur += "</span>".repeat(stack.length); lines.push(cur); cur = stack.join(""); }
    else cur += m[4];
  }
  lines.push(cur + "</span>".repeat(stack.length));
  return lines;
}
function codeRows(lines, start, washLast){
  return lines.map((l, i) => `<span class="nbk-row${washLast && i === lines.length - 1 ? " wash" : ""}"${washLast && i === lines.length - 1 ? ' data-tb="1" title="Click to toggle traceback"' : ""}><span class="nbk-ln">${start + i}</span>${l || ""}</span>`).join("\n");
}
function codePane(r){
  const src = String(r.source || "").replace(/\n$/, ""), lang = r.language || "python";
  const lines = hlLines(src, lang);
  const failed = r.exit_status !== "ok", el = failed && r.error_lineno != null ? +r.error_lineno : null, tb = failed && r.stderr ? r.stderr : "";
  const copy = `<button type="button" class="nbk-copy" data-copy="1" aria-label="Copy code">${aic("Copy", 16)}</button>`;
  if (el == null && !tb) return `<div class="nbk-code">${copy}<pre><code>${codeRows(lines, 1)}</code></pre></div>`;
  if (el == null) return `<div class="nbk-code">${copy}<pre><code>${codeRows(lines, 1)}</code></pre><button type="button" class="nbk-tbb" data-tb="1">▶ traceback</button><pre class="nbk-tb" hidden>${esc(tb)}</pre></div>`;
  const a = lines.slice(0, el), b = lines.slice(el);
  return `<div class="nbk-code">${copy}<pre><code>${codeRows(a, 1, true)}</code></pre><pre class="nbk-tb" hidden>${esc(tb || "(no traceback captured)")}</pre>${b.length && b.join("") !== "" ? `<pre class="nbk-rest"><code>${codeRows(b, el + 1)}</code></pre>` : ""}</div>`;
}
function cellHTML(r, showMeta, isTail){
  const failed = r.exit_status !== "ok";
  const fw = r.files_written || [], imgs = fw.filter(f => IMG.test(f.path)), other = fw.filter(f => !IMG.test(f.path));
  const meta = showMeta ? `${r.kernel_kind === "operon" ? "repl" : (r.conda_env || "")}${r.agent_name ? ` · ${agentLabel9(r.agent_name)}` : ""}` : "";
  return `<div class="nbk-cell" data-testid="notebook-cell"><div class="nbk-ch"><div class="l"><span class="ix">[${esc(r.cell_index)}]</span><span class="pill">${esc(r.language || "")}</span>
      ${r.origin === "user" ? `<span class="you">you</span>` : ""}${failed ? `<span class="err">${esc(r.exit_status || "error")}${r.error_lineno != null ? ` (line ${esc(r.error_lineno)})` : ""}</span>` : ""}</div><span class="r">${esc(meta)}</span></div>
    ${codePane(r)}
    ${(r.stdout || r.stderr) ? `<details class="nbk-out"${r.origin === "user" || (failed && isTail) ? " open" : ""}><summary>output</summary>${r.stdout ? `<pre class="so">${esc(r.stdout)}</pre>` : ""}${r.stderr ? `<pre class="se">${esc(r.stderr)}</pre>` : ""}</details>` : ""}
    ${imgs.length ? `<div class="nbk-imgs">${imgs.map(f => imgTag(f)).join("")}</div>` : ""}
    ${other.length ? `<div class="nbk-wrote">wrote ${esc(other.map(f => f.path.split("/").pop()).join(", "))}</div>` : ""}</div>`;
}
// a cell's figure: Claude Science's saved preview of it first, then the file itself; a figure that is gone leaves the same 2px box
const extOf = ct => { const t = (String(ct || "").split("/")[1] || "png").toLowerCase(); return t === "jpeg" ? "jpg" : (t.replace(/[^a-z0-9]/g, "") || "png"); };
function imgTag(f){
  const byPath = `/api/cellimg?org=${encodeURIComponent(S.org)}&path=${encodeURIComponent(f.path)}`;
  const src = f.preview_sha256 ? `/api/cellimg?org=${encodeURIComponent(S.org)}&frame=${encodeURIComponent(NB.root || "")}&sha=${f.preview_sha256}&ext=${extOf(f.preview_content_type)}` : byPath;
  return `<img src="${esc(src)}" data-alt="${esc(byPath)}" alt="${esc(f.path.split("/").pop() || "figure")}" loading="lazy" data-testid="notebook-cell-image">`;
}
function dd(id, title, cls, items, current){
  return `<div class="nbk-ddw"><button type="button" class="nbk-dd ${cls || ""}" data-dd="${id}" aria-haspopup="menu">${title}${caret}</button>
    <div class="nbk-menu" role="menu" data-menu="${id}" hidden>${items.map(o => `<button type="button" role="menuitemradio" aria-checked="${o.key === current}" class="nbk-mi${o.key === current ? " on" : ""}" data-pick="${id}" data-key="${esc(o.key)}">
      <span class="dot${o.live ? " live" : ""}"></span><span class="tx"><span class="t">${esc(o.title)}</span>${o.sub ? `<span class="s">${esc(o.sub)}</span>` : ""}</span></button>`).join("")}</div></div>`;
}
function draw(host){
  const d = NB.data; if (!d) return;
  const recsAll = d.records, L = agents(recsAll, d.root);
  const k = (NB.agent && L.find(a => a.frameId === NB.agent)) || L[0] || null;
  const recs = k ? recsAll.filter(r => r.frame_id === k.frameId) : recsAll;
  const ended = endedInstances(recs), x = envGroups(ended), m = sdkInstances(recs);
  const g = m.length > 0 && (NB.env === SDK || x.length === 0);
  const p = g ? null : (NB.env && x.find(e => e.envKey === NB.env)) || x[0] || null;
  const I = p ? p.ended : [];
  const N = (NB.inst && I.find(i => i.kernelId === NB.inst)) || I[0] || null;
  const O = g ? (NB.inst && m.find(i => i.kernelId === NB.inst)) || m[0] || null : null;
  const instId = O ? O.kernelId : N ? N.kernelId : null;
  const list = recs.filter(r => !SPECIAL.has(r.kernel_id)).filter(r => instId ? (r.kernel_kind === "analysis" || r.kernel_kind === "operon") && r.kernel_id === instId : false);
  const showMeta = !!O;
  const lastIdx = list.length - 1;
  const banner = d.truncated ? `<div class="nbk-bn-w"><div class="nbk-bn" data-testid="notebook-truncation-banner">${aic("Info", 20)}<div class="tx">First ${d.limit} cells shown — full log in the session notebook's .ipynb download</div></div></div>` : "";
  const agentSel = L.length > 1 && k ? dd("agent", `<span class="adot${""}"></span><span class="al">${esc(k.label)}</span>`, "agent", L.map(a => ({key: a.frameId, title: a.label, sub: [a.cells ? `${a.cells} cell${a.cells === 1 ? "" : "s"}` : "", !a.isRoot && a.agentName ? agentLabel9(a.agentName) : ""].filter(Boolean).join(" · ")})), k.frameId) : "";
  const chips = x.map(e => `<button type="button" class="nbk-chip${p && e.envKey === p.envKey ? " on" : ""}" data-env="${esc(e.envKey)}" data-testid="kernel-switcher-chip-ended"><span>${esc(envLabel(e.language, e.environment))}</span></button>`).join("")
    + (m.length ? `<button type="button" class="nbk-chip${g ? " on" : ""}" data-env="${SDK}"><span>Agent SDK</span></button>` : "")
    + (!x.length && !m.length ? `<span class="nbk-none">no live analysis kernels — they appear when the agent runs code</span>` : "");
  const instDD = p && I.length > 1 && N ? dd("inst", `<span>${esc(timeOf(N.endedAt) ? `Ended ${timeOf(N.endedAt)}` : "Ended")}</span>`, "inst", I.map(i => ({key: i.kernelId, title: timeOf(i.endedAt) ? `Ended ${timeOf(i.endedAt)}` : "Ended", sub: `${i.cellCount} ${i.cellCount === 1 ? "cell" : "cells"} · read-only`})), N.kernelId) : "";
  const sdkDD = g && m.length > 1 && O ? dd("inst", `<span>${esc(timeOf(O.endedAt) ? `Cells through ${timeOf(O.endedAt)}` : "Cells")}</span>`, "inst", m.map(i => ({key: i.kernelId, title: timeOf(i.endedAt) ? `Cells through ${timeOf(i.endedAt)}` : "Cells", sub: `${i.cellCount} ${i.cellCount === 1 ? "cell" : "cells"}${i.agentName ? ` · ${agentLabel9(i.agentName)}` : ""} · read-only`})), O.kernelId) : "";
  const cells = list.length ? `<div class="nbk-list">${list.map((r, i) => cellHTML(r, showMeta, i === lastIdx)).join("")}</div>`
    : `<div class="nbk-empty">${instId ? "No cells recorded for this kernel." : "No cells yet — they stream in live as the agent runs code."}</div>`;
  const footer = O ? `<div class="nbk-ft" data-testid="notebook-sdk-footer"><span>Agent SDK — the agent's internal code channel; read-only</span><span class="n">${O.cellCount} ${O.cellCount === 1 ? "cell" : "cells"}</span></div>`
    : N ? `<div class="nbk-ft" data-testid="notebook-ended-footer"><span>${esc(envLabel(N.language, N.environment))} · ended${timeOf(N.endedAt) ? " " + esc(timeOf(N.endedAt)) : ""} — view only; this kernel's namespace no longer exists</span><span class="n">${N.cellCount} ${N.cellCount === 1 ? "cell" : "cells"}</span></div>` : "";
  host.innerHTML = `<div class="nbk" data-testid="kernel-notebook-pane">${banner}<div class="nbk-sw" data-testid="kernel-switcher">${agentSel}<div class="nbk-chips">${chips}</div>${instDD}${sdkDD}</div>
    <div class="nbk-sc" data-testid="notebook-cells">${cells}</div>${footer}</div>`;
  host.querySelectorAll(".nbk-imgs img").forEach(im => im.addEventListener("error", () => {
    if (im.dataset.alt && im.getAttribute("src") !== im.dataset.alt){ im.src = im.dataset.alt; im.dataset.alt = ""; } else im.classList.add("gone");
  }));
  const sc = host.querySelector(".nbk-sc"); sc.scrollTop = sc.scrollHeight;
  host.querySelectorAll(".nbk-imgs img").forEach(im => im.addEventListener("load", () => { if (NB.stick) sc.scrollTop = sc.scrollHeight; }, {once: true}));
  NB.stick = true; sc.onscroll = () => { NB.stick = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 120; };
}
function onClick(host, ev){
  const t = ev.target;
  const ddb = t.closest("[data-dd]");
  if (ddb){ const menu = host.querySelector(`[data-menu="${ddb.dataset.dd}"]`); const was = !menu.hidden; host.querySelectorAll(".nbk-menu").forEach(x => x.hidden = true); menu.hidden = was; ddb.setAttribute("aria-expanded", String(!was)); ev.stopPropagation(); return; }
  const pk = t.closest("[data-pick]");
  if (pk){ if (pk.dataset.pick === "agent"){ NB.agent = pk.dataset.key; NB.env = null; NB.inst = null; } else NB.inst = pk.dataset.key; return draw(host); }
  if (!t.closest(".nbk-menu")) host.querySelectorAll(".nbk-menu").forEach(x => x.hidden = true);
  const ch = t.closest("[data-env]"); if (ch){ NB.env = ch.dataset.env; NB.inst = null; return draw(host); }
  const cp = t.closest("[data-copy]");
  if (cp){ const code = cp.parentElement.querySelectorAll("pre:not(.nbk-tb) code"); const txt = [...code].map(c => [...c.querySelectorAll(".nbk-row")].map(r => { const z = r.cloneNode(true); z.querySelector(".nbk-ln")?.remove(); return z.textContent; }).join("\n")).join("\n");
    navigator.clipboard && navigator.clipboard.writeText(txt).then(() => { cp.innerHTML = aic("Check", 16); setTimeout(() => cp.innerHTML = aic("Copy", 16), 1200); }); return; }
  const tb = t.closest("[data-tb]");
  if (tb){ const box = tb.closest(".nbk-code"), pre = box.querySelector(".nbk-tb"); pre.hidden = !pre.hidden; const b = box.querySelector(".nbk-tbb"); if (b) b.textContent = (pre.hidden ? "▶ " : "▼ ") + "traceback"; return; }
}
RAIL_RENDER.notebook = async function(){
  const host = $("#railinfo"); if (!host) return;
  host.classList.remove("lib", "kcp"); host.classList.add("nbkp");
  if (!S.root || String(S.root).startsWith("L-")){ host.innerHTML = `<div class="nbk"><div class="nbk-empty">No cells yet — they stream in live as the agent runs code.</div></div>`; return; }
  if (NB.root !== S.root){ NB.root = S.root; NB.data = null; NB.agent = NB.env = NB.inst = null; }
  if (!NB.data){ host.innerHTML = `<div class="nbk"><div class="nbk-empty">loading cells…</div></div>`;
    const key = S.root; const d = await api("/api/nbrecords", {org: S.org, id: S.root}).catch(() => null);
    if (S.root !== key || RAIL.tab !== "notebook") return;
    if (!d){ host.innerHTML = `<div class="nbk"><div class="nbk-empty">Could not load the notebook.</div></div>`; return; }
    NB.data = d; }
  draw(host);
  host.onclick = ev => onClick(host, ev);
};
{ const _rt3 = window.railTab; if (typeof _rt3 === "function") window.railTab = function(k){ const h = $("#railinfo"); if (h && k !== "notebook"){ h.classList.remove("nbkp"); if (h.onclick && !h.classList.contains("kcp")) h.onclick = null; } return _rt3.apply(this, arguments); }; }
})();

// ---- New session: Claude Science opens a blank session titled "New session" — the header, an empty
// conversation and the composer at the bottom; the right-hand panels stay as they were.
(function(){
const NO_SESSION = new Set(["plan", "notebook", "memory", "info", "overview", "claude"]);
viewNew = function(){
  document.querySelector(".nav a[data-nav=new]")?.classList.add("on");
  S.root = null; S.meta = null; $$(".sitem").forEach(x => x.classList.toggle("on", false));
  $("#main").innerHTML = `<div class="stop"><div class="ttl" id="lttl">New session</div></div>
    <div class="convwrap"><div class="body" id="body"><div class="col" id="conv"><div id="older"></div><div id="hist">${S.noData ? `<div class="nodata" style="margin:32px auto 0">No Claude Science records were found in ~/.claude-science on this Mac. You can still start conversations here; Claude Code does the work on this computer.</div>` : ""}</div><div id="ccthread"></div><div id="live"></div></div></div>${composerHtml()}</div>`;
  S.meta = {local: true, id: null, artifacts: [], children: []};
  bindComposer(); $("#sprompt")?.focus();
  const keep = (RAIL.panels || []).filter(k => !NO_SESSION.has(k) && !k.startsWith("f:"));
  if (localStorage.getItem("csv.rail2") === "0") setRail(false);
  else { setRail(true); setRailTabs((keep.length ? keep : ["files"]).map(k => [k, k]), keep.includes(RAIL.tab) ? RAIL.tab : (keep[keep.length - 1] || "files")); }
};
})();

// The right panel stays open or closed as you last left it. (The old New page closed it and saved that.)
(function(){
  const _setRail = setRail;
  setRail = function(open){ _setRail(open); localStorage.setItem("csv.rail2", open ? "1" : "0"); };
  _setRail(localStorage.getItem("csv.rail2") !== "0");
})();

// ---- Subagents (header): Claude Science lists the session's own subagents — not hidden reviewers — each with
// its colour, a status mark, and a count badge; one subagent opens directly.
(function(){
const PAL = ["var(--sb-ink)", "#6d6b67", "#b93535", "#ae461c", "#945d00", "#008300", "#0f7e5c", "#256abf", "#6250d6", "#ad3d66"];
const ORDER = {"needs-input": 0, running: 1, failed: 2, done: 3, stopped: 4};
const stat = s => (s === "awaiting_user_response" || s === "awaiting_plan_approval") ? "needs-input" : s === "failed" ? "failed"
  : (s === "completed" || s === "success") ? "done" : s === "cancelled" ? "stopped" : "running";
const STAT_LABEL = {"needs-input": "needs your input", running: "running", failed: "failed", done: "done", stopped: "stopped"};
const isReviewer = c => /^(REVIEWER|AUDITOR)$/i.test(c.agent_name || "");
CS9.delegations = function(m){
  const root = m.root_frame_id || m.id;
  const kids = (m.children || []).filter(c => c.parent_frame_id === root && !c.is_hidden && !isReviewer(c));
  return kids.map((c, i) => ({c, ordinal: i, status: stat(c.status),
    label: (c.delegate_name || "").replace(/&amp;/g, "&").trim() || `Subagent ${i + 1}`,
    childCount: (m.children || []).filter(x => x.parent_frame_id === c.id && !x.is_hidden && !isReviewer(x)).length}));
};
function openSub(d){ go(`#/s/${S.root}/conv/${d.c.id}`); }
function popup(btn, list){
  document.querySelectorAll(".sbpop").forEach(x => x.remove());
  const items = [...list].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const el = document.createElement("div"); el.className = "sbpop"; el.setAttribute("role", "menu"); el.dataset.testid = "delegation-summary-popover";
  el.innerHTML = `<div class="sbh"><span class="l">Subagents<span class="b">${list.length}</span></span></div>
    <div class="sbl">${items.map((d, k) => `<button type="button" role="menuitem" class="sbi${d.status === "failed" ? " danger" : ""}${d.status === "stopped" ? " muted" : ""}" data-k="${k}" aria-label="${esc(d.label)} — ${STAT_LABEL[d.status]}">
      <span class="ic" style="color:${PAL[d.ordinal % PAL.length]}">${aic("Agent", 16)}</span><span class="t${d.status === "running" || d.status === "needs-input" ? " shimmer" : ""}">${esc(d.label)}</span>
      <span class="tr">${d.childCount ? `<span class="cc">› ${d.childCount}</span>` : ""}${d.status === "done" ? `<span class="st">${aic("Check", 16)}</span>` : d.status === "failed" ? `<span class="st bad">${aic("X", 16)}</span>` : d.status === "stopped" ? `<span class="st">${aic("X", 16)}</span>` : d.status === "needs-input" ? `<span class="dot"></span>` : ""}</span></button>`).join("")}</div>`;
  document.body.appendChild(el);
  const r = btn.getBoundingClientRect(), w = el.offsetWidth;
  el.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px"; el.style.top = (r.bottom + 5) + "px";
  btn.setAttribute("aria-expanded", "true");
  const close = () => { el.remove(); btn.setAttribute("aria-expanded", "false"); document.removeEventListener("mousedown", out, true); document.removeEventListener("keydown", key, true); };
  const out = e => { if (!el.contains(e.target) && !btn.contains(e.target)) close(); };
  const key = e => { if (e.key === "Escape"){ e.stopPropagation(); close(); } };
  document.addEventListener("mousedown", out, true); document.addEventListener("keydown", key, true);
  el.onclick = e => { const b = e.target.closest(".sbi"); if (!b) return; close(); openSub(items[+b.dataset.k]); };
}
const _sh = sessionHeader9;
sessionHeader9 = async function(){
  const m = S.meta || {};
  const old = $("#tsub");
  if (old){
    const list = CS9.delegations(m);
    if (!list.length) old.remove();
    else {
      const sub = old.cloneNode(false); old.replaceWith(sub);
      sub.innerHTML = aic("Agent", 16); sub.title = "";
      const done = list.filter(d => d.status === "done").length, act = list.filter(d => d.status === "running" || d.status === "needs-input").length;
      const n = list.length - list.filter(d => d.status === "stopped").length;
      sub.setAttribute("aria-label", list.length === 1 ? `${list[0].label} — ${STAT_LABEL[list[0].status]}`
        : act ? `${act} active ${act === 1 ? "subagent" : "subagents"}${done ? ` · ${done} done` : ""}` : `${n} ${n === 1 ? "subagent" : "subagents"} done`);
      sub.onclick = e => { e.stopPropagation(); if (list.length === 1) return openSub(list[0]); if (document.querySelector(".sbpop")) { document.querySelectorAll(".sbpop").forEach(x => x.remove()); return; } popup(sub, list); };
    }
  }
  const t = $("#tsub"); if (t) t.id = "tsub9";
  try { return await _sh.apply(this, arguments); } finally { const u = $("#tsub9"); if (u) u.id = "tsub"; }
};
})();

// ---- Session actions, as Claude Science: the menu opens at the pointer (⋯, or right-click on the session header
// or a sidebar row). Pin, Rename…, Move… and Delete are kept in this app only; Claude Science's records stay as they are.
(function(){
const isLocal = id => String(id).startsWith("L-");
const NOTE = `<div class="cs9-ovnote">Saved in this app only — Claude Science's own records aren't changed.</div>`;
async function sessInfo(id){
  const row = (CS9.sideRows || []).find(x => x.id === id);
  if (S.meta && !S.meta.local && (S.meta.root_frame_id || S.meta.id) === id) return row ? Object.assign(S.meta, {starred_at: row.starred_at ?? null}) : S.meta;
  if (isLocal(id)){
    const ls = await api("/api/local_sessions").catch(() => []); const l = ls.find(x => x.id === id) || {};
    return {id, local: true, name: l.name, project_id: l.project_id || CS9.defaultProject(), starred_at: l.starred_at};
  }
  return api("/api/session", {org: S.org, id});
}
async function edit(id, ch){
  const r = await apost("/api/session_edit", Object.assign({org: S.org, id}, ch));
  if (!r || r.error) throw new Error((r && r.error) || "save failed");
  if (S.meta && (S.meta.root_frame_id || S.meta.id) === id){
    for (const k of ["name", "task_summary", "project_id"]) if (k in r) S.meta[k] = r[k];
    if ("starred_at" in r) S.meta.starred_at = r.starred_at;
    const t = document.querySelector("#main .stop .ttl"); if (t && "name" in ch) t.textContent = ch.name || "Untitled";
    if ("project_id" in ch && ch.project_id !== S.project){ S.project = ch.project_id; }
  }
  await loadSessions(true);
  return r;
}
function field(label, inner){ return `<div class="cs9-ef"><label>${esc(label)}</label>${inner}</div>`; }
function editDialog(id, m){
  const d = dialog("Edit session", `<div class="cs9-edit">
      ${field("Title", `<input class="cs9-ein" data-t type="text" placeholder="Enter title..." value="${esc(m.name || "")}">`)}
      ${field("Description", `<textarea class="cs9-ein" data-d rows="3" placeholder="Enter description...">${esc(m.task_summary || "")}</textarea>`)}
      ${NOTE}</div>
    <div class="cs9-dfoot"><button class="cs9-tbtn" data-no>Cancel</button><button class="cs9-btn primary" data-yes>Save</button></div>`, {width: 448});
  const t = d.querySelector("[data-t]"), ds = d.querySelector("[data-d]"), y = d.querySelector("[data-yes]");
  setTimeout(() => t.focus(), 0);
  d.querySelector("[data-no]").onclick = () => d.remove();
  const save = async () => {
    const ch = {}; if (t.value !== (m.name || "")) ch.name = t.value; if (ds.value !== (m.task_summary || "")) ch.task_summary = ds.value;
    if (!Object.keys(ch).length) return d.remove();
    y.disabled = true; y.textContent = "Saving...";
    try { await edit(id, ch); d.remove(); } catch (e){ y.disabled = false; y.textContent = "Save"; }
  };
  y.onclick = save; t.onkeydown = e => { if (e.key === "Enter") save(); };
}
function moveDialog(id, m, others){
  let sel = others[0].id;
  const d = dialog("Move session to project", `<div class="cs9-edit">
      <p class="cs9-mvp">Move <span>${esc(m.name || m.task_summary || "Untitled")}</span> and its artifacts to:</p>
      <div class="cs9-plist"><label class="cs9-psearch">${aic("Search", 16)}<input placeholder="Search projects…"></label>
        <div class="cs9-popts">${others.map(p => `<button type="button" class="cs9-popt" data-p="${esc(p.id)}"><span class="n">${esc(p.name || "Untitled project")}</span><span class="c">${aic("Check", 16)}</span></button>`).join("")}</div></div>
      ${NOTE}</div>
    <div class="cs9-dfoot"><button class="cs9-btn" data-no>Cancel</button><button class="cs9-btn primary" data-yes>Move</button></div>`, {width: 448});
  const paint = () => d.querySelectorAll(".cs9-popt").forEach(b => b.classList.toggle("on", b.dataset.p === sel));
  paint();
  d.querySelector(".cs9-popts").onclick = e => { const b = e.target.closest(".cs9-popt"); if (b){ sel = b.dataset.p; paint(); } };
  d.querySelector(".cs9-psearch input").oninput = e => { const v = e.target.value.toLowerCase(); d.querySelectorAll(".cs9-popt").forEach(b => { b.style.display = b.textContent.toLowerCase().includes(v) ? "" : "none"; }); };
  d.querySelector("[data-no]").onclick = () => d.remove();
  const y = d.querySelector("[data-yes]");
  y.onclick = async () => {
    if (!sel) return; y.disabled = true;
    try { await edit(id, {project_id: sel}); d.remove(); if (S.root === id) setProjButton && setProjButton(); } catch (e){ y.disabled = false; }
  };
}
function deleteDialog(id){
  const d = dialog("Delete Session?", `<div class="cs9-fval" style="color:var(--cs-t2)">This will delete this session from this app. Artifacts created in this session stay available, and Claude Science's own records aren't changed. Turn on “Show hidden sessions” to find it again and restore it.</div>
    <div class="cs9-dfoot"><button class="cs9-btn" data-no>Cancel</button><button class="cs9-btn danger" data-yes>Delete</button></div>`, {width: 448});
  d.querySelector("[data-no]").onclick = () => d.remove();
  const y = d.querySelector("[data-yes]");
  y.onclick = async () => { y.disabled = true; y.textContent = "Deleting..."; try { await edit(id, {deleted: true}); d.remove(); if (S.root === id) go("#/"); } catch (e){ y.disabled = false; y.textContent = "Delete"; } };
}
CS9.sessionMenu = async function(x, y, id, anchor){
  const m = await sessInfo(id).catch(() => null); if (!m) return;
  const local = isLocal(id), starred = !!m.starred_at;
  const busy = ["processing", "awaiting_user_response", "awaiting_plan_approval"].includes(m.status);
  const cur = m.project_id || CS9.defaultProject();
  const others = (CS9.projects || []).filter(p => p.id !== cur);
  const open = async () => { if (S.root !== id) await go(`#/s/${id}`); };
  const items = [
    starred ? {t: "Unpin", aic: "PinSlash", fn: () => edit(id, {starred: false})} : {t: "Pin", icon: "pin", fn: () => edit(id, {starred: true})},
    {t: "Rename…", icon: "pencil", fn: () => local ? open().then(() => setTimeout(() => renameLocal(), 300)) : editDialog(id, m)},
  ];
  if (others.length && !busy) items.push({t: "Move…", icon: "folder", fn: () => moveDialog(id, m, others)});
  items.push("-",
    {t: "Export session", icon: "dl", fn: () => window.open(local ? `/api/ccexport?sid=${S.root === id && S.thread ? S.thread : id}` : `/api/export?org=${S.org}&id=${id}`, "_blank")});
  if (local) items.push({t: "Download artifacts", icon: "archive", fn: () => { location.href = `/api/artzip?org=${S.org}&id=${id}`; }});
  if (!local){
    items.push({t: "Download artifacts", icon: "archive", fn: () => { location.href = `/api/artzip?org=${S.org}&id=${id}`; }},
      {t: "View notebook", icon: "nbk", tip: "See all code the agent ran this session, cell by cell", fn: async () => { await open(); setTimeout(() => { setRail(true); railTab("notebook"); }, 300); }});
  }
  items.push({t: "Auto mode activity", icon: "chart", fn: async () => { await open(); setTimeout(() => { const a = $("#tmenu"); a && autoActivity(a); }, 400); }},
    "-",
    {t: "Delete", icon: "trash", danger: true, fn: () => local ? CS9.confirmDelete(id) : deleteDialog(id)});
  const el = csMenu(anchor, items, {place: "down", align: "left", cls: "sess"});
  if (!el) return;
  const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + "px";
  el.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + "px";
};
// header ⋯ and right-click on the header
const _sh9 = sessionHeader9;
sessionHeader9 = async function(){
  const r = await _sh9.apply(this, arguments);
  const menu = $("#tmenu");
  if (menu && S.root) menu.onclick = e => { e.preventDefault(); e.stopPropagation(); CS9.sessionMenu(e.clientX, e.clientY, S.root, menu); };
  const hdr = $("#main .stop");
  if (hdr && S.root) hdr.oncontextmenu = e => { if (e.target.closest("input,textarea")) return; e.preventDefault(); CS9.sessionMenu(e.clientX, e.clientY, S.root, hdr); };
  if (S.meta && S.meta.deleted && !isLocal(S.root)) tomb(S.root);
  return r;
};
// sidebar rows: ⋯ and right-click
const sl = $("#slist"), _slc = sl.onclick;
sl.onclick = function(e){
  const rm = e.target.closest("[data-rowmenu]");
  if (rm){ e.preventDefault(); e.stopPropagation(); return CS9.sessionMenu(e.clientX, e.clientY, rm.dataset.rowmenu, rm); }
  return _slc.call(this, e);
};
sl.oncontextmenu = e => { const it = e.target.closest(".sitem"); if (!it) return; e.preventDefault(); CS9.sessionMenu(e.clientX, e.clientY, it.dataset.id, it); };
// a session deleted in this app: Claude Science's tombstone, plus a way back
function tomb(id){
  const cw = $("#main .convwrap"); if (!cw || $("#main .cs9-tomb")) return;
  cw.style.display = "none";
  cw.insertAdjacentHTML("afterend", `<div class="cs9-tomb"><span class="a">Session deleted</span><span class="b">You deleted this session in this app. Claude Science's own records aren't changed.</span><button class="cs9-btn" data-restore>Restore</button></div>`);
  $("#main .cs9-tomb [data-restore]").onclick = async () => { await edit(id, {deleted: false}); S.meta.deleted = false; $("#main .cs9-tomb").remove(); cw.style.display = ""; };
}
})();
