import { Android, iOS, type HybridObject } from 'react-native-nitro-modules';

import type {
  PdfAnnotation,
  PdfAnnotationType,
  PdfRect,
} from './PdfAnnotation.nitro';
import type { PdfPainter } from './PdfPainter.nitro';

export * from '#nitro/PdfPage';

export interface PdfTextEntry {
  text: string;
  x: number;
  y: number;
  length: number;
}

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfPage.hpp"',
    className: 'HybridPdfPage',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfPage' },
})
export declare class PdfPage extends HybridObject {
  readonly width: number;
  readonly height: number;
  readonly index: number;

  getRotation(): number;
  setRotation(rotation: number): void;

  getMediaBox(): PdfRect;
  setMediaBox(x: number, y: number, width: number, height: number): void;

  getCropBox(): PdfRect;
  setCropBox(x: number, y: number, width: number, height: number): void;

  moveTo(newIndex: number): boolean;

  createPainter(): PdfPainter;

  getAnnotationCount(): number;
  getAnnotationAt(index: number): PdfAnnotation;
  createAnnotation(
    annotationType: PdfAnnotationType,
    x: number,
    y: number,
    width: number,
    height: number
  ): PdfAnnotation;

  extractText(pattern?: string): PdfTextEntry[];
}
