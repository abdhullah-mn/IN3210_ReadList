import {Feather, type FeatherIconName} from '@react-native-vector-icons/feather/static';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {colors, spacing, typography} from '../theme/tokens';
import {AppButton} from './AppButton';

interface ScreenStateProps {
  title: string;
  message?: string;
  loading?: boolean;
  icon?: FeatherIconName;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
}

export function ScreenState({
  title,
  message,
  loading = false,
  icon = 'book-open',
  actionLabel,
  onAction,
  actionDisabled,
}: ScreenStateProps) {
  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Feather name={icon} size={44} color={colors.primary} />
      )}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          disabled={actionDisabled}
          variant="secondary"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 23,
    textAlign: 'center',
  },
});
