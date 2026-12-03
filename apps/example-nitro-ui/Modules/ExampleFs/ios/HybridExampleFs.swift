internal import Foundation
internal import NitroModules

final class HybridExampleFs: HybridExampleFsSpec {
  func getTempDirectory() throws -> String {
    let dir = NSTemporaryDirectory()
    return dir.hasSuffix("/") ? String(dir.dropLast()) : dir
  }
}
