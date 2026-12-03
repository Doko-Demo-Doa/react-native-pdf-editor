import { Android, iOS, type HybridObject } from 'react-native-nitro-modules';

import type { PdfField } from './PdfField.nitro';
import type { PdfFont } from './PdfFont.nitro';
import type { PdfImage } from './PdfImage.nitro';
import type { PdfPage } from './PdfPage.nitro';

export * from '#nitro/PdfDocument';

export type Standard14FontName =
  | 'TimesRoman'
  | 'TimesItalic'
  | 'TimesBold'
  | 'TimesBoldItalic'
  | 'Helvetica'
  | 'HelveticaOblique'
  | 'HelveticaBold'
  | 'HelveticaBoldOblique'
  | 'Courier'
  | 'CourierOblique'
  | 'CourierBold'
  | 'CourierBoldOblique'
  | 'Symbol'
  | 'ZapfDingbats';

export interface PdfPermissions {
  print?: boolean;
  edit?: boolean;
  copy?: boolean;
  editNotes?: boolean;
  fillAndSign?: boolean;
  accessible?: boolean;
  docAssembly?: boolean;
  highPrint?: boolean;
}

export interface PdfEncryptionPermissions {
  print: boolean;
  edit: boolean;
  copy: boolean;
  editNotes: boolean;
  fillAndSign: boolean;
  accessible: boolean;
  docAssembly: boolean;
  highPrint: boolean;
}

export interface PdfEncryptionInfo {
  algorithm: string;
  keyLengthBits: number;
  revision: number;
  metadataEncrypted: boolean;
  parsed: boolean;
  ownerPasswordSet: boolean;
  permissions: PdfEncryptionPermissions;
}

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfDocument.hpp"',
    className: 'HybridPdfDocument',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfDocument' },
})
export declare class PdfDocument extends HybridObject {
  readonly pageCount: number;

  getPage(index: number): PdfPage;
  createPage(width: number, height: number): PdfPage;
  createPageAt(index: number, width: number, height: number): PdfPage;
  removePageAt(index: number): void;

  appendPagesFrom(source: PdfDocument): void;
  appendPageRangeFrom(
    source: PdfDocument,
    pageIndex: number,
    pageCount: number
  ): void;
  insertPageFrom(atIndex: number, source: PdfDocument, pageIndex: number): void;

  getStandard14Font(name: Standard14FontName): PdfFont;
  loadFont(path: string): PdfFont;
  loadFontFromBuffer(data: ArrayBuffer): PdfFont;
  createImageFromBuffer(data: ArrayBuffer): PdfImage;

  save(path: string): Promise<void>;

  getTitle(): string | undefined;
  setTitle(title: string | undefined): void;
  getAuthor(): string | undefined;
  setAuthor(author: string | undefined): void;
  getSubject(): string | undefined;
  setSubject(subject: string | undefined): void;
  getCreator(): string | undefined;
  setCreator(creator: string | undefined): void;

  readonly fieldCount: number;
  getFieldAt(index: number): PdfField;
  createTextBox(name: string): PdfField;
  createCheckBox(name: string): PdfField;

  setEncrypted(
    userPassword: string,
    ownerPassword: string,
    permissions?: PdfPermissions
  ): void;
  isEncrypted(): boolean;
  getEncryptionInfo(): PdfEncryptionInfo | undefined;
}
