import type {
  PdfEditorBackend,
  PdfPageBitmap,
  RenderPageOptions,
  WriteBitmapToImageOptions,
} from './types';

/**
 * Creates the static `PdfRenderer` facade bound to a platform-specific
 * `PdfEditor` native factory.
 */
export function createPdfRendererApi(
  factory: Pick<PdfEditorBackend, 'renderPageToBitmap' | 'writeBitmapToImage'>
) {
  return {
    /**
     * Rasterizes a page from a PDF file to an RGBA8888 bitmap. PoDoFo doesn't
     * rasterize PDFs — this uses Core Graphics (iOS) /
     * `android.graphics.pdf.PdfRenderer` (Android) directly against the file at
     * `options.path`, not the in-memory `PdfDocument`/`PdfPage` object model —
     * `save()` first if you have unsaved edits you want reflected.
     */
    renderPageToBitmap(options: RenderPageOptions): Promise<PdfPageBitmap> {
      return factory.renderPageToBitmap(options);
    },

    /** Encodes an RGBA8888 bitmap to an image file. */
    writeBitmapToImage(
      bitmap: PdfPageBitmap,
      options: WriteBitmapToImageOptions
    ): Promise<void> {
      return factory.writeBitmapToImage(
        bitmap,
        options.outputPath,
        options.format
      );
    },
  };
}
