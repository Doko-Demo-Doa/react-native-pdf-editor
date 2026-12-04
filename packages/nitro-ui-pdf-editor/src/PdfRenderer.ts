import { createPdfRendererApi } from 'nitro-pdf-editor-core';

import { PdfEditorFactory } from './PdfEditorFactory';

export type {
  PdfBitmapImageFormat,
  PdfPageBitmap,
  RenderPageOptions,
  WriteBitmapToImageOptions,
} from './specs/PdfRendering';

export const PdfRenderer = createPdfRendererApi(PdfEditorFactory);
