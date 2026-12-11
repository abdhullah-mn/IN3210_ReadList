import {Feather, type FeatherIconName} from '@react-native-vector-icons/feather/static';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';
import {colors, layout, radii, spacing, typography} from '../theme/tokens';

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
  const isDisabled = disabled || loading;
  const foreground =
    variant === 'primary' || variant === 'danger' ? colors.white : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{disabled: isDisabled, busy: loading}}
      disabled={isDisabled}
      onPress={onPress}
      style={({pressed}) => [
        styles.base,
        styles[variant],
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={18} color={foreground} /> : null}
          <Text style={[styles.label, {color: foreground}]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  primary: {backgroundColor: colors.primary},
  secondary: {backgroundColor: colors.surface, borderColor: colors.primary},
  danger: {backgroundColor: colors.danger},
  ghost: {backgroundColor: 'transparent'},
  label: {fontSize: typography.body, fontWeight: '700'},
  pressed: {opacity: 0.78},
  disabled: {opacity: 0.5},
});
