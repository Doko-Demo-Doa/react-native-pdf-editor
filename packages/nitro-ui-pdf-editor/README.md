# nitro-ui-pdf-editor

A fast **NitroUI** library for editing, manipulating, rendering, and digitally signing PDF documents natively on iOS and Android. Powered by a [PoDoFo](https://github.com/Doko-Demo-Doa/podofo) C++ fork and Nitro v1 (`nitro-core`), all PDF operations run completely offline on-device with **Swift Package Manager** support on iOS and Gradle on Android.

> **Looking for React Native?** See [`@doko/react-native-pdf-editor`](../react-native-pdf-editor/README.md) in the [nitro-pdf-editor](https://github.com/Doko-Demo-Doa/nitro-pdf-editor) monorepo.

[![npm version](https://img.shields.io/npm/v/nitro-ui-pdf-editor?style=for-the-badge&color=0f766e)](https://www.npmjs.com/package/nitro-ui-pdf-editor)
[![Maven Central](https://img.shields.io/maven-central/v/io.github.doko-demo-doa/podofo-android?style=for-the-badge&label=podofo-android&color=c71a36)](https://mvnrepository.com/artifact/io.github.doko-demo-doa/podofo-android)
[![SwiftPM](https://img.shields.io/badge/iOS-SwiftPM-F05138?style=for-the-badge&logo=swift&logoColor=white)](https://www.swift.org/package-manager/)
[![iOS](https://img.shields.io/badge/iOS-16.0%2B-000000?style=for-the-badge&logo=apple)](https://developer.apple.com/ios/)
[![Android](https://img.shields.io/badge/Android-API%2026%2B-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://developer.android.com/)

> **Note:** Still in alpha — the API may change.

---

## Features

- **Document editing:** Create, open (with optional password), save, add/remove/rotate/resize/reorder pages, merge, split, and insert pages across PDFs.
- **Page painting:** Draw text (Standard 14 or embedded TTF/OTF fonts from file or buffer), PNG/JPEG images, lines, rectangles, circles, RGB colors, and graphics state save/restore.
- **Annotations & AcroForm:** Create and update highlight, free-text, stamp, ink, and link annotations; read and edit text box and checkbox fields.
- **Encryption:** AES-256 user/owner passwords with granular permission flags and encryption inspection.
- **Zero-copy NitroUI page rendering:** Render pages to an RGBA8888 `ArrayBuffer` (`PdfRenderer.renderPageToBitmap`) and display directly in NitroUI `<Image>` via `ImageFactory.loadFromRawPixelData`.
- **Signer-agnostic PAdES signing:** Sign with external or on-device keys (Apple Security.framework, Android Keystore, HSM, cloud KMS) through `signPdf` or `PdfSigningSession` on `nitro-ui-pdf-editor/signing` (PAdES B-B, B-T, B-LT, B-LTA + visible text/image stamps).

---

## Requirements

|         | Minimum                                    |
| ------- | ------------------------------------------ |
| NitroUI | `0.3.0+` (`nitro-ui-cli`, `nitro-core` v1) |
| iOS     | 16.0+ (SwiftPM, `PoDoFo.xcframework`)      |
| Android | `minSdk` 26                                |

---

## Installation

```sh
bun add nitro-ui-pdf-editor
bun run nitro-ui prepare
```

`nitro-ui prepare` automatically links `nitro-ui-pdf-editor`'s `Package.swift` on iOS (fetching the prebuilt `PoDoFo.xcframework` binary target) and its Gradle/CMake bindings on Android.

---

## Quick start

```ts
import { PdfDocument, PdfRenderer } from 'nitro-ui-pdf-editor';
import { ImageFactory } from 'nitro-ui-renderer/hybrids';

const doc = PdfDocument.create();
// or open an existing file: const doc = await PdfDocument.open('/path/to/existing.pdf');
const page = doc.createPage(612, 792);

const painter = page.createPainter();
const font = doc.getStandard14Font('HelveticaBold');
painter.setFont(font, 24);
painter.drawText('Hello from nitro-ui-pdf-editor!', 50, 700);
painter.finishDrawing();

await doc.save('/path/to/output.pdf');

// Zero-copy page preview for NitroUI <Image image={preview} />
const bitmap = await PdfRenderer.renderPageToBitmap({
  path: '/path/to/output.pdf',
  pageIndex: 0,
  scale: 1.5,
});

const preview = ImageFactory.loadFromRawPixelData({
  buffer: bitmap.data,
  width: bitmap.width,
  height: bitmap.height,
  pixelFormat: 'RGBA',
});
```

### PAdES signing

Signing lives on a separate entry point (`nitro-ui-pdf-editor/signing`):

```ts
import { signPdf, type Signer } from 'nitro-ui-pdf-editor/signing';

const signer: Signer = {
  getCertificateChain: async () => [/* base64 DER end-entity cert, ...chain */],
  sign: async (digestBase64, algorithm) => {
    // Sign the raw digest with Apple Security.framework, Android Keystore, KMS, etc.
    return mySignDigest(digestBase64, algorithm);
  },
};

await signPdf(signer, {
  inputPath: '/path/to/output.pdf',
  outputPath: '/path/to/signed.pdf',
  conformanceLevel: 'B-B',
  hashAlgorithm: 'SHA256',
});
```

See the full runnable NitroUI example (PDF picker, horizontal thumbnail `List`, rotation, PencilKit signature capture, and on-device EC P-256 PAdES signing) in [`apps/example-nitro-ui`](https://github.com/Doko-Demo-Doa/nitro-pdf-editor/tree/main/apps/example-nitro-ui).

---

## License

MIT
