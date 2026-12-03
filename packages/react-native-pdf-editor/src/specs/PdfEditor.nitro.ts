import { Android, iOS, type HybridObject } from 'react-native-nitro-modules';

import type { PdfDocument } from './PdfDocument.nitro';
import type { PdfPageBitmap, RenderPageOptions } from './PdfRendering';
import type {
  PdfSigningSession,
  PdfSigningSessionOptions,
} from './PdfSigningSession.nitro';

export * from '#nitro/PdfEditor';

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfEditor.hpp"',
    className: 'HybridPdfEditor',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'PdfEditor' },
})
export declare class PdfEditor extends HybridObject {
  public constructor();

  createDocument(): PdfDocument;
  openDocument(path: string, password?: string): Promise<PdfDocument>;
  isEncrypted(path: string): Promise<boolean>;
  createSigningSession(options: PdfSigningSessionOptions): PdfSigningSession;
  renderPageToBitmap(options: RenderPageOptions): Promise<PdfPageBitmap>;
  writeBitmapToImage(
    bitmap: PdfPageBitmap,
    outputPath: string,
    format: string
  ): Promise<void>;
}
