import { Android, iOS, type HybridObject } from 'nitro-core';

export * from '#nitro/PdfImage';

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfImage.hpp"',
    className: 'HybridPdfImage',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfImage' },
})
export declare class PdfImage extends HybridObject {
  readonly width: number;
  readonly height: number;
}
