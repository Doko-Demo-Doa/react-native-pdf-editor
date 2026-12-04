internal import Foundation
internal import NitroModules
internal import UniformTypeIdentifiers
#if canImport(UIKit)
internal import UIKit
#endif

#if canImport(UIKit)
@MainActor
private final class PdfPickerDelegate: NSObject, UIDocumentPickerDelegate {
  private var onResult: ((PickedPdf?) -> Void)?

  init(onResult: @escaping (PickedPdf?) -> Void) {
    self.onResult = onResult
  }

  func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
    guard let url = urls.first else {
      complete(nil)
      return
    }
    let accessing = url.startAccessingSecurityScopedResource()
    defer {
      if accessing {
        url.stopAccessingSecurityScopedResource()
      }
    }

    let fileName = url.lastPathComponent.isEmpty ? "document.pdf" : url.lastPathComponent
    let tempDir = URL(fileURLWithPath: NSTemporaryDirectory(), isDirectory: true)
    let destURL = tempDir.appendingPathComponent("picked-\(UUID().uuidString).pdf")

    do {
      if FileManager.default.fileExists(atPath: destURL.path) {
        try FileManager.default.removeItem(at: destURL)
      }
      try FileManager.default.copyItem(at: url, to: destURL)
      let attrs = try FileManager.default.attributesOfItem(atPath: destURL.path)
      let size = (attrs[.size] as? NSNumber)?.doubleValue ?? 0
      complete(PickedPdf(path: destURL.path, name: fileName, sizeBytes: size))
    } catch {
      complete(nil)
    }
  }

  func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
    complete(nil)
  }

  private func complete(_ value: PickedPdf?) {
    let callback = onResult
    onResult = nil
    callback?(value)
  }
}

@MainActor
private func findTopViewController() -> UIViewController? {
  let scenes = UIApplication.shared.connectedScenes
    .compactMap { $0 as? UIWindowScene }
  let keyWindow = scenes
    .flatMap { $0.windows }
    .first { $0.isKeyWindow }
    ?? scenes.flatMap { $0.windows }.first
  var top = keyWindow?.rootViewController
  while let presented = top?.presentedViewController {
    top = presented
  }
  return top
}
#endif

final class HybridExampleFs: HybridExampleFsSpec {
  #if canImport(UIKit)
  private var activePickerDelegate: PdfPickerDelegate?
  #endif

  func getTempDirectory() throws -> String {
    let dir = NSTemporaryDirectory()
    return dir.hasSuffix("/") ? String(dir.dropLast()) : dir
  }

  func getFileSize(path: String) throws -> Double {
    let attrs = try? FileManager.default.attributesOfItem(atPath: path)
    return (attrs?[.size] as? NSNumber)?.doubleValue ?? 0
  }

  func pickPdf() throws -> any Promise<PickedPdf?> {
    let promise = Promise___ExampleFs__SwiftContainer_swift__Optional___ExampleFs__PickedPdf_.pending()
    #if canImport(UIKit)
    DispatchQueue.main.async {
      guard let presenter = findTopViewController() else {
        promise.resolve(result: nil)
        return
      }
      let picker = UIDocumentPickerViewController(forOpeningContentTypes: [UTType.pdf], asCopy: true)
      picker.allowsMultipleSelection = false
      let delegate = PdfPickerDelegate { [weak self] picked in
        self?.activePickerDelegate = nil
        promise.resolve(result: picked)
      }
      self.activePickerDelegate = delegate
      picker.delegate = delegate
      presenter.present(picker, animated: true)
    }
    #else
    promise.resolve(result: nil)
    #endif
    return promise
  }

  func shareFile(path: String) throws -> any Promise<Void> {
    let promise = Promise_void.pending()
    #if canImport(UIKit)
    DispatchQueue.main.async {
      guard let presenter = findTopViewController() else {
        promise.resolve()
        return
      }
      let url = URL(fileURLWithPath: path)
      let controller = UIActivityViewController(activityItems: [url], applicationActivities: nil)
      if let popover = controller.popoverPresentationController {
        popover.sourceView = presenter.view
        popover.sourceRect = CGRect(
          x: presenter.view.bounds.midX,
          y: presenter.view.bounds.midY,
          width: 1,
          height: 1
        )
      }
      controller.completionWithItemsHandler = { _, _, _, _ in
        promise.resolve()
      }
      presenter.present(controller, animated: true)
    }
    #else
    promise.resolve()
    #endif
    return promise
  }

  func captureSignature(title: String?) throws -> any Promise<String?> {
    let promise = Promise_swift__Optional_swift__String_.pending()
    #if canImport(UIKit) && canImport(PencilKit)
    let resolvedTitle = title ?? "Draw Signature"
    DispatchQueue.main.async {
      guard let presenter = findTopViewController() else {
        promise.resolve(result: nil)
        return
      }
      let pad = PencilKitSignatureController(title: resolvedTitle) { base64 in
        promise.resolve(result: base64)
      }
      let nav = UINavigationController(rootViewController: pad)
      nav.modalPresentationStyle = .pageSheet
      nav.presentationController?.delegate = pad
      presenter.present(nav, animated: true)
    }
    #else
    promise.resolve(result: nil)
    #endif
    return promise
  }

  func getOrCreateSigningCertificate(commonName: String) throws -> any Promise<String> {
    return Promise_swift__String.parallel {
      return try SelfSignedCertSigner.shared.getOrCreateCertificate(commonName: commonName)
    }
  }

  func signDigest(digestBase64: String) throws -> any Promise<String> {
    return Promise_swift__String.parallel {
      return try SelfSignedCertSigner.shared.signDigest(digestBase64: digestBase64)
    }
  }
}
