import { Android, iOS, type HybridObject } from 'react-native-nitro-modules';

export * from '#nitro/PdfSigningSession';

export type DigestAlgorithm = 'SHA256' | 'SHA384' | 'SHA512';
export type PadesConformanceLevel = 'B-B' | 'B-T' | 'B-LT' | 'B-LTA';
export type PdfVisibleSignatureImageFit = 'contain' | 'stretch';

export interface PdfVisibleSignatureImageOptions {
  path?: string;
  base64?: string;
  bytes?: ArrayBuffer;
  fit?: PdfVisibleSignatureImageFit;
}

export interface PdfVisibleTextSignatureOptions {
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontName?: string;
  signerName?: string;
  reason?: string;
  location?: string;
  contactInfo?: string;
}

export interface PdfVisibleImageSignatureOptions {
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  image: PdfVisibleSignatureImageOptions;
  signerName?: string;
  reason?: string;
  location?: string;
  contactInfo?: string;
}

export interface PdfSigningSessionOptions {
  conformanceLevel: PadesConformanceLevel;
  hashAlgorithm: DigestAlgorithm;
  inputPath: string;
  outputPath: string;
  endCertificate: string;
  certificateChain: string[];
  rootCertificate?: string;
  visibleTextSignature?: PdfVisibleTextSignatureOptions;
  visibleImageSignature?: PdfVisibleImageSignatureOptions;
}

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfSigningSession.hpp"',
    className: 'HybridPdfSigningSession',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfSigningSession' },
})
export declare class PdfSigningSession extends HybridObject {
  beginSigning(): Promise<string>;
  finishSigning(
    signatureBase64: string,
    timestampTokenBase64?: string,
    certificates?: string[],
    crls?: string[],
    ocsps?: string[]
  ): Promise<void>;
  beginSigningLTA(): Promise<string>;
  finishSigningLTA(
    timestampTokenBase64: string,
    certificates?: string[],
    crls?: string[],
    ocsps?: string[]
  ): Promise<void>;
  getCrlFromCertificate(certificateBase64: string): string;
  extractSignerCertFromTSR(tsrBase64: string): string;
  extractIssuerCertFromTSR(tsrBase64: string): string;
  getOCSPResponderUrl(
    certificateBase64: string,
    issuerCertificateBase64: string
  ): string;
  buildOCSPRequest(
    certificateBase64: string,
    issuerCertificateBase64: string
  ): string;
  getCertificateIssuerUrl(certificateBase64: string): string;
}
