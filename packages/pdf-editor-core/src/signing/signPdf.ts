import type {
  DigestAlgorithm,
  PadesConformanceLevel,
  PdfEditorBackend,
  PdfSigningSessionBackend,
  PdfVisibleImageSignatureOptions,
  PdfVisibleTextSignatureOptions,
} from '../types';
import type { Signer } from './signer';

/**
 * Validation data to embed in the DSS (Document Security Store) for
 * `B-LT`/`B-LTA` — base64 DER certs/CRLs/OCSP responses.
 */
export interface ValidationData {
  certificates?: string[];
  crls?: string[];
  ocsps?: string[];
}

export interface SignPdfOptions {
  /** Path to the unsigned source PDF. */
  inputPath: string;
  /** Path to write the signed PDF to. */
  outputPath: string;
  conformanceLevel: PadesConformanceLevel;
  /** @default 'SHA256' */
  hashAlgorithm?: DigestAlgorithm;
  /** Optional base64 DER root/trust-anchor certificate. */
  rootCertificate?: string;
  /** Optional visible text signature placement. Omit for an invisible signature. */
  visibleTextSignature?: PdfVisibleTextSignatureOptions;
  /** Optional visible image signature placement. Omit for an invisible signature. */
  visibleImageSignature?: PdfVisibleImageSignatureOptions;
  /** Required for `B-LT`/`B-LTA` — see {@link ValidationData}. */
  validationData?: ValidationData;
}

/**
 * Creates a `signPdf(signer, options)` orchestrator bound to a platform-specific
 * `PdfEditor` native factory.
 */
export function createSignPdf<TSession extends PdfSigningSessionBackend>(
  factory: Pick<PdfEditorBackend<unknown, TSession>, 'createSigningSession'>
) {
  return async function signPdf(
    signer: Signer,
    options: SignPdfOptions
  ): Promise<void> {
    const hashAlgorithm = options.hashAlgorithm ?? 'SHA256';
    const [endCertificate, ...certificateChain] =
      await signer.getCertificateChain();
    if (!endCertificate) {
      throw new Error(
        'Signer.getCertificateChain() must return at least the end-entity certificate.'
      );
    }

    const session = factory.createSigningSession({
      conformanceLevel: options.conformanceLevel,
      hashAlgorithm,
      inputPath: options.inputPath,
      outputPath: options.outputPath,
      endCertificate,
      certificateChain,
      rootCertificate: options.rootCertificate,
      visibleTextSignature: options.visibleTextSignature,
      visibleImageSignature: options.visibleImageSignature,
    });

    const digest = await session.beginSigning();
    const signature = await signer.sign(digest, hashAlgorithm);

    let timestampToken: string | undefined;
    if (options.conformanceLevel !== 'B-B') {
      if (!signer.timestamp) {
        throw new Error(
          `Signer must implement timestamp() for conformance level "${options.conformanceLevel}".`
        );
      }
      timestampToken = await signer.timestamp(digest, hashAlgorithm);
    }

    await session.finishSigning(
      signature,
      timestampToken,
      options.validationData?.certificates,
      options.validationData?.crls,
      options.validationData?.ocsps
    );

    if (options.conformanceLevel === 'B-LTA') {
      if (!signer.timestamp) {
        throw new Error(
          'Signer must implement timestamp() for conformance level "B-LTA".'
        );
      }
      const ltaDigest = await session.beginSigningLTA();
      const ltaTimestampToken = await signer.timestamp(
        ltaDigest,
        hashAlgorithm
      );
      await session.finishSigningLTA(
        ltaTimestampToken,
        options.validationData?.certificates,
        options.validationData?.crls,
        options.validationData?.ocsps
      );
    }
  };
}
