import { PdfEditor } from './specs/PdfEditor.nitro';

/** Shared singleton entry-point HybridObject — a factory for PdfDocument/PdfSigningSession instances. */
export const PdfEditorFactory = new PdfEditor();
