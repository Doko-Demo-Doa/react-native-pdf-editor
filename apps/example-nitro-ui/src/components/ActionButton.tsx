import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer';
import { useMemo } from 'react';

import { useAppTheme } from '../theme';

export interface ActionButtonProps {
  title: string;
  subtitle?: string;
  badge?: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'tinted';
  disabled?: boolean;
  compact?: boolean;
}

export function ActionButton({
  title,
  subtitle,
  badge,
  onPress,
  variant = 'secondary',
  disabled = false,
  compact = false,
}: ActionButtonProps) {
  const theme = useAppTheme();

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

  const isPrimary = variant === 'primary';
  const isTinted = variant === 'tinted';

  const background = disabled
    ? theme.surfaceMuted
    : isPrimary
      ? theme.accent
      : isTinted
        ? theme.accentSoft
        : theme.surface;

  const titleColor = disabled
    ? theme.textSecondary
    : isPrimary
      ? theme.accentText
      : isTinted
        ? theme.accent
        : theme.textPrimary;

  const subtitleColor = disabled
    ? theme.textSecondary
    : isPrimary
      ? 0xdbeafeff
      : theme.textSecondary;

  return (
    <View
      gestureRecognizers={gestureRecognizers}
      layout={{
        paddingHorizontal: compact ? 12 : 16,
        paddingVertical: compact ? 10 : 14,
        borderWidth: isPrimary ? 0 : 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: compact ? 'center' : 'space-between',
        gap: 10,
      }}
      style={{
        background,
        borderColor: isTinted ? theme.accent : theme.border,
        cornerRadius: compact ? 10 : 14,
      }}
    >
      <View layout={compact ? undefined : { flex: 1 }}>
        <Text
          fontSize={compact ? 14 : 15}
          fontWeight="semibold"
          color={titleColor}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text fontSize={12} color={subtitleColor} layout={{ marginTop: 3 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {badge ? (
        <View
          layout={{ paddingHorizontal: 8, paddingVertical: 4 }}
          style={{
            background: isPrimary ? 0x1d4ed8ff : theme.surfaceMuted,
            cornerRadius: 8,
          }}
        >
          <Text
            fontSize={11}
            fontWeight="semibold"
            color={isPrimary ? theme.accentText : theme.textSecondary}
          >
            {badge}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
