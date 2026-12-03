import { Android, iOS, type HybridObject } from 'nitro-core';

export * from '#nitro/PdfFont';

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfFont.hpp"',
    className: 'HybridPdfFont',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfFont' },
})
export declare class PdfFont extends HybridObject {}
