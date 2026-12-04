import { Android, iOS, type HybridObject } from 'nitro-core';

export * from '#nitro/ExampleFs';

export interface PickedPdf {
  path: string;
  name: string;
  sizeBytes: number;
}

@iOS({ language: 'swift', implementation: { className: 'HybridExampleFs' } })
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridExampleFs' },
})
export declare class ExampleFs extends HybridObject {
  public constructor();
  getTempDirectory(): string;
  getFileSize(path: string): number;
  pickPdf(): Promise<PickedPdf | undefined>;
  shareFile(path: string): Promise<void>;
  captureSignature(title?: string): Promise<string | undefined>;
  getOrCreateSigningCertificate(commonName: string): Promise<string>;
  signDigest(digestBase64: string): Promise<string>;
}
