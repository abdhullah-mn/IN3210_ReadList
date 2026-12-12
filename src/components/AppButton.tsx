import {
  Feather,
  type FeatherIconName,
} from '@react-native-vector-icons/feather/static';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';
import { useMemo } from 'react';
import { useAppTheme } from '../theme/ThemeProvider';
import {
  layout,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from '../theme/tokens';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: FeatherIconName;
  accessibilityHint?: string;
  style?: ViewStyle;
}

export function AppButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  icon,
  accessibilityHint,
  style,
}: AppButtonProps) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const isDisabled = disabled || loading;
  let foreground = theme.colors.primary;
  if (variant === 'primary') {
    foreground = theme.colors.onPrimary;
  } else if (variant === 'danger') {
    foreground = theme.colors.danger;
  }
  const foregroundStyle = { color: foreground };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={18} color={foreground} /> : null}
          <Text style={[styles.label, foregroundStyle]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    base: {
      minHeight: layout.minTouchTarget,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: colors.surface, borderColor: colors.primary },
    danger: {
      backgroundColor: colors.dangerSurface,
      borderColor: colors.danger,
    },
    ghost: { backgroundColor: 'transparent' },
    label: { fontSize: typography.body, fontWeight: '700' },
    pressed: { opacity: 0.78 },
    disabled: { opacity: 0.5 },
  });
}
