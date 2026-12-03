/**
 * Framework-agnostic data types and backend interfaces shared across
 * `@doko/react-native-pdf-editor` (Nitro v0) and `@doko/nitro-ui-pdf-editor` (Nitro v1).
 */

/** Matches PoDoFo's own PdfHashingAlgorithm names (the only 3 the remote-signing session supports). */
export type DigestAlgorithm = 'SHA256' | 'SHA384' | 'SHA512';

/**
 * PAdES conformance/baseline level, matching PoDoFo's own ADES_B_* names.
 * - `B-B`: basic CAdES-BES signature, no timestamp.
 * - `B-T`: adds an RFC3161 signature timestamp.
 * - `B-LT`: adds a DSS (Document Security Store) with certs/CRLs/OCSP for long-term validation.
 * - `B-LTA`: adds a document timestamp on top of B-LT, for long-term archival.
 */
export type PadesConformanceLevel = 'B-B' | 'B-T' | 'B-LT' | 'B-LTA';

/** Image scaling behavior for a visible signature appearance. */
export type PdfVisibleSignatureImageFit = 'contain' | 'stretch';

/**
 * Image rendered inside a visible signature appearance.
 *
 * Provide exactly one of `path`, `base64`, or `bytes`.
 */
export interface PdfVisibleSignatureImageOptions {
  /** Image file path. Best for large images because native code can load it directly. */
  path?: string;
  /** Raw base64 image bytes. A data URL prefix is also accepted by native code. */
  base64?: string;
  /** Raw encoded image bytes, for example PNG or JPEG data. */
  bytes?: ArrayBuffer;
  /**
   * How to scale the image inside the widget.
   * @default 'contain'
   */
  fit?: PdfVisibleSignatureImageFit;
}

/**
 * Describes a visible text signature widget created by `PdfSigningSession`.
 *
 * Coordinates are PDF user-space units with a bottom-left origin.
 */
export interface PdfVisibleTextSignatureOptions {
  /** Zero-based page index that receives the signature widget. */
  pageIndex: number;
  /** Left coordinate of the widget rectangle in PDF units. */
  x: number;
  /** Bottom coordinate of the widget rectangle in PDF units. */
  y: number;
  /** Widget rectangle width in PDF units. */
  width: number;
  /** Widget rectangle height in PDF units. */
  height: number;
  /** Text rendered inside the widget appearance. */
  text: string;
  /** Optional font family/name used for the visible appearance text. */
  fontName?: string;
  /** Optional signer name stored in the signature dictionary. */
  signerName?: string;
  /** Optional signing reason stored in the signature dictionary. */
  reason?: string;
  /** Optional signing location stored in the signature dictionary. */
  location?: string;
  /** Optional signer contact info stored in the signature dictionary. */
  contactInfo?: string;
}

/**
 * Describes a visible image signature widget created by `PdfSigningSession`.
 *
 * Coordinates are PDF user-space units with a bottom-left origin.
 */
export interface PdfVisibleImageSignatureOptions {
  /** Zero-based page index that receives the signature widget. */
  pageIndex: number;
  /** Left coordinate of the widget rectangle in PDF units. */
  x: number;
  /** Bottom coordinate of the widget rectangle in PDF units. */
  y: number;
  /** Widget rectangle width in PDF units. */
  width: number;
  /** Widget rectangle height in PDF units. */
  height: number;
  /** Image rendered inside the widget appearance. */
  image: PdfVisibleSignatureImageOptions;
  /** Optional signer name stored in the signature dictionary. */
  signerName?: string;
  /** Optional signing reason stored in the signature dictionary. */
  reason?: string;
  /** Optional signing location stored in the signature dictionary. */
  location?: string;
  /** Optional signer contact info stored in the signature dictionary. */
  contactInfo?: string;
}

export interface PdfSigningSessionOptions {
  conformanceLevel: PadesConformanceLevel;
  hashAlgorithm: DigestAlgorithm;
  /** Path to the unsigned source PDF. */
  inputPath: string;
  /** Path to write the signed PDF to. */
  outputPath: string;
  /** Base64 DER end-entity (leaf) signing certificate. */
  endCertificate: string;
  /** Base64 DER certificate chain, not including the end-entity certificate. */
  certificateChain: string[];
  /** Optional base64 DER root/trust-anchor certificate. */
  rootCertificate?: string;
  /**
   * Optional visible text signature placement. Omit both visible signature
   * options for the default invisible signature workflow.
   */
  visibleTextSignature?: PdfVisibleTextSignatureOptions;
  /**
   * Optional visible image signature placement. Omit both visible signature
   * options for the default invisible signature workflow.
   */
  visibleImageSignature?: PdfVisibleImageSignatureOptions;
}

/**
 * Raw RGBA8888 bitmap rendered from a PDF page on disk.
 */
export interface PdfPageBitmap {
  data: ArrayBuffer;
  width: number;
  height: number;
  bytesPerRow: number;
  format: string;
}

export interface RenderPageOptions {
  /** Path to the PDF file to render from. */
  path: string;
  /** 0-based page index. */
  pageIndex: number;
  /** Pixels per PDF point (72 points = 1 inch). @default 1 */
  scale?: number;
}

/** Image container format for `PdfRenderer.writeBitmapToImage`. */
export type PdfBitmapImageFormat = 'png' | 'jpeg';

/**
 * Options for encoding a bitmap returned by `PdfRenderer.renderPageToBitmap`
 * to an image file.
 */
export interface WriteBitmapToImageOptions {
  /** Path where the encoded image file should be written. */
  outputPath: string;
  /** Image container format to write. */
  format: PdfBitmapImageFormat;
}

/**
 * Minimal structural interface satisfied by both Nitro v0 and Nitro v1
 * `PdfSigningSession` HybridObjects.
 */
export interface PdfSigningSessionBackend {
  beginSigning(): Promise<string>;
  finishSigning(
    signedHash: string,
    timestampToken?: string,
    certificates?: string[],
    crls?: string[],
    ocsps?: string[]
  ): Promise<void>;
  beginSigningLTA(): Promise<string>;
  finishSigningLTA(
    timestampToken: string,
    certificates?: string[],
    crls?: string[],
    ocsps?: string[]
  ): Promise<void>;
}

/**
 * Minimal structural interface satisfied by both Nitro v0 and Nitro v1
 * `PdfEditor` entry-point HybridObjects.
 */
export interface PdfEditorBackend<
  TDoc = unknown,
  TSession extends PdfSigningSessionBackend = PdfSigningSessionBackend,
> {
  createDocument(): TDoc;
  openDocument(path: string, password?: string): Promise<TDoc>;
  isEncrypted(path: string): Promise<boolean>;
  createSigningSession(options: PdfSigningSessionOptions): TSession;
  renderPageToBitmap(options: RenderPageOptions): Promise<PdfPageBitmap>;
  writeBitmapToImage(
    bitmap: PdfPageBitmap,
    outputPath: string,
    format: string
  ): Promise<void>;
}
