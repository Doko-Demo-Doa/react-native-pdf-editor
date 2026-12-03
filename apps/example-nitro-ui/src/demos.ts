import { PdfDocument, PdfRenderer } from '@doko/nitro-ui-pdf-editor';
import { ExampleFs } from 'app-examplefs';
import {
  ImageFactory,
  type Image as NitroImage,
} from 'react-nitro-renderer/hybrids';

const fs = new ExampleFs();

export interface DemoResult {
  logs: string[];
  preview?: NitroImage;
  previewAspectRatio?: number;
}

function tempPath(filename: string): string {
  return `${fs.getTempDirectory()}/${filename}`;
}

async function renderPreview(
  path: string,
  pageIndex = 0
): Promise<{ preview: NitroImage; aspectRatio: number; info: string }> {
  const bitmap = await PdfRenderer.renderPageToBitmap({
    path,
    pageIndex,
    scale: 1.5,
  });
  const preview = ImageFactory.loadFromRawPixelData({
    buffer: bitmap.data,
    width: bitmap.width,
    height: bitmap.height,
    pixelFormat: 'RGBA',
  });
  return {
    preview,
    aspectRatio: bitmap.width / bitmap.height,
    info: `${bitmap.width}x${bitmap.height} (${bitmap.format}, ${bitmap.data.byteLength} bytes)`,
  };
}

export async function runCreateAndPaintDemo(): Promise<DemoResult> {
  const logs: string[] = [];
  const outPath = tempPath('nitro-demo-paint.pdf');

  const doc = PdfDocument.create();
  const page = doc.createPage(612, 792);
  const painter = page.createPainter();

  const bold = doc.getStandard14Font('HelveticaBold');
  const regular = doc.getStandard14Font('Helvetica');

  painter.setNonStrokingColorRGB(0.15, 0.39, 0.92);
  painter.drawRectangle(48, 690, 516, 56, true);

  painter.setNonStrokingColorRGB(1, 1, 1);
  painter.setFont(bold, 22);
  painter.drawText('NitroUI PDF Editor Demo', 64, 712);

  painter.setNonStrokingColorRGB(0.1, 0.1, 0.12);
  painter.setFont(regular, 14);
  painter.drawText(
    'Created natively with PoDoFo + Nitro v1 (zero-copy bitmap preview).',
    48,
    650
  );

  painter.setStrokingColorRGB(0.15, 0.39, 0.92);
  painter.drawLine(48, 632, 564, 632);

  painter.setNonStrokingColorRGB(0.95, 0.96, 0.99);
  painter.drawRectangle(48, 480, 240, 120, true);
  painter.setStrokingColorRGB(0.6, 0.65, 0.75);
  painter.drawRectangle(48, 480, 240, 120, false);

  painter.setNonStrokingColorRGB(0.06, 0.72, 0.5);
  painter.drawCircle(440, 540, 55, true);

  painter.finishDrawing();
  await doc.save(outPath);
  logs.push(`Saved PDF: ${outPath} (${doc.pageCount} page)`);

  const extracted = page.extractText();
  logs.push(`Extracted ${extracted.length} text entries`);

  const rendered = await renderPreview(outPath, 0);
  logs.push(`Rendered zero-copy preview: ${rendered.info}`);

  return {
    logs,
    preview: rendered.preview,
    previewAspectRatio: rendered.aspectRatio,
  };
}

export async function runRotateAndPagesDemo(): Promise<DemoResult> {
  const logs: string[] = [];
  const outPath = tempPath('nitro-demo-pages.pdf');

  const doc = PdfDocument.create();
  const p1 = doc.createPage(612, 792);
  const painter1 = p1.createPainter();
  painter1.setFont(doc.getStandard14Font('HelveticaBold'), 24);
  painter1.drawText('Page 1 (Rotated 90 deg)', 60, 700);
  painter1.finishDrawing();
  p1.setRotation(90);

  const p2 = doc.createPage(612, 792);
  const painter2 = p2.createPainter();
  painter2.setFont(doc.getStandard14Font('Helvetica'), 18);
  painter2.drawText('Page 2 (Portrait)', 60, 700);
  painter2.finishDrawing();

  await doc.save(outPath);
  logs.push(
    `Saved ${doc.pageCount} pages; page 0 rotation = ${p1.getRotation()}°`
  );

  const rendered = await renderPreview(outPath, 0);
  logs.push(`Rendered rotated page 0: ${rendered.info}`);

  return {
    logs,
    preview: rendered.preview,
    previewAspectRatio: rendered.aspectRatio,
  };
}

