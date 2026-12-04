import {
  ScrollView,
  ScrollViewContent,
  Text,
  useSafeAreaInsets,
  View,
} from 'nitro-ui-renderer';

import { ActionButton } from '../components/ActionButton';
import { formatFileSize, type PdfDocSummary } from '../pdfService';
import { useAppTheme } from '../theme';

export interface HomeScreenProps {
  selectedDoc?: PdfDocSummary;
  recentDocs: PdfDocSummary[];
  busy: boolean;
  statusMessage?: string;
  onPickPdf: () => void;
  onCreateSample: () => void;
  onSelectRecent: (doc: PdfDocSummary) => void;
  onOpenViewer: () => void;
  onOpenSign: () => void;
  onShare: () => void;
}

export function HomeScreen({
  selectedDoc,
  recentDocs,
  busy,
  statusMessage,
  onPickPdf,
  onCreateSample,
  onSelectRecent,
  onOpenViewer,
  onOpenSign,
  onShare,
}: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const visibleRecents = recentDocs.filter(
    (item) => item.path !== selectedDoc?.path
  );

  return (
    <View layout={{ flex: 1 }} style={{ background: theme.background }}>
      <View
        layout={{
          paddingTop: insets.top + 16,
          paddingBottom: 14,
          paddingHorizontal: 20,
        }}
        style={{ background: theme.surface }}
      >
        <Text fontSize={26} fontWeight="bold" color={theme.textPrimary}>
          NitroPDF
        </Text>
        <Text
          fontSize={13}
          color={theme.textSecondary}
          layout={{ marginTop: 2 }}
        >
          On-device PDF preview, rotation & PAdES signing
        </Text>
      </View>

      <ScrollView layout={{ flex: 1 }}>
        <ScrollViewContent
          layout={{
            padding: 16,
            paddingBottom: insets.bottom + 28,
            gap: 14,
          }}
        >
          {statusMessage ? (
            <View
              layout={{
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderWidth: 1,
              }}
              style={{
                background: theme.accentSoft,
                borderColor: theme.accent,
                cornerRadius: 12,
              }}
            >
              <Text fontSize={13} color={theme.accent}>
                {statusMessage}
              </Text>
            </View>
          ) : null}

          {!selectedDoc ? (
            <View
              layout={{ padding: 20, borderWidth: 1, gap: 12 }}
              style={{
                background: theme.surface,
                borderColor: theme.border,
                cornerRadius: 18,
              }}
            >
              <Text fontSize={18} fontWeight="bold" color={theme.textPrimary}>
                Open a PDF document
              </Text>
              <Text fontSize={13} color={theme.textSecondary}>
                Pick any PDF from Files, or generate a 3-page sample document to
                try page previews, rotation, and PencilKit PAdES signing right
                away.
              </Text>
              <View layout={{ gap: 10, marginTop: 4 }}>
                <ActionButton
                  title="Pick PDF from Files"
                  subtitle="Opens native Files document picker"
                  variant="primary"
                  disabled={busy}
                  onPress={onPickPdf}
                />
                <ActionButton
                  title="Create 3-Page Sample PDF"
                  subtitle="Generated natively with PoDoFo"
                  variant="tinted"
                  disabled={busy}
                  onPress={onCreateSample}
                />
              </View>
            </View>
          ) : (
            <>
              <View
                layout={{ padding: 16, borderWidth: 1, gap: 10 }}
                style={{
                  background: theme.surface,
                  borderColor: theme.border,
                  cornerRadius: 18,
                }}
              >
                <View
                  layout={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <Text
                    fontSize={11}
                    fontWeight="semibold"
                    color={theme.textSecondary}
                  >
                    SELECTED DOCUMENT
                  </Text>
                  <View
                    layout={{ paddingHorizontal: 8, paddingVertical: 3 }}
                    style={{
                      background:
                        selectedDoc.signatureCount > 0
                          ? theme.successSoft
                          : theme.surfaceMuted,
                      cornerRadius: 8,
                    }}
                  >
                    <Text
                      fontSize={11}
                      fontWeight="semibold"
                      color={
                        selectedDoc.signatureCount > 0
                          ? theme.success
                          : theme.textSecondary
                      }
                    >
                      {selectedDoc.signatureCount > 0
                        ? `Signed (${selectedDoc.signatureCount})`
                        : 'Unsigned'}
                    </Text>
                  </View>
                </View>

                <Text fontSize={18} fontWeight="bold" color={theme.textPrimary}>
                  {selectedDoc.name}
                </Text>

                <Text fontSize={13} color={theme.textSecondary}>
                  {`${selectedDoc.pageCount} ${selectedDoc.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(selectedDoc.sizeBytes)}`}
                </Text>

                <View layout={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                  <View layout={{ flex: 1 }}>
                    <ActionButton
                      title="Change PDF"
                      variant="secondary"
                      compact
                      disabled={busy}
                      onPress={onPickPdf}
                    />
                  </View>
                  <View layout={{ flex: 1 }}>
                    <ActionButton
                      title="New Sample"
                      variant="tinted"
                      compact
                      disabled={busy}
                      onPress={onCreateSample}
                    />
                  </View>
                </View>
              </View>

              <Text
                fontSize={13}
                fontWeight="semibold"
                color={theme.textSecondary}
                layout={{ marginTop: 4, paddingHorizontal: 4 }}
              >
                QUICK ACTIONS
              </Text>

              <ActionButton
                title="Preview & Rotate Pages"
                subtitle="Browse rendered pages and rotate ±90° with PoDoFo"
                badge={`${selectedDoc.pageCount}p`}
                variant="primary"
                disabled={busy}
                onPress={onOpenViewer}
              />

              <ActionButton
                title="Sign Document (PAdES-B-B)"
                subtitle="Draw with PencilKit & sign with on-device EC P-256 key"
                badge="Sign"
                variant="secondary"
                disabled={busy}
                onPress={onOpenSign}
              />

              <ActionButton
                title="Share / Export PDF"
                subtitle="Save to Files or share via system share sheet"
                variant="secondary"
                disabled={busy}
                onPress={onShare}
              />
            </>
          )}

          {visibleRecents.length > 0 ? (
            <View layout={{ gap: 10, marginTop: 6 }}>
              <Text
                fontSize={13}
                fontWeight="semibold"
                color={theme.textSecondary}
                layout={{ paddingHorizontal: 4 }}
              >
                RECENT IN SESSION
              </Text>
              {visibleRecents.map((doc) => (
                <ActionButton
                  key={doc.path}
                  title={doc.name}
                  subtitle={`${doc.pageCount} pages · ${formatFileSize(doc.sizeBytes)}`}
                  badge={doc.signatureCount > 0 ? 'Signed' : undefined}
                  disabled={busy}
                  onPress={() => onSelectRecent(doc)}
                />
              ))}
            </View>
          ) : null}
        </ScrollViewContent>
      </ScrollView>
    </View>
  );
}
