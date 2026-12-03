import { createPdfDocumentApi } from '@doko/pdf-editor-core';

import type { PdfDocument as PdfDocumentInstance } from './specs/PdfDocument.nitro';

import { PdfEditorFactory } from './PdfEditorFactory';

export type {
  Standard14FontName,
  PdfPermissions,
  PdfEncryptionPermissions,
  PdfEncryptionInfo,
} from './specs/PdfDocument.nitro';

/** A loaded or newly created PDF document. See `PdfDocument.create`/`PdfDocument.open`. */
export type PdfDocument = PdfDocumentInstance;

export const PdfDocument = createPdfDocumentApi(PdfEditorFactory);
