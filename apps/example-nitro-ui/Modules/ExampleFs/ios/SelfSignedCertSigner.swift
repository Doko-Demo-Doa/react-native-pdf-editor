internal import Foundation
internal import Security

enum SignerError: LocalizedError {
  case keyGenerationFailed(String)
  case publicKeyExportFailed(String)
  case signingFailed(String)
  case invalidDigest
  case missingKey

  var errorDescription: String? {
    switch self {
    case .keyGenerationFailed(let detail):
      return "Failed to generate EC P-256 signing key: \(detail)"
    case .publicKeyExportFailed(let detail):
      return "Failed to export public key: \(detail)"
    case .signingFailed(let detail):
      return "Failed to sign digest: \(detail)"
    case .invalidDigest:
      return "Digest is not valid Base64"
    case .missingKey:
      return "No signing key initialized. Call getOrCreateSigningCertificate first."
    }
  }
}

/// Minimal DER encoder for building a valid RFC 5280 self-signed X.509 v3
/// certificate backed by an Apple Security.framework EC P-256 keypair.
private enum DER {
  static func length(_ count: Int) -> Data {
    if count < 0x80 {
      return Data([UInt8(count)])
    }
    var bytes: [UInt8] = []
    var value = count
    while value > 0 {
      bytes.insert(UInt8(value & 0xff), at: 0)
      value >>= 8
    }
    return Data([UInt8(0x80 | bytes.count)] + bytes)
  }

  static func tlv(_ tag: UInt8, _ content: Data) -> Data {
    var out = Data([tag])
    out.append(length(content.count))
    out.append(content)
    return out
  }

  static func sequence(_ items: [Data]) -> Data {
    var body = Data()
    for item in items { body.append(item) }
    return tlv(0x30, body)
  }

  static func set(_ items: [Data]) -> Data {
    var body = Data()
    for item in items { body.append(item) }
    return tlv(0x31, body)
  }

  static func contextExplicit(_ tagNumber: UInt8, _ inner: Data) -> Data {
    return tlv(0xa0 | tagNumber, inner)
  }

  static func integer(_ bytes: Data) -> Data {
    var normalized = bytes
    // Ensure positive sign bit (prepend 0x00 if MSB is set)
    if let first = normalized.first, (first & 0x80) != 0 {
      normalized.insert(0x00, at: 0)
    }
    if normalized.isEmpty {
      normalized = Data([0x00])
    }
    return tlv(0x02, normalized)
  }

  static func smallInteger(_ value: UInt8) -> Data {
    return tlv(0x02, Data([value]))
  }

  static func bitString(_ bytes: Data, unusedBits: UInt8 = 0) -> Data {
    var content = Data([unusedBits])
    content.append(bytes)
    return tlv(0x03, content)
  }

  static func octetString(_ bytes: Data) -> Data {
    return tlv(0x04, bytes)
  }

  static func boolean(_ value: Bool) -> Data {
    return tlv(0x01, Data([value ? 0xff : 0x00]))
  }

  static func utf8String(_ value: String) -> Data {
    return tlv(0x0c, Data(value.utf8))
  }

  static func utcTime(_ date: Date) -> Data {
    let formatter = DateFormatter()
    formatter.calendar = Calendar(identifier: .gregorian)
    formatter.locale = Locale(identifier: "en_US_POSIX")
    formatter.timeZone = TimeZone(secondsFromGMT: 0)
    formatter.dateFormat = "yyMMddHHmmss'Z'"
    return tlv(0x17, Data(formatter.string(from: date).utf8))
  }

  static func oid(_ components: [UInt64]) -> Data {
    precondition(components.count >= 2)
    var out = Data([UInt8(components[0] * 40 + components[1])])
    for component in components.dropFirst(2) {
      var encoded: [UInt8] = [UInt8(component & 0x7f)]
      var remaining = component >> 7
      while remaining > 0 {
        encoded.insert(UInt8((remaining & 0x7f) | 0x80), at: 0)
        remaining >>= 7
      }
      out.append(contentsOf: encoded)
    }
    return tlv(0x06, out)
  }
}

final class SelfSignedCertSigner: @unchecked Sendable {
  static let shared = SelfSignedCertSigner()

  private let lock = NSLock()
  private var cachedCommonName: String?
  private var cachedPrivateKey: SecKey?
  private var cachedCertBase64: String?