export async function runMetadataAndFormsDemo(): Promise<DemoResult> {
  const logs: string[] = [];
  const outPath = tempPath('nitro-demo-forms.pdf');

  const doc = PdfDocument.create();
  doc.setTitle('NitroUI Sample Document');
  doc.setAuthor('pdf-editor');
  doc.setSubject('Metadata, Annotations & AcroForm');
  doc.setCreator('example-nitro-ui');

  const page = doc.createPage(612, 792);
  const painter = page.createPainter();
  painter.setFont(doc.getStandard14Font('HelveticaBold'), 20);
  painter.drawText('Metadata, Annotations & Form Fields', 48, 720);
  painter.finishDrawing();

  const note = page.createAnnotation('FreeText', 48, 640, 320, 40);
  note.setContents('Hello from NitroUI FreeText annotation');

  const textBox = doc.createTextBox('signer_name');
  textBox.setText('Jane Doe');
  const checkBox = doc.createCheckBox('agree_terms');
  checkBox.setChecked(true);

  await doc.save(outPath);

  const reopened = await PdfDocument.open(outPath);
  logs.push(`Title: ${reopened.getTitle()}`);
  logs.push(`Author: ${reopened.getAuthor()}`);
  logs.push(`Annotations on p0: ${reopened.getPage(0).getAnnotationCount()}`);
  logs.push(`AcroForm fields: ${reopened.fieldCount}`);
  if (reopened.fieldCount >= 2) {
    const f0 = reopened.getFieldAt(0);
    const f1 = reopened.getFieldAt(1);
    logs.push(`Field 0 (${f0.fullName}): ${f0.getText()}`);
    logs.push(`Field 1 (${f1.fullName}): checked=${f1.isChecked()}`);
  }

  const rendered = await renderPreview(outPath, 0);
  return {
    logs,
    preview: rendered.preview,
    previewAspectRatio: rendered.aspectRatio,
  };
}

export async function runEncryptionDemo(): Promise<DemoResult> {
  const logs: string[] = [];
  const outPath = tempPath('nitro-demo-encrypted.pdf');

  const doc = PdfDocument.create();
  const page = doc.createPage(612, 792);
  const painter = page.createPainter();
  painter.setFont(doc.getStandard14Font('HelveticaBold'), 20);
  painter.drawText('AES-256 Protected PDF', 48, 720);
  painter.finishDrawing();

  doc.setEncrypted('user123', 'owner456', {
    print: true,
    copy: false,
    edit: false,
  });
  await doc.save(outPath);

  const encrypted = await PdfDocument.isEncrypted(outPath);
  logs.push(`isEncrypted(path) = ${encrypted}`);

  const unlocked = await PdfDocument.open(outPath, 'user123');
  const info = unlocked.getEncryptionInfo();
  logs.push(
    `Unlocked! algorithm=${info?.algorithm}, keyLength=${info?.keyLengthBits}-bit, copy=${info?.permissions.copy}`
  );

  return { logs };
}

export async function runDiagnosticsDemo(): Promise<DemoResult> {
  const logs: string[] = [];
  const runCheck = async (name: string, fn: () => Promise<void>) => {
    try {
      await fn();
      logs.push(`PASS: ${name}`);
    } catch (error) {
      logs.push(
        `FAIL: ${name} — ${error instanceof Error ? error.message : String(error)}`
      );
    }
  };

  let lastPreview: NitroImage | undefined;
  let lastAspect: number | undefined;

  await runCheck('Create, paint, extract text, zero-copy render', async () => {
    const res = await runCreateAndPaintDemo();
    lastPreview = res.preview;
    lastAspect = res.previewAspectRatio;
  });

  await runCheck('Multi-page & rotation', async () => {
    await runRotateAndPagesDemo();
  });

  await runCheck('Metadata, annotations & AcroForm', async () => {
    await runMetadataAndFormsDemo();
  });

  await runCheck('AES-256 encryption & reopen', async () => {
    await runEncryptionDemo();
  });

  await runCheck('Write bitmap to PNG file', async () => {
    const pdfPath = tempPath('nitro-demo-paint.pdf');
    const pngPath = tempPath('nitro-demo-page0.png');
    const bitmap = await PdfRenderer.renderPageToBitmap({
      path: pdfPath,
      pageIndex: 0,
      scale: 1,
    });
    await PdfRenderer.writeBitmapToImage(bitmap, {
      outputPath: pngPath,
      format: 'png',
    });
  });

  return {
    logs,
    preview: lastPreview,
    previewAspectRatio: lastAspect,
  };
}
