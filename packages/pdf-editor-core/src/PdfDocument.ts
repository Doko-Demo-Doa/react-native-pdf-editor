import type { PdfEditorBackend } from './types';

/**
 * Creates the static `PdfDocument` facade bound to a platform-specific
 * `PdfEditor` native factory.
 */
export function createPdfDocumentApi<TDoc>(
  factory: Pick<
    PdfEditorBackend<TDoc>,
    'createDocument' | 'openDocument' | 'isEncrypted'
  >
) {
  return {
    /** Creates a new, empty PDF document. */
    create(): TDoc {
      return factory.createDocument();
    },

    /**
     * Opens an existing PDF document from a file path.
     * @param password optional password for encrypted documents
     */
    open(path: string, password?: string): Promise<TDoc> {
      return factory.openDocument(path, password);
    },

    /**
     * Checks whether the PDF at `path` is encrypted, without needing its
     * password and without having to open/close a document yourself.
     */
    isEncrypted(path: string): Promise<boolean> {
      return factory.isEncrypted(path);
    },
  };
}
