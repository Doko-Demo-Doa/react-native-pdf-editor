import {
  Image,
  ScrollView,
  ScrollViewContent,
  Text,
  useSafeAreaInsets,
  View,
} from 'nitro-ui-renderer';
import { useCallback, useEffect, useState } from 'react';

import { ActionButton } from '../components/ActionButton';
import {
  renderPagePreview,
  rotatePageAndSave,
  type PdfDocSummary,
  type RenderedPage,
} from '../pdfService';
import { useAppTheme } from '../theme';

export interface ViewerScreenProps {
  document: PdfDocSummary;
  onBack: () => void;
  onDocumentUpdated: (next: PdfDocSummary) => void;
  onOpenSign: (pageIndex: number) => void;
}

export function ViewerScreen({
  document,
  onBack,
  onDocumentUpdated,
  onOpenSign,
}: ViewerScreenProps) {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const [pageIndex, setPageIndex] = useState(0);
  const [rendered, setRendered] = useState<RenderedPage | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  const loadPage = useCallback(async (path: string, idx: number) => {
    setLoading(true);
    setError(undefined);
    try {
      const next = await renderPagePreview(path, idx, 1.8);
      setRendered(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const safeIdx = Math.min(pageIndex, Math.max(0, document.pageCount - 1));
    if (safeIdx !== pageIndex) {
      setPageIndex(safeIdx);
      return;
    }
    loadPage(document.path, safeIdx).catch(() => {});
  }, [document.path, document.pageCount, pageIndex, loadPage]);

  const handleRotate = async (delta: 90 | -90) => {
    if (loading) return;
    setLoading(true);
    setError(undefined);
    try {
      const updated = await rotatePageAndSave(document, pageIndex, delta);
      onDocumentUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setLoading(false);
    }
  };

  const previewWidth = 310;
  const previewHeight = rendered
    ? Math.max(
        160,
        Math.min(460, Math.round(previewWidth / rendered.aspectRatio))
      )
    : 400;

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
            {document.name}
          </Text>
          <Text fontSize={12} color={theme.textSecondary}>
            {`Page ${pageIndex + 1} of ${document.pageCount}${rendered ? ` · ${rendered.rotation}°` : ''}`}
          </Text>
        </View>
        <ActionButton
          title="Sign"
          variant="tinted"
          compact
          onPress={() => onOpenSign(pageIndex)}
        />
      </View>

      <ScrollView layout={{ flex: 1 }}>
        <ScrollViewContent
          layout={{
            padding: 16,
            paddingBottom: insets.bottom + 24,
            gap: 14,
            alignItems: 'center',
          }}
        >
          {error ? (
            <View
              layout={{ width: '100%', padding: 12, borderWidth: 1 }}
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

          <View
            layout={{
              width: '100%',
              padding: 14,
              borderWidth: 1,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 360,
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
                  cornerRadius: 8,
                }}
              />
            ) : (
              <Text fontSize={14} color={theme.textSecondary}>
                {`Rendering page ${pageIndex + 1}...`}
              </Text>
            )}
          </View>

          <View layout={{ width: '100%', gap: 10 }}>
            <Text
              fontSize={12}
              fontWeight="semibold"
              color={theme.textSecondary}
              layout={{ paddingHorizontal: 4 }}
            >
              {`ROTATE PAGE ${pageIndex + 1}`}
            </Text>
            <View layout={{ flexDirection: 'row', gap: 10 }}>
              <View layout={{ flex: 1 }}>
                <ActionButton
                  title="↺ Rotate -90°"
                  compact
                  disabled={loading}
                  onPress={() => {
                    handleRotate(-90).catch(() => {});
                  }}
                />
              </View>
              <View layout={{ flex: 1 }}>
                <ActionButton
                  title="↻ Rotate +90°"
                  compact
                  disabled={loading}
                  onPress={() => {
                    handleRotate(90).catch(() => {});
                  }}
                />
              </View>
            </View>
          </View>

          {document.pageCount > 1 ? (
            <View layout={{ width: '100%', gap: 10 }}>
              <Text
                fontSize={12}
                fontWeight="semibold"
                color={theme.textSecondary}
                layout={{ paddingHorizontal: 4 }}
              >
                PAGES
              </Text>
              <View layout={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {Array.from({ length: document.pageCount }, (_, i) => (
                  <ActionButton
                    key={`page-${i}`}
                    title={`Page ${i + 1}`}
                    variant={i === pageIndex ? 'primary' : 'secondary'}
                    compact
                    disabled={loading}
                    onPress={() => setPageIndex(i)}
                  />
                ))}
              </View>
            </View>
          ) : null}
        </ScrollViewContent>
      </ScrollView>
    </View>
  );
}
