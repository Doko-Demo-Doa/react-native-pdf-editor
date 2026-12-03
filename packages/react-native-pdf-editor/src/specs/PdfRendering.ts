export interface PdfPageBitmap {
  data: ArrayBuffer;
  width: number;
  height: number;
  bytesPerRow: number;
  format: string;
}

export interface RenderPageOptions {
  path: string;
  pageIndex: number;
  scale?: number;
}

export type PdfBitmapImageFormat = 'png' | 'jpeg';

export interface WriteBitmapToImageOptions {
  outputPath: string;
  format: PdfBitmapImageFormat;
}
