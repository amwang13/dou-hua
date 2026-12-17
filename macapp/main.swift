// Dou Hua — a native window around the local records server (an independent viewer for Claude Science records).
// Build: see build.sh.  The server keeps running when the window closes, so
// Claude Code runs and Hoffman2 jobs continue in the background.
import Cocoa
import WebKit
import UserNotifications

let PORT = 8517
let HOME = FileManager.default.homeDirectoryForCurrentUser.path
// the server code ships inside the app; personal data lives in Application Support
let APPDIR = (Bundle.main.resourcePath ?? "") + "/server"
let LEGACY_WS = HOME + "/claude-science-viewer/workspace"
let DATADIR: String = {
    if FileManager.default.fileExists(atPath: LEGACY_WS) { return LEGACY_WS }
    // earlier versions were called "Claude Science Local": keep using that folder if it is already there
    let old = HOME + "/Library/Application Support/Claude Science Local/workspace"
    if FileManager.default.fileExists(atPath: old) { return old }
    let d = HOME + "/Library/Application Support/Science Desk/workspace"
    try? FileManager.default.createDirectory(atPath: d, withIntermediateDirectories: true)
    return d
}()

func findPython() -> String {
    let cands = [HOME + "/miniconda3/bin/python3", HOME + "/anaconda3/bin/python3", HOME + "/miniforge3/bin/python3",
                 "/opt/homebrew/bin/python3", "/usr/local/bin/python3", "/usr/bin/python3"]
    return cands.first { FileManager.default.isExecutableFile(atPath: $0) } ?? "/usr/bin/python3"
}
let URLSTR = "http://127.0.0.1:\(PORT)/"

func serverUp() -> Bool {
    let fd = socket(AF_INET, SOCK_STREAM, 0)
    if fd < 0 { return false }
    defer { close(fd) }
    var addr = sockaddr_in()
    addr.sin_family = sa_family_t(AF_INET)
    addr.sin_port = in_port_t(UInt16(PORT).bigEndian)
    addr.sin_addr.s_addr = inet_addr("127.0.0.1")
    let r = withUnsafePointer(to: &addr) {
        $0.withMemoryRebound(to: sockaddr.self, capacity: 1) { connect(fd, $0, socklen_t(MemoryLayout<sockaddr_in>.size)) }
    }
    return r == 0
}

let LOGPATH = (DATADIR as NSString).deletingLastPathComponent + "/server.log"

/// Starts the bundled server unless one is already listening; true once it answers (up to 30 s on a first start).
var STALE = false            // something on our port answers, but not with the page, and it could not be stopped
var LOGSTART: UInt64 = 0      // size of the log before this launch, so the error page shows only this attempt