  func getOrCreateCertificate(commonName: String) throws -> String {
    let sanitized = commonName.trimmingCharacters(in: .whitespacesAndNewlines)
    let cn = sanitized.isEmpty ? "NitroUI Signer" : sanitized

    lock.lock()
    defer { lock.unlock() }

    if cachedCommonName == cn, let cert = cachedCertBase64, cachedPrivateKey != nil {
      return cert
    }

    let attributes: [String: Any] = [
      kSecAttrKeyType as String: kSecAttrKeyTypeECSECPrimeRandom,
      kSecAttrKeySizeInBits as String: 256,
    ]
    var keyError: Unmanaged<CFError>?
    guard let privateKey = SecKeyCreateRandomKey(attributes as CFDictionary, &keyError) else {
      throw SignerError.keyGenerationFailed(keyError?.takeRetainedValue().localizedDescription ?? "unknown")
    }
    guard let publicKey = SecKeyCopyPublicKey(privateKey) else {
      throw SignerError.publicKeyExportFailed("SecKeyCopyPublicKey returned nil")
    }
    var pubError: Unmanaged<CFError>?
    guard let publicKeyData = SecKeyCopyExternalRepresentation(publicKey, &pubError) as Data? else {
      throw SignerError.publicKeyExportFailed(pubError?.takeRetainedValue().localizedDescription ?? "unknown")
    }

    let certDer = try buildSelfSignedCertificate(
      commonName: cn,
      organization: "NitroUI PDF Editor",
      publicKeyUncompressed: publicKeyData,
      privateKey: privateKey
    )
    let certBase64 = certDer.base64EncodedString()

    cachedCommonName = cn
    cachedPrivateKey = privateKey
    cachedCertBase64 = certBase64
    return certBase64
  }

  func signDigest(digestBase64: String) throws -> String {
    guard let digestData = Data(base64Encoded: digestBase64) else {
      throw SignerError.invalidDigest
    }

    lock.lock()
    let privateKey = cachedPrivateKey
    lock.unlock()

    guard let key = privateKey else {
      throw SignerError.missingKey
    }

    var signError: Unmanaged<CFError>?
    guard let signature = SecKeyCreateSignature(
      key,
      .ecdsaSignatureDigestX962,
      digestData as CFData,
      &signError
    ) as Data? else {
      throw SignerError.signingFailed(signError?.takeRetainedValue().localizedDescription ?? "unknown")
    }
    return signature.base64EncodedString()
  }

  private func buildSelfSignedCertificate(
    commonName: String,
    organization: String,
    publicKeyUncompressed: Data,
    privateKey: SecKey
  ) throws -> Data {
    // ecdsa-with-SHA256: 1.2.840.10045.4.3.2
    let ecdsaWithSha256Alg = DER.sequence([
      DER.oid([1, 2, 840, 10045, 4, 3, 2])
    ])

    // Subject / Issuer DN: CN=<commonName>, O=<organization>
    let cnAttr = DER.set([
      DER.sequence([DER.oid([2, 5, 4, 3]), DER.utf8String(commonName)])
    ])
    let orgAttr = DER.set([
      DER.sequence([DER.oid([2, 5, 4, 10]), DER.utf8String(organization)])
    ])
    let name = DER.sequence([cnAttr, orgAttr])

    // Validity: now - 5 minutes to now + 2 years
    let now = Date()
    let notBefore = now.addingTimeInterval(-300)
    let notAfter = now.addingTimeInterval(60 * 60 * 24 * 365 * 2)
    let validity = DER.sequence([DER.utcTime(notBefore), DER.utcTime(notAfter)])

    // SubjectPublicKeyInfo: id-ecPublicKey (1.2.840.10045.2.1) + prime256v1 (1.2.840.10045.3.1.7)
    let spki = DER.sequence([
      DER.sequence([
        DER.oid([1, 2, 840, 10045, 2, 1]),
        DER.oid([1, 2, 840, 10045, 3, 1, 7]),
      ]),
      DER.bitString(publicKeyUncompressed),
    ])

    // KeyUsage extension (2.5.29.15): digitalSignature (bit 0) + nonRepudiation (bit 1) = 0xC0, 6 unused bits
    let keyUsageExt = DER.sequence([
      DER.oid([2, 5, 29, 15]),
      DER.boolean(true),
      DER.octetString(DER.bitString(Data([0xc0]), unusedBits: 6)),
    ])
    let extensions = DER.contextExplicit(3, DER.sequence([keyUsageExt]))

    var serialBytes = Data(count: 8)
    _ = serialBytes.withUnsafeMutableBytes { SecRandomCopyBytes(kSecRandomDefault, 8, $0.baseAddress!) }
    // Ensure positive and non-zero
    serialBytes[0] &= 0x7f
    if serialBytes[0] == 0 { serialBytes[0] = 0x01 }

    let tbsCertificate = DER.sequence([
      DER.contextExplicit(0, DER.smallInteger(2)), // v3
      DER.integer(serialBytes),
      ecdsaWithSha256Alg,
      name,
      validity,
      name,
      spki,
      extensions,
    ])

    var signError: Unmanaged<CFError>?
    guard let signature = SecKeyCreateSignature(
      privateKey,
      .ecdsaSignatureMessageX962SHA256,
      tbsCertificate as CFData,
      &signError
    ) as Data? else {
      throw SignerError.signingFailed(signError?.takeRetainedValue().localizedDescription ?? "unknown")
    }

    return DER.sequence([
      tbsCertificate,
      ecdsaWithSha256Alg,
      DER.bitString(signature),
    ])
  }
}
