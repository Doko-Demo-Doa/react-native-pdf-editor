import { createSignPdf } from '@doko/pdf-editor-core/signing';

import { PdfEditorFactory } from './PdfEditorFactory';

/**
 * Signing-related API — kept on a separate entry point (`@doko/react-native-pdf-editor/signing`)
 * so apps that only edit/create PDFs don't pull in signing concepts they don't need.
 */
export type {
  CreateSignerOptions,
  DigestAlgorithm,
  PadesConformanceLevel,
  SignPdfOptions,
  Signer,
  ValidationData,
} from '@doko/pdf-editor-core/signing';
export {
  createSigner,
  DIGEST_ALGORITHM_OIDS,
  RSA_PKCS1_DIGEST_INFO_PREFIX_HEX,
} from '@doko/pdf-editor-core/signing';

export const signPdf = createSignPdf(PdfEditorFactory);

export { PdfEditorFactory } from './PdfEditorFactory';
export type {
  PdfSigningSession,
  PdfSigningSessionOptions,
  PdfVisibleImageSignatureOptions,
  PdfVisibleSignatureImageFit,
  PdfVisibleSignatureImageOptions,
  PdfVisibleTextSignatureOptions,
} from './specs/PdfSigningSession.nitro';
