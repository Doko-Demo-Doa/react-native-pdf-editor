import { createPdfRendererApi } from '@doko/pdf-editor-core';

import { PdfEditorFactory } from './PdfEditorFactory';

export type {
  PdfBitmapImageFormat,
  PdfPageBitmap,
  RenderPageOptions,
  WriteBitmapToImageOptions,
} from './specs/PdfRendering.nitro';

/**
 * Renders saved PDF files to bitmap data.
 *
 * `PdfRenderer` operates on files on disk, not in-memory document or page
 * objects. Save a document before rendering when unsaved edits should appear
 * in the bitmap.
 *
 * @see {@linkcode PdfRenderer.renderPageToBitmap}
 */
export const PdfRenderer = createPdfRendererApi(PdfEditorFactory);
