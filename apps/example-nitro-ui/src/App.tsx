import { useCallback, useState } from 'react';

import {
  createSamplePdf,
  pickPdfDocument,
  sharePdfFile,
  type PdfDocSummary,
} from './pdfService';
import { HomeScreen } from './screens/HomeScreen';
import { SignScreen } from './screens/SignScreen';
import { ViewerScreen } from './screens/ViewerScreen';

type Route =
  | { name: 'home' }
  | { name: 'viewer' }
  | { name: 'sign'; pageIndex: number };

export function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [selectedDoc, setSelectedDoc] = useState<PdfDocSummary | undefined>(
    undefined
  );
  const [recentDocs, setRecentDocs] = useState<PdfDocSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | undefined>(
    undefined
  );

  const upsertDocument = useCallback((doc: PdfDocSummary) => {
    setSelectedDoc(doc);
    setRecentDocs((prev) => [
      doc,
      ...prev.filter((item) => item.path !== doc.path).slice(0, 5),
    ]);
  }, []);

  const handlePickPdf = useCallback(async () => {
    setBusy(true);
    setStatusMessage(undefined);
    try {
      const picked = await pickPdfDocument();
      if (picked) {
        upsertDocument(picked);
        setStatusMessage(`Opened ${picked.name}`);
      }
    } catch (error) {
      setStatusMessage(
        `Could not open PDF: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      setBusy(false);
    }
  }, [upsertDocument]);

  const handleCreateSample = useCallback(async () => {
    setBusy(true);
    setStatusMessage(undefined);
    try {
      const sample = await createSamplePdf();
      upsertDocument(sample);
      setStatusMessage('Created 3-page sample PDF');
    } catch (error) {
      setStatusMessage(
        `Could not create sample: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      setBusy(false);
    }
  }, [upsertDocument]);

  const handleShare = useCallback(async () => {
    if (!selectedDoc) return;
    try {
      await sharePdfFile(selectedDoc.path);
    } catch (error) {
      setStatusMessage(
        `Share failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }, [selectedDoc]);

  if (route.name === 'viewer' && selectedDoc) {
    return (
      <ViewerScreen
        document={selectedDoc}
        onBack={() => setRoute({ name: 'home' })}
        onDocumentUpdated={upsertDocument}
        onOpenSign={(pageIndex) => setRoute({ name: 'sign', pageIndex })}
      />
    );
  }

  if (route.name === 'sign' && selectedDoc) {
    return (
      <SignScreen
        document={selectedDoc}
        initialPageIndex={route.pageIndex}
        onBack={() => setRoute({ name: 'home' })}
        onSigned={upsertDocument}
      />
    );
  }

  return (
    <HomeScreen
      selectedDoc={selectedDoc}
      recentDocs={recentDocs}
      busy={busy}
      statusMessage={statusMessage}
      onPickPdf={() => {
        handlePickPdf().catch(() => {});
      }}
      onCreateSample={() => {
        handleCreateSample().catch(() => {});
      }}
      onSelectRecent={(doc) => {
        setSelectedDoc(doc);
        setStatusMessage(undefined);
      }}
      onOpenViewer={() => setRoute({ name: 'viewer' })}
      onOpenSign={() => setRoute({ name: 'sign', pageIndex: 0 })}
      onShare={() => {
        handleShare().catch(() => {});
      }}
    />
  );
}
