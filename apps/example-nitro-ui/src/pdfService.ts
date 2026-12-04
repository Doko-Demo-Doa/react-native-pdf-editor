import { ExampleFs } from 'app-examplefs';
import { PdfDocument, PdfRenderer } from 'nitro-ui-pdf-editor';
import { signPdf, type Signer } from 'nitro-ui-pdf-editor/signing';
import {
  ImageFactory,
  type Image as NitroImage,
} from 'nitro-ui-renderer/hybrids';

const fs = new ExampleFs();

export interface PdfDocSummary {
  path: string;
  name: string;
  sizeBytes: number;
  pageCount: number;
  signatureCount: number;
  updatedAt: number;
}

export interface RenderedPage {
  image: NitroImage;
  width: number;
  height: number;
  aspectRatio: number;
  rotation: number;
}

export type SignaturePlacement =
  | 'bottom-right'
  | 'bottom-center'
  | 'bottom-left';

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function makeTempPath(prefix: string): string {
  return `${fs.getTempDirectory()}/${prefix}-${Date.now()}.pdf`;
}

function countSignatureFields(doc: PdfDocument): number {
  let count = 0;
  for (let i = 0; i < doc.fieldCount; i += 1) {
    const field = doc.getFieldAt(i);
    if (field.fieldType === 'Signature') {
      count += 1;
    }
  }
  return count;
}

export async function inspectPdf(
  path: string,
  name: string
): Promise<PdfDocSummary> {
  const doc = await PdfDocument.open(path);
  return {
    path,
    name,
    sizeBytes: fs.getFileSize(path),
    pageCount: doc.pageCount,
    signatureCount: countSignatureFields(doc),
    updatedAt: Date.now(),
  };
}

export async function pickPdfDocument(): Promise<PdfDocSummary | undefined> {
  const picked = await fs.pickPdf();
  if (!picked) {
    return undefined;
  }
  return inspectPdf(picked.path, picked.name);
}

export async function createSamplePdf(): Promise<PdfDocSummary> {
  const outPath = makeTempPath('nitro-sample');
  const doc = PdfDocument.create();
  doc.setTitle('NitroPDF Sample Agreement');
  doc.setAuthor('NitroUI PDF Editor');

  const bold = doc.getStandard14Font('HelveticaBold');
  const regular = doc.getStandard14Font('Helvetica');

  const pageSpecs = [
    {
      title: '1. Document Overview',
      body: 'This sample PDF was generated on-device with PoDoFo + NitroUI.',
      sub: 'Use the viewer to inspect pages, rotate them by 90 degrees, or sign with PencilKit.',
      accent: [0.15, 0.39, 0.92] as const,
    },
    {
      title: '2. Page Rotation Test',
      body: 'Try rotating this page left (-90 deg) or right (+90 deg) in the Preview screen.',
      sub: 'PoDoFo updates the PDF /Rotate entry and re-renders cleanly via zero-copy RGBA.',
      accent: [0.06, 0.62, 0.45] as const,
    },
    {
      title: '3. Digital Signature Page',
      body: 'Draw your signature using Apple PencilKit (iOS) or Canvas (Android).',
      sub: 'Signing embeds a PAdES-B-B EC P-256 digital signature + visible ink stamp below.',
      accent: [0.49, 0.23, 0.93] as const,
    },
  ];

  for (let i = 0; i < pageSpecs.length; i += 1) {
    const spec = pageSpecs[i]!;
    const page = doc.createPage(612, 792);
    const painter = page.createPainter();

    painter.setNonStrokingColorRGB(
      spec.accent[0],
      spec.accent[1],
      spec.accent[2]
    );
    painter.drawRectangle(48, 690, 516, 56, true);

    painter.setNonStrokingColorRGB(1, 1, 1);
    painter.setFont(bold, 20);
    painter.drawText(spec.title, 64, 712);

    painter.setNonStrokingColorRGB(0.1, 0.12, 0.16);
    painter.setFont(regular, 14);
    painter.drawText(spec.body, 48, 642);
    painter.drawText(spec.sub, 48, 616);

    painter.setStrokingColorRGB(0.82, 0.85, 0.9);
    painter.drawLine(48, 590, 564, 590);

    painter.setNonStrokingColorRGB(0.96, 0.97, 0.99);
    painter.drawRectangle(48, 430, 516, 130, true);
    painter.setStrokingColorRGB(0.82, 0.85, 0.9);
    painter.drawRectangle(48, 430, 516, 130, false);

    painter.setNonStrokingColorRGB(0.28, 0.33, 0.41);
    painter.setFont(bold, 13);
    painter.drawText(`Page ${i + 1} of ${pageSpecs.length}`, 68, 526);
    painter.setFont(regular, 12);
    painter.drawText(
      'Engine: PoDoFo (C++ on iOS, Kotlin/JNI on Android)',
      68,
      498
    );
    painter.drawText(
      'Renderer: Zero-copy RGBA bitmap -> NitroUI ImageFactory',
      68,
      476
    );
    painter.drawText(
      'Signing: PAdES-B-B with EC P-256 device certificate',
      68,
      454
    );

    if (i === pageSpecs.length - 1) {
      painter.setStrokingColorRGB(0.65, 0.7, 0.78);
      painter.drawRectangle(340, 72, 224, 96, false);
      painter.setNonStrokingColorRGB(0.45, 0.5, 0.58);
      painter.setFont(regular, 11);
      painter.drawText('Signature Area', 352, 84);
    }

    painter.finishDrawing();
  }

  await doc.save(outPath);
  return inspectPdf(outPath, 'NitroPDF-Sample.pdf');
}

