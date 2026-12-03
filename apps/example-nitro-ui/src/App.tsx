import type { Image as NitroImage } from 'react-nitro-renderer/hybrids';

import { useCallback, useState } from 'react';
import {
  Image,
  ScrollView,
  ScrollViewContent,
  Text,
  useSafeAreaInsets,
  View,
} from 'react-nitro-renderer';

import { ActionButton } from './components/ActionButton';
import {
  runCreateAndPaintDemo,
  runDiagnosticsDemo,
  runEncryptionDemo,
  runMetadataAndFormsDemo,
  runRotateAndPagesDemo,
  type DemoResult,
} from './demos';

export function App() {
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    'Tap any demo below to run @doko/nitro-ui-pdf-editor natively.',
  ]);
  const [preview, setPreview] = useState<NitroImage | undefined>(undefined);
  const [previewAspect, setPreviewAspect] = useState<number>(612 / 792);

  const execute = useCallback(
    async (label: string, runner: () => Promise<DemoResult>) => {
      setBusy(true);
      setLogs([`Running: ${label}...`]);
      try {
        const result = await runner();
        setLogs(result.logs);
        if (result.preview) {
          setPreview(result.preview);
          if (result.previewAspectRatio) {
            setPreviewAspect(result.previewAspectRatio);
          }
        }
      } catch (error) {
        setLogs([
          `Error in ${label}: ${error instanceof Error ? error.message : String(error)}`,
        ]);
      } finally {
        setBusy(false);
      }
    },
    []
  );

  return (
    <View layout={{ flex: 1 }} style={{ background: 0xf4f4f5ff }}>
      <View
        layout={{
          paddingTop: insets.top + 14,
          paddingBottom: 14,
          paddingHorizontal: 20,
        }}
        style={{ background: 0xffffffff }}
      >
        <Text fontSize={22} fontWeight="bold" color={0x18181bff}>
          NitroUI PDF Editor
        </Text>
        <Text fontSize={13} color={0x71717aff} layout={{ marginTop: 2 }}>
          PoDoFo + Nitro v1 (C++ iOS / Kotlin Android)
        </Text>
      </View>

      <ScrollView layout={{ flex: 1 }}>
        <ScrollViewContent
          layout={{
            padding: 16,
            paddingBottom: insets.bottom + 24,
            gap: 12,
          }}
        >
          <ActionButton
            title="Run Full Diagnostics"
            subtitle="End-to-end check of create, paint, forms, encryption & rendering"
            accent
            disabled={busy}
            onPress={() => void execute('Diagnostics', runDiagnosticsDemo)}
          />

          <ActionButton
            title="Create & Paint PDF"
            subtitle="Draws shapes + text, extracts text, renders zero-copy RGBA preview"
            disabled={busy}
            onPress={() =>
              void execute('Create & Paint', runCreateAndPaintDemo)
            }
          />

          <ActionButton
            title="Multi-Page & Rotate"
            subtitle="Creates 2 pages, rotates page 0 by 90°, renders preview"
            disabled={busy}
            onPress={() =>
              void execute('Rotate & Pages', runRotateAndPagesDemo)
            }
          />

          <ActionButton
            title="Metadata, Annotations & Forms"
            subtitle="Sets PDF metadata, FreeText annotation, TextBox & CheckBox"
            disabled={busy}
            onPress={() =>
              void execute('Metadata & Forms', runMetadataAndFormsDemo)
            }
          />

          <ActionButton
            title="AES-256 Encryption"
            subtitle="Encrypts PDF with passwords, verifies isEncrypted, unlocks"
            disabled={busy}
            onPress={() => void execute('Encryption', runEncryptionDemo)}
          />

          {preview ? (
            <View
              layout={{
                padding: 12,
                borderWidth: 1,
                alignItems: 'center',
              }}
              style={{
                background: 0xffffffff,
                borderColor: 0xe4e4e7ff,
                cornerRadius: 12,
              }}
            >
              <Text
                fontSize={13}
                fontWeight="semibold"
                color={0x52525bff}
                layout={{ marginBottom: 8, alignSelf: 'flex-start' }}
              >
                Zero-Copy Page Preview
              </Text>
              <Image
                image={preview}
                resizeMode="contain"
                layout={{
                  width: 260,
                  height: Math.round(260 / previewAspect),
                }}
                style={{ background: 0xfafafaff, cornerRadius: 6 }}
              />
            </View>
          ) : null}

          <View
            layout={{
              padding: 12,
              borderWidth: 1,
              gap: 4,
            }}
            style={{
              background: 0x18181bff,
              borderColor: 0x27272aff,
              cornerRadius: 12,
            }}
          >
            <Text fontSize={12} fontWeight="semibold" color={0xa1a1aaff}>
              OUTPUT LOG
            </Text>
            {logs.map((line, idx) => (
              <Text key={`${idx}-${line}`} fontSize={12} color={0xf4f4f5ff}>
                {line}
              </Text>
            ))}
          </View>
        </ScrollViewContent>
      </ScrollView>
    </View>
  );
}
