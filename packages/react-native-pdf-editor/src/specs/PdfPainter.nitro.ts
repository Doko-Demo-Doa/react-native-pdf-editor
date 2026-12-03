import { Android, iOS, type HybridObject } from 'react-native-nitro-modules';

import type { PdfFont } from './PdfFont.nitro';
import type { PdfImage } from './PdfImage.nitro';

export * from '#nitro/PdfPainter';

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfPainter.hpp"',
    className: 'HybridPdfPainter',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfPainter' },
})
export declare class PdfPainter extends HybridObject {
  setFont(font: PdfFont, fontSize: number): void;
  drawText(text: string, x: number, y: number): void;
  drawImage(
    image: PdfImage,
    x: number,
    y: number,
    scaleX?: number,
    scaleY?: number
  ): void;
  drawLine(x1: number, y1: number, x2: number, y2: number): void;
  drawRectangle(
    x: number,
    y: number,
    width: number,
    height: number,
    fill: boolean
  ): void;
  drawCircle(x: number, y: number, radius: number, fill: boolean): void;
  setStrokingColorRGB(red: number, green: number, blue: number): void;
  setNonStrokingColorRGB(red: number, green: number, blue: number): void;
  save(): void;
  restore(): void;
  finishDrawing(): void;
}
