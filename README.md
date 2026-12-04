# nitro-pdf-editor

![nitro-pdf-editor project thumbnail](./docs/assets/project-thumb.webp)

`nitro-pdf-editor` is a monorepo of fast, offline-first mobile PDF libraries for **React Native** and **NitroUI**. Powered by a [PoDoFo](https://github.com/Doko-Demo-Doa/podofo) C++ fork and [Nitro Modules](https://nitro.margelo.com/), both packages share the exact same TypeScript API for creating, editing, rendering, and digitally signing PDFs (PAdES B-B/B-T/B-LT/B-LTA) entirely on-device.

> **Note:** Still in alpha — APIs may change. This library focuses on PDF manipulation, page rendering to bitmaps, and PAdES signing rather than providing a full interactive PDF viewer UI.

[![npm version (React Native)](https://img.shields.io/npm/v/@doko/react-native-pdf-editor?style=for-the-badge&color=blue&label=react-native-pdf-editor)](https://www.npmjs.com/package/@doko/react-native-pdf-editor)
[![npm version (NitroUI)](https://img.shields.io/npm/v/nitro-ui-pdf-editor?style=for-the-badge&color=0f766e&label=nitro-ui-pdf-editor)](https://www.npmjs.com/package/nitro-ui-pdf-editor)
[![Maven Central](https://img.shields.io/maven-central/v/io.github.doko-demo-doa/podofo-android?style=for-the-badge&label=podofo-android&color=c71a36)](https://mvnrepository.com/artifact/io.github.doko-demo-doa/podofo-android)
[![TypeScript](https://img.shields.io/badge/TypeScript-Supported-3178C6?style=for-the-badge)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2f9e44?style=for-the-badge)](LICENSE)

If you like my work, please...

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-support-ffdd00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/dokodemodoa)

---

## Packages

| Package                                                               | Framework    | Native packaging         | Docs                                                                   |
| --------------------------------------------------------------------- | ------------ | ------------------------ | ---------------------------------------------------------------------- |
| [`@doko/react-native-pdf-editor`](./packages/react-native-pdf-editor) | React Native | CocoaPods (iOS) + Gradle | [Read React Native docs](./packages/react-native-pdf-editor/README.md) |
| [`nitro-ui-pdf-editor`](./packages/nitro-ui-pdf-editor)               | NitroUI      | SwiftPM (iOS) + Gradle   | [Read NitroUI docs](./packages/nitro-ui-pdf-editor/README.md)          |

Both packages expose identical main and `/signing` entry points, backed by shared TypeScript core logic in [`packages/pdf-editor-core`](./packages/pdf-editor-core) (private, synced into each package on build/pack so each package publishes standalone).

---

## Shared Capabilities

- **Document editing:** Create, open (with optional password), save, add/remove/rotate/resize/reorder pages, merge, split, and insert pages across PDFs.
- **Page painting:** Draw text with Standard 14 or embedded custom TTF/OTF fonts (file path or in-memory buffer), PNG/JPEG images, vector shapes, RGB colors, and save/restore graphics state.
- **Annotations & AcroForm:** Create/inspect highlight, free-text, stamp, ink, and link annotations; read/edit text box and checkbox form fields.
- **Encryption:** AES-256 user/owner password protection with granular permission flags.
- **Rendering & text extraction:** Render pages to zero-copy RGBA8888 `ArrayBuffer` bitmaps (`PdfRenderer.renderPageToBitmap`), encode to PNG/JPEG, and extract/regex-filter page text.
- **Signer-agnostic PAdES signing:** Plug in any key source (YubiKey, HSM, cloud KMS, Apple Security.framework, Android Keystore, or dev keys) via the `Signer` interface for PAdES B-B, B-T, B-LT, and B-LTA with optional visible text or image stamps.

---

## Platform Parity

iOS binds Nitro's C++ layer directly to PoDoFo's core (`PoDoFo.xcframework`); Android binds Kotlin to [`podofo-android`](https://mvnrepository.com/artifact/io.github.doko-demo-doa/podofo-android).

| Feature                                             | Android   | iOS       |
| --------------------------------------------------- | --------- | --------- |
| Document create/open/save, page add/remove          | Full      | Full      |
| Page rotate/resize/reorder, merge/split             | Full      | Full      |
| Painter (text/images/shapes), annotations           | Full      | Full      |
| Custom/embedded TTF fonts (path & in-memory buffer) | Full      | Full      |
| AcroForm fields (text box, checkbox)                | Full      | Full      |
| Radio/combo/list-box/signature fields, flattening   | Not bound | Not bound |
| Encryption (AES-256)                                | Full      | Full      |
| Signing (PAdES B-B/B-T/B-LT/B-LTA + visible stamps) | Full      | Full      |
| Page rendering, text extraction                     | Full      | Full      |

---

## Example Apps

- **[`apps/example-rn`](./apps/example-rn)** — Expo / React Native example exercising creation, painting, forms, annotations, encryption, rendering, text extraction, and signing (including YubiKey PIV).
- **[`apps/example-nitro-ui`](./apps/example-nitro-ui)** — NitroUI example featuring native PDF picking, horizontal recycling thumbnail previews, page rotation, PencilKit signature capture, and on-device EC P-256 PAdES-B-B signing.

```sh
pnpm install

# React Native (Expo) example
pnpm --filter example-rn start

# NitroUI example
pnpm --filter example-nitro-ui start
```

---

## Monorepo Layout

```text
packages/
  pdf-editor-core/            # Private shared TypeScript core (synced into each package)
  react-native-pdf-editor/    # @doko/react-native-pdf-editor (React Native, Nitro v0)
  nitro-ui-pdf-editor/        # nitro-ui-pdf-editor (NitroUI, Nitro v1 + SwiftPM)
apps/
  example-rn/                 # Expo / React Native example app
  example-nitro-ui/           # NitroUI example app
```

---

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

---

## License

MIT
