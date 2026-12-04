# @doko/react-native-pdf-editor

A fast React Native library for editing, manipulating, rendering, and signing PDF documents natively on iOS and Android. Powered by a [PoDoFo](https://github.com/Doko-Demo-Doa/podofo) C++ fork and [Nitro Modules](https://nitro.margelo.com/), all PDF operations run completely offline on-device.

> **Looking for NitroUI?** See [`nitro-ui-pdf-editor`](../nitro-ui-pdf-editor/README.md) in the [nitro-pdf-editor](https://github.com/Doko-Demo-Doa/nitro-pdf-editor) monorepo.

[![npm version](https://img.shields.io/npm/v/@doko/react-native-pdf-editor?style=for-the-badge&color=blue)](https://www.npmjs.com/package/@doko/react-native-pdf-editor)
[![Monthly downloads](https://img.shields.io/npm/dm/@doko/react-native-pdf-editor?style=for-the-badge)](https://www.npmjs.com/package/@doko/react-native-pdf-editor)
[![Maven Central](https://img.shields.io/maven-central/v/io.github.doko-demo-doa/podofo-android?style=for-the-badge&label=podofo-android&color=c71a36)](https://mvnrepository.com/artifact/io.github.doko-demo-doa/podofo-android)
[![New Architecture](https://img.shields.io/badge/New%20Architecture-Only-5f3dc4?style=for-the-badge)](https://reactnative.dev/docs/the-new-architecture/landing-page)
[![iOS](https://img.shields.io/badge/iOS-15.1%2B-000000?style=for-the-badge&logo=apple)](https://developer.apple.com/ios/)
[![Android](https://img.shields.io/badge/Android-API%2026%2B-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://developer.android.com/)

> **Note:** Still in alpha — the API may change. This library focuses on PDF manipulation and bitmap rendering rather than an interactive PDF viewer UI. For viewing PDFs in React Native, consider [react-native-pdf-jsi](https://github.com/126punith/react-native-pdf-jsi), [react-native-pdf-viewer](https://github.com/alpha0010/react-native-pdf-viewer), or [react-native-pdf](https://github.com/wonday/react-native-pdf).

---

## Features

- **Document editing:** Create, open (with optional password), save, add/remove/rotate/resize/reorder pages, merge, split, and insert pages from another PDF.
- **Page painting:** Draw text (Standard 14 or embedded TTF/OTF fonts from file or buffer), PNG/JPEG images, lines, rectangles, circles, RGB colors, and graphics state save/restore.
- **Annotations & AcroForm:** Create and update highlight, free-text, stamp, ink, and link annotations; read and edit text box and checkbox fields.
- **Encryption:** AES-256 user/owner passwords with granular permission flags and encryption inspection.
- **Page rendering & text extraction:** Render pages to zero-copy RGBA8888 `ArrayBuffer` bitmaps (`PdfRenderer.renderPageToBitmap`), save to PNG/JPEG, and extract or regex-filter text.
- **Signer-agnostic PAdES signing:** Sign with external keys (YubiKey, HSM, cloud KMS, or in-memory dev keys) through `signPdf` or `PdfSigningSession` on `@doko/react-native-pdf-editor/signing` (PAdES B-B, B-T, B-LT, B-LTA + visible text/image stamps).

---

## Requirements

|              | Minimum                                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| React Native | 0.79+ with the **New Architecture enabled** ([Nitro Modules](https://nitro.margelo.com/) requirement) |
| iOS          | 15.1+ (CocoaPods)                                                                                     |
| Android      | `minSdkVersion` 26                                                                                    |

---

## Installation

```sh
npm install @doko/react-native-pdf-editor react-native-nitro-modules
# or
yarn add @doko/react-native-pdf-editor react-native-nitro-modules
# or
pnpm add @doko/react-native-pdf-editor react-native-nitro-modules
```

> `react-native-nitro-modules` is required as this library relies on [Nitro Modules](https://nitro.margelo.com/).

If your app's `minSdkVersion` is below 26, raise it (e.g. via `expo-build-properties`'s `android.minSdkVersion` in an Expo-managed app) — PoDoFo's Android manifest requires API 26+.

---

## Quick start

### Create a PDF and draw content

```ts
import { PdfDocument } from '@doko/react-native-pdf-editor';

const doc = PdfDocument.create();
const page = doc.createPage(612, 792); // US Letter in points

const painter = page.createPainter();
const font = doc.getStandard14Font('HelveticaBold');
// or embed a custom font: const font = doc.loadFont('/path/to/font.ttf');
painter.setNonStrokingColorRGB(0.15, 0.39, 0.92);
painter.drawRectangle(48, 690, 516, 56, true);
painter.setNonStrokingColorRGB(1, 1, 1);
painter.setFont(font, 22);
painter.drawText('Hello from @doko/react-native-pdf-editor!', 64, 710);
painter.finishDrawing();

await doc.save('/path/to/output.pdf');
```

### Open, rotate, and merge PDFs

```ts
import { PdfDocument } from '@doko/react-native-pdf-editor';

// Open an existing file (pass a password as the second argument if encrypted)
const doc = await PdfDocument.open('/path/to/input.pdf');

// Rotate page 0 by 90 degrees
const page0 = doc.getPage(0);
page0.setRotation((page0.getRotation() + 90) % 360);

// Append all pages from another PDF
const appendix = await PdfDocument.open('/path/to/appendix.pdf');
doc.appendPagesFrom(appendix);

await doc.save('/path/to/merged.pdf');
```

### Render pages & extract text

```ts
import { PdfDocument, PdfRenderer } from '@doko/react-native-pdf-editor';

// Render page 0 to a zero-copy RGBA8888 ArrayBuffer bitmap
const bitmap = await PdfRenderer.renderPageToBitmap({
  path: '/path/to/output.pdf',
  pageIndex: 0,
  scale: 1.5,
});

// Encode the bitmap to PNG or JPEG on disk
await PdfRenderer.writeBitmapToImage(bitmap, {
  outputPath: '/path/to/page0.png',
  format: 'png',
});

// Extract searchable text from page 0
const doc = await PdfDocument.open('/path/to/output.pdf');
const entries = doc.getPage(0).extractText();
```

### Encrypt a PDF (AES-256)

```ts
const doc = await PdfDocument.open('/path/to/output.pdf');
doc.setEncrypted('user-pass', 'owner-pass', {
  print: true,
  copy: false,
  edit: false,
});
await doc.save('/path/to/protected.pdf');

const encrypted = await PdfDocument.isEncrypted('/path/to/protected.pdf'); // true
```

### PAdES signing

Signing lives on a separate entry point (`@doko/react-native-pdf-editor/signing`):

```ts
import { signPdf, createSigner } from '@doko/react-native-pdf-editor/signing';

const signer = createSigner({
  keyAlgorithm: 'RSA',
  certificateChain: [/* base64 DER, leaf-first */],
  rawSign: async (payloadBase64, algorithm) => {
    // Back this with react-native-quick-crypto, YubiKit PIV, an HSM, cloud KMS, etc.
    return mySign(payloadBase64, algorithm);
  },
});

await signPdf(signer, {
  inputPath: '/path/to/output.pdf',
  outputPath: '/path/to/signed.pdf',
  conformanceLevel: 'B-B',
});
```

See the full runnable Expo example in [`apps/example-rn`](https://github.com/Doko-Demo-Doa/nitro-pdf-editor/tree/main/apps/example-rn).

---

## License

MIT
