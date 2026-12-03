import { Android, iOS, type HybridObject } from 'react-native-nitro-modules';

export * from '#nitro/PdfField';

export type PdfFieldType =
  | 'Unknown'
  | 'PushButton'
  | 'CheckBox'
  | 'RadioButton'
  | 'TextBox'
  | 'ComboBox'
  | 'ListBox'
  | 'Signature';

export type PdfSignatureVerificationStatus =
  | 'Indeterminate'
  | 'Invalid'
  | 'CryptoVerifiedPartialCoverage'
  | 'CryptoVerified';

export interface PdfSignatureInfo {
  hasSignatureValue: boolean;
  filter?: string;
  subFilter?: string;
  type?: string;
  signerName?: string;
  reason?: string;
  location?: string;
  contactInfo?: string;
  signingDate?: string;
  byteRange?: number[];
}

@iOS({
  language: 'c++',
  implementation: {
    include: '"HybridPdfField.hpp"',
    className: 'HybridPdfField',
  },
})
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridPdfField' },
})
export declare class PdfField extends HybridObject {
  readonly fieldType: PdfFieldType;
  readonly fullName: string;

  getText(): string | undefined;
  setText(text: string | undefined): void;

  isChecked(): boolean;
  setChecked(checked: boolean): void;

  getSignatureInfo(): PdfSignatureInfo;
  verifySignature(
    documentPath: string
  ): Promise<PdfSignatureVerificationStatus>;
}