/// GET a small JSON answer from the running server (nil if it doesn't answer in time).
func getJSON(_ path: String) -> Any? {
    guard let url = URL(string: "http://127.0.0.1:\(PORT)\(path)") else { return nil }
    var req = URLRequest(url: url); req.timeoutInterval = 3
    let sem = DispatchSemaphore(value: 0); var out: Any? = nil
    URLSession.shared.dataTask(with: req) { d, _, _ in
        if let d = d { out = try? JSONSerialization.jsonObject(with: d) }
        sem.signal()
    }.resume()
    _ = sem.wait(timeout: .now() + 4)
    return out
}
func bundledVersion() -> String {
    ((try? String(contentsOfFile: APPDIR + "/VERSION", encoding: .utf8)) ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
}
func shell(_ cmd: String, _ args: [String]) -> String {
    let p = Process(); p.executableURL = URL(fileURLWithPath: cmd); p.arguments = args
    let pipe = Pipe(); p.standardOutput = pipe; p.standardError = Pipe()
    do { try p.run() } catch { return "" }
    let d = pipe.fileHandleForReading.readDataToEndOfFile(); p.waitUntilExit()
    return String(decoding: d, as: UTF8.self)
}
/// After an update the previous version's server may still be running in the background (it outlives the window).
/// Replace it with this version's, unless it is in the middle of an analysis: then the update applies next launch.
func replaceOlderServer() {
    let want = bundledVersion()
    guard !want.isEmpty, let v = getJSON("/api/version") as? [String: Any], let have = v["version"] as? String,
          have != want, have != "dev" else { return }
    if let running = getJSON("/api/running") as? [Any], !running.isEmpty { return }
    let pids = shell("/usr/sbin/lsof", ["-tiTCP:\(PORT)", "-sTCP:LISTEN"]).split(whereSeparator: { $0 == "\n" }).compactMap { Int32($0) }
    for pid in pids {
        // only a Dou Hua server (python … server.py), never anything else on the port
        let cmd = shell("/bin/ps", ["-o", "command=", "-p", String(pid)])
        if cmd.contains("server.py") && cmd.lowercased().contains("python") { kill(pid, SIGTERM) }
    }
    for _ in 0..<50 { if !serverUp() { break }; usleep(100_000) }
}

/// The page answers with 200. A server whose files have disappeared does not: macOS runs an app opened straight from
/// Downloads (or a chat app's folder) from a temporary copy and removes it later, while the server outlives the window.
func pageOK() -> Bool {
    guard let url = URL(string: "http://127.0.0.1:\(PORT)/") else { return false }
    var req = URLRequest(url: url); req.timeoutInterval = 3
    let sem = DispatchSemaphore(value: 0); var ok = false
    URLSession.shared.dataTask(with: req) { _, r, _ in ok = ((r as? HTTPURLResponse)?.statusCode ?? 0) == 200; sem.signal() }.resume()
    _ = sem.wait(timeout: .now() + 4)
    return ok
}
func stopOurServer() {
    let pids = shell("/usr/sbin/lsof", ["-tiTCP:\(PORT)", "-sTCP:LISTEN"]).split(whereSeparator: { $0 == "\n" }).compactMap { Int32($0) }
    for pid in pids {
        let cmd = shell("/bin/ps", ["-o", "command=", "-p", String(pid)])
        if cmd.contains("server.py") && cmd.lowercased().contains("python") { kill(pid, SIGTERM) }
    }
    for _ in 0..<50 { if !serverUp() { break }; usleep(100_000) }
}
/// Copy the bundled server out of the app, so it keeps working wherever the app itself is (or stops being).
/// File by file with plain reads and writes (a whole-folder clone can stall), and never longer than 15 s:
/// if the copy can't finish, the server runs from inside the app as before.
func copyTree(_ src: String, _ dst: String) -> Bool {
    let fm = FileManager.default
    guard let items = fm.enumerator(atPath: src) else { return false }
    do {
        try fm.createDirectory(atPath: dst, withIntermediateDirectories: true)
        while let rel = items.nextObject() as? String {
            if rel.hasPrefix("__pycache__") || rel.contains("/__pycache__") { continue }
            let s = src + "/" + rel, d = dst + "/" + rel
            var isDir: ObjCBool = false
            guard fm.fileExists(atPath: s, isDirectory: &isDir) else { continue }
            if isDir.boolValue { try fm.createDirectory(atPath: d, withIntermediateDirectories: true); continue }
            guard let data = fm.contents(atPath: s), fm.createFile(atPath: d, contents: data) else { return false }
        }
        return true
    } catch { return false }
}
func installServer() -> String {
    let fm = FileManager.default
    let dest = HOME + "/Library/Application Support/Science Desk/server"
    let tmp = dest + ".new"
    var ok = false
    let done = DispatchSemaphore(value: 0)
    DispatchQueue.global().async {
        try? fm.removeItem(atPath: tmp)
        if copyTree(APPDIR, tmp) && fm.fileExists(atPath: tmp + "/server.py") {
            try? fm.removeItem(atPath: dest)
            ok = (try? fm.moveItem(atPath: tmp, toPath: dest)) != nil
        }
        done.signal()
    }
    if done.wait(timeout: .now() + 15) == .timedOut { return APPDIR }
    if ok { return dest }
    try? fm.removeItem(atPath: tmp)
    return fm.fileExists(atPath: APPDIR + "/server.py") ? APPDIR : dest
}

func startServer() -> Bool {
    if serverUp() { replaceOlderServer() }
    if serverUp() && !pageOK() { stopOurServer() }      // its files are gone: start a fresh one
    if serverUp() { if pageOK() { return true }; STALE = true; return false }
    LOGSTART = (try? FileManager.default.attributesOfItem(atPath: LOGPATH)[.size] as? UInt64) ?? 0
    let srv = installServer()
    let py = findPython()
    let p = Process()
    p.executableURL = URL(fileURLWithPath: "/bin/zsh")
    // login shell so `claude` and `ssh` are on PATH; nohup + & so the server outlives this window
    p.arguments = ["-lc", "cd '\(srv)' && CSV_HOME='\(DATADIR)' nohup '\(py)' server.py >> '\(LOGPATH)' 2>&1 &"]
    try? p.run()
    p.waitUntilExit()
    for _ in 0..<150 { if serverUp() { return true }; usleep(200_000) }
    return false
}

func htmlEsc(_ s: String) -> String {
    s.replacingOccurrences(of: "&", with: "&amp;").replacingOccurrences(of: "<", with: "&lt;").replacingOccurrences(of: ">", with: "&gt;")
}
func logTail(_ n: Int) -> String {
    guard let all = FileManager.default.contents(atPath: LOGPATH) else { return "" }
    let d = LOGSTART > 0 && LOGSTART < UInt64(all.count) ? all.suffix(from: Int(LOGSTART)) : all
    let s = String(decoding: d.suffix(20000), as: UTF8.self).trimmingCharacters(in: .whitespacesAndNewlines)
    return s.split(separator: "\n", omittingEmptySubsequences: false).suffix(n).joined(separator: "\n")
}
let PAGE_CSS = """
body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#fdfdfc;color:#0b0b0b;
font:14px/1.5 -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif}
@media (prefers-color-scheme:dark){body{background:#1f1e1d;color:#f5f4f1} pre{background:#151515!important;color:#ceccc6!important}}
.box{max-width:680px;padding:32px} h1{font:500 22px/1.3 Georgia,serif;margin:0 0 10px} p{margin:0 0 10px;color:#7b7974}
a{color:#2a78d6;text-decoration:none;margin-right:18px} pre{background:#f4f4f1;border-radius:8px;padding:12px;font:12px/1.45 Menlo,monospace;
white-space:pre-wrap;max-height:300px;overflow:auto;color:#373734}
"""
func startingPage() -> String {
    "<html><head><meta charset=utf-8><style>\(PAGE_CSS)</style></head><body><div class=box><h1>Dou Hua</h1><p>Starting…</p></div></body></html>"
}
func errorPage() -> String {
    let tail = logTail(25)
    var hint = "The app's local server didn't start."
    if STALE {
        hint = "An older copy of Dou Hua is still running in the background and can't be used. Quit Dou Hua, open Terminal, run:  kill $(lsof -tiTCP:\(PORT) -sTCP:LISTEN)  then open Dou Hua again."
    } else if tail.contains("xcode-select") || tail.contains("developer tools") || tail.contains("command not found") || tail.contains("No such file or directory: '/usr/bin/python3'") {
        hint = "This Mac needs Python 3. If macOS offered to install the command line developer tools, click Install, wait until it finishes, then click Try again. You can also install Python 3 from python.org."
    } else if tail.contains("Address already in use") {
        hint = "Another program is using port \(PORT). Quit it (or another copy of Dou Hua), then click Try again."
    } else if tail.contains("Traceback") || tail.contains("Error") {
        hint = "The app's local server stopped with an error. Please send the lines below to whoever gave you this app."
    }
    return "<html><head><meta charset=utf-8><style>\(PAGE_CSS)</style></head><body><div class=box><h1>Dou Hua couldn't start</h1><p>\(htmlEsc(hint))</p>" +
        "<p><a href='sciencedesk://retry'>Try again</a><a href='sciencedesk://log'>Show the log file</a></p>" +
        (tail.isEmpty ? "" : "<pre>\(htmlEsc(tail))</pre>") + "<p style='font-size:12px'>Log: \(htmlEsc(LOGPATH))</p></div>" +
        "<script>var p=document.querySelector('pre');if(p)p.scrollTop=p.scrollHeight;</script></body></html>"
}

class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate, WKScriptMessageHandler, UNUserNotificationCenterDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var dockFrames: [NSImage] = []
    var dockTimer: Timer?
    var dockI = 0

    /// The Dock icon runs: the bichon's stride, frame by frame, while the app is open (macOS shows the still icon elsewhere).
    func startDockAnimation() {
        guard let dir = Bundle.main.resourceURL?.appendingPathComponent("anim") else { return }
        dockFrames = (0..<64).compactMap { NSImage(contentsOf: dir.appendingPathComponent(String(format: "f%02d.png", $0))) }
        guard dockFrames.count > 1 else { return }
        let t = Timer(timeInterval: 0.07, repeats: true) { [weak self] _ in
            guard let self = self, !self.dockFrames.isEmpty else { return }
            self.dockI = (self.dockI + 1) % self.dockFrames.count
            NSApp.applicationIconImage = self.dockFrames[self.dockI]
        }
        RunLoop.main.add(t, forMode: .common)
        dockTimer = t
    }

    func applicationDidFinishLaunching(_ n: Notification) {
        buildMenu()
        startDockAnimation()
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .default()
        cfg.preferences.setValue(true, forKey: "developerExtrasEnabled")
        cfg.userContentController.add(self, name: "sd")        // page → app: system dictation, notifications
        UNUserNotificationCenter.current().delegate = self
        web = WKWebView(frame: .zero, configuration: cfg)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsMagnification = true
        web.setValue(false, forKey: "drawsBackground")

        let frame = NSScreen.main.map { $0.visibleFrame.insetBy(dx: 40, dy: 30) } ?? NSRect(x: 0, y: 0, width: 1440, height: 900)
        window = NSWindow(contentRect: frame, styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
                          backing: .buffered, defer: false)
        window.title = "Dou Hua"
        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.backgroundColor = NSColor(red: 253/255, green: 253/255, blue: 252/255, alpha: 1)
        window.setFrameAutosaveName("ClaudeScienceLocalMain")
        window.minSize = NSSize(width: 900, height: 560)
        let host = NSView()
        window.contentView = host
        web.translatesAutoresizingMaskIntoConstraints = false
        host.addSubview(web)
        // leave room for the traffic lights: the page starts under the title bar strip
        NSLayoutConstraint.activate([
            web.leadingAnchor.constraint(equalTo: host.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: host.trailingAnchor),
            web.bottomAnchor.constraint(equalTo: host.bottomAnchor),
            web.topAnchor.constraint(equalTo: host.topAnchor, constant: 28),
        ])
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        boot()
    }

    // ---- start: a "Starting…" page, then the app, or a page that says what went wrong (never a blank window)
    var failures = 0
    func boot() {
        STALE = false
        web.loadHTMLString(startingPage(), baseURL: nil)
        DispatchQueue.global().async {
            let ok = startServer()
            DispatchQueue.main.async {
                if ok { self.web.load(URLRequest(url: URL(string: URLSTR)!)) }
                else { self.web.loadHTMLString(errorPage(), baseURL: nil) }
            }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }

    func applicationShouldHandleReopen(_ s: NSApplication, hasVisibleWindows f: Bool) -> Bool {
        window.makeKeyAndOrderFront(nil); return true
    }

    // ---- page → app bridge (window.webkit.messageHandlers.sd)
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let d = m.body as? [String: Any], let cmd = d["cmd"] as? String else { return }
        switch cmd {
        case "dictate":     // macOS's own dictation into the focused text field (Edit ▸ Start Dictation)
            window.makeKeyAndOrderFront(nil)
            NSApp.sendAction(Selector(("startDictation:")), to: nil, from: nil)
        case "notify":
            let title = d["title"] as? String ?? "Dou Hua", body = d["body"] as? String ?? ""
            let center = UNUserNotificationCenter.current()
            center.requestAuthorization(options: [.alert, .sound]) { ok, _ in
                guard ok else { return }
                let c = UNMutableNotificationContent(); c.title = title; c.body = body
                if let h = d["hash"] as? String { c.userInfo = ["hash": h] }
                center.add(UNNotificationRequest(identifier: UUID().uuidString, content: c, trigger: nil))
            }
        default: break
        }
    }
    // a click on a notification brings the window back and opens that session
    func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        NSApp.activate(ignoringOtherApps: true); window.makeKeyAndOrderFront(nil)
        if let h = r.notification.request.content.userInfo["hash"] as? String, h.hasPrefix("#/") {
            web.evaluateJavaScript("location.hash = \(String(reflecting: h))", completionHandler: nil)
        }
        done()
    }
    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification, withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) {
        done([.banner, .sound])
    }

    // ---- menus
    func buildMenu() {
        let main = NSMenu()
        func add(_ title: String, _ items: [NSMenuItem]) {
            let mi = NSMenuItem(); let m = NSMenu(title: title); items.forEach { m.addItem($0) }; mi.submenu = m; main.addItem(mi)
        }
        func item(_ t: String, _ a: Selector?, _ k: String, _ mods: NSEvent.ModifierFlags = .command) -> NSMenuItem {
            let i = NSMenuItem(title: t, action: a, keyEquivalent: k); i.keyEquivalentModifierMask = mods; return i
        }
        add("Dou Hua", [item("About Dou Hua", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), ""),
                               .separator(), item("Hide", #selector(NSApplication.hide(_:)), "h"),
                               item("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]),
                               .separator(), item("Quit", #selector(NSApplication.terminate(_:)), "q")])
        add("Edit", [item("Undo", Selector(("undo:")), "z"), item("Redo", Selector(("redo:")), "Z"), .separator(),
                     item("Cut", #selector(NSText.cut(_:)), "x"), item("Copy", #selector(NSText.copy(_:)), "c"),
                     item("Paste", #selector(NSText.paste(_:)), "v"), item("Select All", #selector(NSText.selectAll(_:)), "a"),
                     .separator(), item("Start Dictation…", Selector(("startDictation:")), "")])
        add("View", [item("Reload", #selector(reload), "r"), .separator(),
                     item("Actual Size", #selector(zoomReset), "0"), item("Zoom In", #selector(zoomIn), "="),
                     item("Zoom Out", #selector(zoomOut), "-"), .separator(),
                     item("Open in Browser", #selector(openInBrowser), "o", [.command, .shift])])
        add("Window", [item("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"),
                       item("Close", #selector(NSWindow.performClose(_:)), "w")])
        NSApp.mainMenu = main
    }
    @objc func reload() { web.reload() }
    @objc func zoomIn() { web.pageZoom = min(2, web.pageZoom + 0.1) }
    @objc func zoomOut() { web.pageZoom = max(0.5, web.pageZoom - 0.1) }
    @objc func zoomReset() { web.pageZoom = 1 }
    @objc func openInBrowser() { if let u = web.url { NSWorkspace.shared.open(u) } }

    // ---- navigation: keep the app's own pages inside, send everything else to the browser
    // only this app's own server stays in the window; Claude Science (localhost:8765) and everything else opens in the browser
    func isLocal(_ u: URL?) -> Bool { (u?.host == "127.0.0.1" || u?.host == "localhost") && (u?.port ?? 80) == PORT }

    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let u = a.request.url, u.scheme == "sciencedesk" {          // links on the start / error page
            decisionHandler(.cancel)
            if u.host == "retry" { failures = 0; boot() }
            else if u.host == "log" { NSWorkspace.shared.activateFileViewerSelecting([URL(fileURLWithPath: LOGPATH)]) }
            return
        }
        if a.shouldPerformDownload { decisionHandler(.download); return }
        if let u = a.request.url, !isLocal(u), a.navigationType == .linkActivated || a.targetFrame == nil {
            NSWorkspace.shared.open(u); decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    func webView(_ w: WKWebView, decidePolicyFor r: WKNavigationResponse, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if let h = r.response as? HTTPURLResponse,
           let cd = h.value(forHTTPHeaderField: "Content-Disposition"), cd.lowercased().hasPrefix("attachment") {
            decisionHandler(.download); return
        }
        decisionHandler(r.canShowMIMEType ? .allow : .download)
    }

    func webView(_ w: WKWebView, navigationAction: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func webView(_ w: WKWebView, navigationResponse: WKNavigationResponse, didBecome d: WKDownload) { d.delegate = self }

    func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename name: String, completionHandler: @escaping (URL?) -> Void) {
        let dir = FileManager.default.urls(for: .downloadsDirectory, in: .userDomainMask)[0]
        var dest = dir.appendingPathComponent(name)
        var k = 1
        while FileManager.default.fileExists(atPath: dest.path) {
            let base = (name as NSString).deletingPathExtension, ext = (name as NSString).pathExtension
            dest = dir.appendingPathComponent(ext.isEmpty ? "\(base)-\(k)" : "\(base)-\(k).\(ext)"); k += 1
        }
        completionHandler(dest)
    }
    func downloadDidFinish(_ d: WKDownload) {
        NSApp.requestUserAttention(.informationalRequest)
    }

    // window.open(...) → local pages in a new app window, others in the browser
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        guard let u = a.request.url else { return nil }
        if !isLocal(u) { NSWorkspace.shared.open(u); return nil }
        let p = u.path
        if p.hasPrefix("/api/export") || p.hasPrefix("/api/artzip") || p.hasPrefix("/api/ccexport") {
            w.load(URLRequest(url: u)); return nil         // becomes a download
        }
        let v = WKWebView(frame: .zero, configuration: c)
        v.navigationDelegate = self; v.uiDelegate = self
        let win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1000, height: 760), styleMask: [.titled, .closable, .resizable, .miniaturizable], backing: .buffered, defer: false)
        win.contentView = v; win.center(); win.isReleasedWhenClosed = false
        win.title = u.lastPathComponent.removingPercentEncoding ?? "Preview"
        win.makeKeyAndOrderFront(nil)
        return v
    }

    // ---- JS dialogs and file pickers
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = NSAlert(); a.messageText = m; a.runModal(); completionHandler()
    }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert(); a.messageText = m; a.addButton(withTitle: "OK"); a.addButton(withTitle: "Cancel")
        completionHandler(a.runModal() == .alertFirstButtonReturn)
    }
    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt p: String, defaultText d: String?, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let a = NSAlert(); a.messageText = p
        let t = NSTextField(frame: NSRect(x: 0, y: 0, width: 300, height: 24)); t.stringValue = d ?? ""
        a.accessoryView = t; a.addButton(withTitle: "OK"); a.addButton(withTitle: "Cancel")
        completionHandler(a.runModal() == .alertFirstButtonReturn ? t.stringValue : nil)
    }
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel(); o.allowsMultipleSelection = p.allowsMultipleSelection; o.canChooseDirectories = false
        o.beginSheetModal(for: window) { r in completionHandler(r == .OK ? o.urls : nil) }
    }
    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(o.host == "127.0.0.1" ? .grant : .deny)
    }
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
        guard w === web, (e as NSError).code != NSURLErrorCancelled else { return }
        failures += 1                       // the server went away: restart it once, then explain instead of retrying forever
        if failures <= 1 { boot() } else { web.loadHTMLString(errorPage(), baseURL: nil) }
    }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) { if w === web, isLocal(w.url) { failures = 0 } }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
