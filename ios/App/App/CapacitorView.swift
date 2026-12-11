import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        MongViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// The web view, plus the one thing mong needs from the phone that the web page cannot ask for itself.
final class MongViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(KeepAwakePlugin())
    }
}

/// Keeps the screen on while a scene is showing (src/lib/native.ts, `nativeKeepAwake`).
@objc(KeepAwakePlugin)
final class KeepAwakePlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "KeepAwakePlugin"
    let jsName = "KeepAwake"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)
    ]

    @objc func set(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }
}
