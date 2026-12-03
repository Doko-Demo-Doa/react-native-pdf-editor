#pragma once

#include <PdfEditor/HybridPdfEditorSpec.hpp>

namespace margelo::nitro::pdfeditor {

/**
 * The autolinked entry point HybridObject — a factory for PdfDocument
 * instances. Kept intentionally tiny: all real document logic lives in
 * HybridPdfDocument.
 */
class HybridPdfEditor : public HybridPdfEditorSpec {
 public:
  HybridPdfEditor() = default;

  HybridPdfDocumentSpecCxx createDocument() override;
  Promise<HybridPdfDocumentSpecCxx> openDocument(
      const std::string& path,
      const std::optional<std::string>& password) override;
  Promise<bool> isEncrypted(const std::string& path) override;
  HybridPdfSigningSessionSpecCxx createSigningSession(
      const PdfSigningSessionOptions& options) override;
  Promise<PdfPageBitmap> renderPageToBitmap(
      const RenderPageOptions& options) override;
  Promise<void> writeBitmapToImage(
      const PdfPageBitmap& bitmap, const std::string& outputPath,
      const std::string& format) override;
};

}  // namespace margelo::nitro::pdfeditor
