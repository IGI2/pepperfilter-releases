import AppKit
import WebKit

// One isolated window and tab, with no network requests or access to Safari data.
@MainActor
final class Fixture: NSObject, WKWebExtensionControllerDelegate, WKWebExtensionTab, WKWebExtensionWindow {
    let page: WKWebView
    private(set) var settings: WKWebView?

    init(controller: WKWebExtensionController) {
        let config = WKWebViewConfiguration()
        config.webExtensionController = controller
        config.websiteDataStore = .nonPersistent()
        page = WKWebView(frame: CGRect(x: 0, y: 0, width: 900, height: 600), configuration: config)
        super.init()
        controller.delegate = self
    }

    func webExtensionController(_ controller: WKWebExtensionController,
                                openWindowsFor context: WKWebExtensionContext) -> [any WKWebExtensionWindow] { [self] }
    func webExtensionController(_ controller: WKWebExtensionController,
                                focusedWindowFor context: WKWebExtensionContext) -> (any WKWebExtensionWindow)? { self }
    func webExtensionController(_ controller: WKWebExtensionController,
                                openOptionsPageFor context: WKWebExtensionContext,
                                completionHandler: @escaping (Error?) -> Void) {
        let view = WKWebView(frame: CGRect(x: 0, y: 0, width: 375, height: 700),
                             configuration: context.webViewConfiguration!)
        settings = view
        view.load(URLRequest(url: context.optionsPageURL!))
        completionHandler(nil)
    }
    func tabs(for context: WKWebExtensionContext) -> [any WKWebExtensionTab] { [self] }
    func activeTab(for context: WKWebExtensionContext) -> (any WKWebExtensionTab)? { self }
    func window(for context: WKWebExtensionContext) -> (any WKWebExtensionWindow)? { self }
    func webView(for context: WKWebExtensionContext) -> WKWebView? { page }
}

@main
struct WebKitSmoke {
    @MainActor
    static func check(_ view: WKWebView, _ condition: String) async throws {
        for _ in 0..<100 {
            if (try? await view.evaluateJavaScript(condition)) as? Bool == true { return }
            try await Task.sleep(for: .milliseconds(50))
        }
        throw NSError(domain: "WebKitSmoke", code: 1, userInfo: [
            NSLocalizedDescriptionKey: "Timed out on \(view.url?.absoluteString ?? "blank") checking \(condition)"
        ])
    }

    @MainActor
    static func run() async throws {
        guard CommandLine.arguments.count == 2 else {
            print("Usage: pepperfilter-webkit <safari.zip>")
            exit(2)
        }
        _ = NSApplication.shared
        WKWebExtension.MatchPattern.registerCustomURLScheme("safari-web-extension")
        let archive = URL(fileURLWithPath: CommandLine.arguments[1]).absoluteURL
        let ext = try await WKWebExtension(resourceBaseURL: archive)
        let context = WKWebExtensionContext(for: ext)
        let controller = WKWebExtensionController(configuration: .nonPersistent())
        let fixture = Fixture(controller: controller)
        context.hasAccessToPrivateData = true
        context.baseURL = URL(string: "safari-web-extension://local/")!
        for permission in ext.requestedPermissions { context.setPermissionStatus(.grantedExplicitly, for: permission) }
        for pattern in ext.requestedPermissionMatchPatterns { context.setPermissionStatus(.grantedExplicitly, for: pattern) }
        try controller.load(context)
        defer { try? controller.unload(context) }
        try await context.loadBackgroundContent()
        precondition(ext.errors.isEmpty && !ext.hasPersistentBackgroundContent)
        let url = URL(string: "https://www.pepper.pl/")!
        precondition(context.hasInjectedContent(for: url))
        precondition(!context.hasInjectedContent(for: URL(string: "https://example.com/")!))
        print("Manifest and background loaded")
        let page = fixture.page
        page.loadHTMLString("""
            <!doctype html><article class="thread" id="thread_1001"><a class="thread-title" href="/promocje/test-1001">Headphones</a></article>
            <article class="thread" id="thread_1002"><a class="thread-title" href="/promocje/test-1002">Speaker</a></article>
            """, baseURL: url)
        try await check(page, "document.querySelectorAll('.pepperfilter-actions').length === 2")
        print("Deal controls injected")
        let popup = WKWebView(frame: CGRect(x: 0, y: 0, width: 376, height: 600), configuration: context.webViewConfiguration!)
        popup.load(URLRequest(url: context.baseURL.appendingPathComponent("panel.html")))
        try await check(popup, "document.getElementById('stats').textContent.includes('0 z 2')")
        _ = try await popup.evaluateJavaScript("document.getElementById('term').value = 'phone'; document.querySelector('#phrase button').click()")
        try await check(page, "document.querySelector('#thread_1001').style.display === 'none' && document.querySelector('#thread_1002').style.display === ''")
        try await check(popup, "document.getElementById('stats').textContent.includes('1 z 2')")
        print("Popup, messaging and filters passed")
        _ = try await popup.evaluateJavaScript("document.getElementById('options').click()")
        for _ in 0..<100 where fixture.settings == nil {
            try await Task.sleep(for: .milliseconds(50))
        }
        guard let settings = fixture.settings else {
            throw NSError(domain: "WebKitSmoke", code: 2, userInfo: [
                NSLocalizedDescriptionKey: "The toolbar did not open settings"
            ])
        }
        try await check(settings, "document.getElementById('titles').value === 'phone' && document.getElementById('sync').hidden")
        for section in ["lists", "limits", "advanced", "preferences", "profilesPage"] {
            _ = try await settings.evaluateJavaScript("document.querySelector('[data-section=\(section)]').click()")
            try await check(settings, "!document.getElementById('\(section)').hidden && document.documentElement.scrollWidth <= innerWidth")
        }
        _ = try await settings.evaluateJavaScript("document.getElementById('name').value = 'Test'; document.getElementById('snapshot').click()")
        try await check(settings, "document.getElementById('profiles').options[0]?.text === 'Test'")
        _ = try await settings.evaluateJavaScript("document.getElementById('active').click()")
        try await check(page, "document.querySelector('#thread_1001').style.display === ''")
        print("Settings, narrow layout, profiles, storage and pause passed")
    }

    static func main() async {
        do { try await run() }
        catch {
            print(error.localizedDescription)
            exit(1)
        }
    }
}
