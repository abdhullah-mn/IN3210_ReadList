import {
  Feather,
  type FeatherIconName,
} from '@react-native-vector-icons/feather/static';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useMemo } from 'react';
import { useAppTheme } from '../theme/ThemeProvider';
import {
  fontFamilies,
  spacing,
  typography,
  type ThemeColors,
} from '../theme/tokens';
import { AppButton } from './AppButton';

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
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : (
        <Feather name={icon} size={44} color={theme.colors.primary} />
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

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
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
      fontFamily: fontFamilies.display,
      textAlign: 'center',
    },
    message: {
      color: colors.textMuted,
      fontSize: typography.body,
      lineHeight: 23,
      textAlign: 'center',
    },
  });
}
