import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer';
import { useMemo } from 'react';

export interface ActionButtonProps {
  title: string;
  subtitle?: string;
  onPress: () => void;
  accent?: boolean;
  disabled?: boolean;
}

export function ActionButton({
  title,
  subtitle,
  onPress,
  accent = false,
  disabled = false,
}: ActionButtonProps) {
  const gestureRecognizers = useMemo(() => {
    const recognizer = new TapGestureRecognizer();
    recognizer.numberOfTapsRequired = 1;
    recognizer.onTap = () => {
      if (!disabled) {
        onPress();
      }
    };
    return [recognizer];
  }, [disabled, onPress]);

  return (
    <View
      gestureRecognizers={gestureRecognizers}
      layout={{
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderWidth: accent ? 0 : 1,
      }}
      style={{
        background: disabled ? 0xd4d4d8ff : accent ? 0x2563ebff : 0xffffffff,
        borderColor: 0xe4e4e7ff,
        cornerRadius: 12,
      }}
    >
      <Text
        fontSize={15}
        fontWeight="semibold"
        color={accent ? 0xffffffff : 0x18181bff}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          fontSize={12}
          color={accent ? 0xdbeafeff : 0x71717aff}
          layout={{ marginTop: 2 }}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