export async function renderPageThumbnail(
  path: string,
  pageIndex: number
): Promise<NitroImage> {
  const bitmap = await PdfRenderer.renderPageToBitmap({
    path,
    pageIndex,
    scale: 0.35,
  });
  return ImageFactory.loadFromRawPixelData({
    buffer: bitmap.data,
    width: bitmap.width,
    height: bitmap.height,
    pixelFormat: 'RGBA',
  });
}

export async function renderPagePreview(
  path: string,
  pageIndex: number,
  scale = 1.6
): Promise<RenderedPage> {
  const [doc, bitmap] = await Promise.all([
    PdfDocument.open(path),
    PdfRenderer.renderPageToBitmap({
      path,
      pageIndex,
      scale,
    }),
  ]);
  const rotation = doc.getPage(pageIndex).getRotation();
  const image = ImageFactory.loadFromRawPixelData({
    buffer: bitmap.data,
    width: bitmap.width,
    height: bitmap.height,
    pixelFormat: 'RGBA',
  });
  return {
    image,
    width: bitmap.width,
    height: bitmap.height,
    aspectRatio: bitmap.width / bitmap.height,
    rotation,
  };
}

export async function rotatePageAndSave(
  summary: PdfDocSummary,
  pageIndex: number,
  deltaDegrees: 90 | -90
): Promise<PdfDocSummary> {
  const doc = await PdfDocument.open(summary.path);
  const page = doc.getPage(pageIndex);
  const nextRotation = (page.getRotation() + deltaDegrees + 360) % 360;
  page.setRotation(nextRotation);

  const outPath = makeTempPath('rotated');
  await doc.save(outPath);
  return inspectPdf(outPath, summary.name);
}

export async function captureHandwrittenSignature(): Promise<
  string | undefined
> {
  return fs.captureSignature('Draw Signature');
}

export async function signPdfWithDeviceKey(params: {
  summary: PdfDocSummary;
  pageIndex: number;
  signatureBase64: string;
  signerName: string;
  reason: string;
  placement: SignaturePlacement;
}): Promise<PdfDocSummary> {
  const { summary, pageIndex, signatureBase64, signerName, reason, placement } =
    params;

  const doc = await PdfDocument.open(summary.path);
  const page = doc.getPage(pageIndex);
  const pageWidth = page.width;
  const sigWidth = Math.min(200, pageWidth * 0.36);
  const sigHeight = 84;
  const margin = 44;

  let x = pageWidth - sigWidth - margin;
  if (placement === 'bottom-left') {
    x = margin;
  } else if (placement === 'bottom-center') {
    x = Math.max(margin, (pageWidth - sigWidth) / 2);
  }
  const y = 76;

  const certBase64 = await fs.getOrCreateSigningCertificate(
    signerName.trim() || 'NitroUI Signer'
  );
  const signer: Signer = {
    getCertificateChain: async () => [certBase64],
    sign: async (digestBase64) => fs.signDigest(digestBase64),
  };

  const baseName = summary.name.replace(/\.pdf$/i, '');
  const signedName = baseName.endsWith('-signed')
    ? `${baseName}.pdf`
    : `${baseName}-signed.pdf`;
  const outPath = makeTempPath('signed');

  await signPdf(signer, {
    inputPath: summary.path,
    outputPath: outPath,
    conformanceLevel: 'B-B',
    hashAlgorithm: 'SHA256',
    visibleImageSignature: {
      pageIndex,
      x,
      y,
      width: sigWidth,
      height: sigHeight,
      image: {
        base64: signatureBase64,
        fit: 'contain',
      },
      signerName: signerName.trim() || 'NitroUI Signer',
      reason: reason.trim() || 'Approved',
      location: 'On-device (NitroUI)',
    },
  });

  return inspectPdf(outPath, signedName);
}

export async function sharePdfFile(path: string): Promise<void> {
  await fs.shareFile(path);
}
