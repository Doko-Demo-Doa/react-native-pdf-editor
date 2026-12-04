import {
  Image,
  ScrollView,
  ScrollViewContent,
  Text,
  TextInput,
  useSafeAreaInsets,
  View,
} from 'nitro-ui-renderer';
import { useCallback, useEffect, useState } from 'react';

import { ActionButton } from '../components/ActionButton';
import {
  captureHandwrittenSignature,
  renderPagePreview,
  sharePdfFile,
  signPdfWithDeviceKey,
  type PdfDocSummary,
  type RenderedPage,
  type SignaturePlacement,
} from '../pdfService';
import { useAppTheme } from '../theme';

export interface SignScreenProps {
  document: PdfDocSummary;
  initialPageIndex?: number;
  onBack: () => void;
  onSigned: (signedDoc: PdfDocSummary) => void;
}

const PLACEMENTS: Array<{ id: SignaturePlacement; label: string }> = [
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'bottom-center', label: 'Center' },
  { id: 'bottom-right', label: 'Bottom Right' },
];

export function SignScreen({
  document,
  initialPageIndex = 0,
  onBack,
  onSigned,
}: SignScreenProps) {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();

  const [pageIndex, setPageIndex] = useState(
    Math.min(initialPageIndex, Math.max(0, document.pageCount - 1))
  );
  const [rendered, setRendered] = useState<RenderedPage | undefined>(undefined);
  const [signatureBase64, setSignatureBase64] = useState<string | undefined>(
    undefined
  );
  const [signerName, setSignerName] = useState('Jane Doe');
  const [reason, setReason] = useState('Approved');
  const [placement, setPlacement] =
    useState<SignaturePlacement>('bottom-right');
  const [busy, setBusy] = useState(false);
  const [signedResult, setSignedResult] = useState<PdfDocSummary | undefined>(
    undefined
  );
  const [error, setError] = useState<string | undefined>(undefined);

  const activeDoc = signedResult ?? document;

  const refreshPreview = useCallback(async (path: string, idx: number) => {
    try {
      const next = await renderPagePreview(path, idx, 1.5);
      setRendered(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    refreshPreview(activeDoc.path, pageIndex).catch(() => {});
  }, [activeDoc.path, pageIndex, refreshPreview]);

  const handleDrawSignature = async () => {
    setError(undefined);
    try {
      const pngBase64 = await captureHandwrittenSignature();
      if (pngBase64) {
        setSignatureBase64(pngBase64);
        setSignedResult(undefined);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleSign = async () => {
    if (!signatureBase64) {
      setError('Draw a signature first using PencilKit.');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const nextDoc = await signPdfWithDeviceKey({
        summary: document,
        pageIndex,
        signatureBase64,
        signerName,
        reason,
        placement,
      });
      setSignedResult(nextDoc);
      onSigned(nextDoc);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleShareSigned = async () => {
    if (!signedResult) return;
    try {
      await sharePdfFile(signedResult.path);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const previewWidth = 260;
  const previewHeight = rendered
    ? Math.max(
        150,
        Math.min(340, Math.round(previewWidth / rendered.aspectRatio))
      )
    : 320;

  return (
    <View layout={{ flex: 1 }} style={{ background: theme.background }}>
      <View
        layout={{
          paddingTop: insets.top + 10,
          paddingBottom: 12,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
        style={{ background: theme.surface }}
      >
        <ActionButton title="← Back" compact onPress={onBack} />
        <View layout={{ flex: 1, alignItems: 'center' }}>
          <Text fontSize={15} fontWeight="semibold" color={theme.textPrimary}>
            Sign PDF (PAdES-B-B)
          </Text>
          <Text fontSize={12} color={theme.textSecondary}>
            {`Page ${pageIndex + 1} of ${activeDoc.pageCount}`}
          </Text>
        </View>
        <View layout={{ width: 64 }} />
      </View>

      <ScrollView layout={{ flex: 1 }}>
        <ScrollViewContent
          layout={{
            padding: 16,
            paddingBottom: insets.bottom + 28,
            gap: 14,
          }}
        >
          {error ? (
            <View
              layout={{ padding: 12, borderWidth: 1 }}
              style={{
                background: theme.dangerSoft,
                borderColor: theme.danger,
                cornerRadius: 12,
              }}
            >
              <Text fontSize={13} color={theme.danger}>
                {error}
              </Text>
            </View>
          ) : null}

          {signedResult ? (
            <View
              layout={{ padding: 14, borderWidth: 1, gap: 8 }}
              style={{
                background: theme.successSoft,
                borderColor: theme.success,
                cornerRadius: 14,
              }}
            >
              <Text fontSize={14} fontWeight="bold" color={theme.success}>
                {`Signed successfully (${signedResult.signatureCount} ${signedResult.signatureCount === 1 ? 'signature' : 'signatures'})`}
              </Text>
              <Text fontSize={12} color={theme.textPrimary}>
                Saved {signedResult.name} with EC P-256 PAdES-B-B signature +
                visible stamp.
              </Text>
              <ActionButton
                title="Share Signed PDF"
                variant="primary"
                compact
                onPress={() => {
                  handleShareSigned().catch(() => {});
                }}
              />
            </View>
          ) : null}

          <View
            layout={{
              padding: 12,
              borderWidth: 1,
              alignItems: 'center',
            }}
            style={{
              background: theme.surface,
              borderColor: theme.border,
              cornerRadius: 16,
            }}
          >
            {rendered ? (
              <Image
                image={rendered.image}
                resizeMode="contain"
                layout={{
                  width: previewWidth,
                  height: previewHeight,
                  borderWidth: 1,
                }}
                style={{
                  background: 0xffffffff,
                  borderColor: theme.border,
                  cornerRadius: 6,
                }}
              />
            ) : (
              <Text fontSize={13} color={theme.textSecondary}>
                Rendering preview...
              </Text>
            )}
          </View>

          {document.pageCount > 1 ? (
            <View layout={{ gap: 8 }}>
              <Text
                fontSize={12}
                fontWeight="semibold"
                color={theme.textSecondary}
              >
                TARGET PAGE
              </Text>
              <View layout={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {Array.from({ length: document.pageCount }, (_, i) => (
                  <ActionButton
                    key={`sign-page-${i}`}
                    title={`Page ${i + 1}`}
                    variant={i === pageIndex ? 'primary' : 'secondary'}
                    compact
                    disabled={busy}
                    onPress={() => setPageIndex(i)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          <View
            layout={{ padding: 14, borderWidth: 1, gap: 10 }}
            style={{
              background: theme.surface,
              borderColor: theme.border,
              cornerRadius: 16,
            }}
          >
            <Text fontSize={13} fontWeight="semibold" color={theme.textPrimary}>
              1. Visual Signature
            </Text>
            <ActionButton
              title={
                signatureBase64
                  ? 'Redraw Signature (PencilKit)'
                  : 'Draw Signature (PencilKit)'
              }
              subtitle={
                signatureBase64
                  ? 'Signature captured and ready to embed'
                  : 'Opens native PencilKit / Canvas pad'
              }
              badge={signatureBase64 ? 'Ready' : undefined}
              variant={signatureBase64 ? 'tinted' : 'primary'}
              disabled={busy}
              onPress={() => {
                handleDrawSignature().catch(() => {});
              }}
            />
          </View>

          <View
            layout={{ padding: 14, borderWidth: 1, gap: 10 }}
            style={{
              background: theme.surface,
              borderColor: theme.border,
              cornerRadius: 16,
            }}
          >
            <Text fontSize={13} fontWeight="semibold" color={theme.textPrimary}>
              2. Placement & Signer Info
            </Text>
            <View layout={{ flexDirection: 'row', gap: 8 }}>
              {PLACEMENTS.map((item) => (
                <View key={item.id} layout={{ flex: 1 }}>
                  <ActionButton
                    title={item.label}
                    variant={placement === item.id ? 'primary' : 'secondary'}
                    compact
                    disabled={busy}
                    onPress={() => setPlacement(item.id)}
                  />
                </View>
              ))}
            </View>

            <View layout={{ gap: 6, marginTop: 4 }}>
              <Text fontSize={12} color={theme.textSecondary}>
                Signer Name (X.509 CN)
              </Text>
              <TextInput
                defaultValue={signerName}
                placeholder="Your name"
                onTextChanged={(change) => setSignerName(change.text)}
                layout={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderWidth: 1,
                }}
                style={{
                  background: theme.surfaceMuted,
                  borderColor: theme.border,
                  cornerRadius: 10,
                }}
              />
            </View>

            <View layout={{ gap: 6 }}>
              <Text fontSize={12} color={theme.textSecondary}>
                Reason
              </Text>
              <TextInput
                defaultValue={reason}
                placeholder="Signing reason"
                onTextChanged={(change) => setReason(change.text)}
                layout={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderWidth: 1,
                }}
                style={{
                  background: theme.surfaceMuted,
                  borderColor: theme.border,
                  cornerRadius: 10,
                }}
              />
            </View>
          </View>

          <ActionButton
            title={busy ? 'Signing PDF...' : 'Sign & Save PAdES-B-B PDF'}
            subtitle="Generates EC P-256 certificate & signs digest natively"
            variant="primary"
            disabled={busy || !signatureBase64}
            onPress={() => {
              handleSign().catch(() => {});
            }}
          />
        </ScrollViewContent>
      </ScrollView>
    </View>
  );
}
