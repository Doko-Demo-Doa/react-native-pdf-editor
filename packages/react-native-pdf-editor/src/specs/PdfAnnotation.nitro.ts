import { Android, iOS, type HybridObject } from 'react-native-nitro-modules';

export * from '#nitro/PdfAnnotation';

export type PdfAnnotationType =
  | 'Unknown'
  | 'Text'
  | 'Link'
  | 'FreeText'
  | 'Line'
  | 'Square'
  | 'Circle'
  | 'Polygon'
  | 'PolyLine'
  | 'Highlight'
  | 'Underline'
  | 'Squiggly'
  | 'StrikeOut'
  | 'Stamp'
  | 'Caret'
  | 'Ink'
  | 'Popup'
  | 'FileAttachment'
  | 'Sound'
  | 'Movie'
  | 'Widget'
  | 'Screen'
  | 'PrinterMark'
  | 'TrapNet'
  | 'Watermark'
  | '3D'
  | 'RichMedia'
  | 'WebMedia'
  | 'Redact'
  | 'Projection';

export interface PdfRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfAnnotation.hpp"',
    className: 'HybridPdfAnnotation',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfAnnotation' },
})
export declare class PdfAnnotation extends HybridObject {
  readonly annotationType: PdfAnnotationType;

  getRect(): PdfRect;
  setRect(x: number, y: number, width: number, height: number): void;

  getContents(): string | undefined;
  setContents(contents: string | undefined): void;
}
