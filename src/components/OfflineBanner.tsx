import { Feather } from '@react-native-vector-icons/feather/static';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSelector } from '../app/hooks';
import { useAppTheme } from '../theme/ThemeProvider';
import { spacing, typography, type ThemeColors } from '../theme/tokens';

export function OfflineBanner() {
  const isOffline = useAppSelector(
    state => state.connectivity.status === 'offline',
  );
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const insetStyle = { paddingTop: Math.max(insets.top, spacing.sm) };

  if (!isOffline) {
    return null;
  }

  return (
    <View accessibilityRole="alert" style={[styles.banner, insetStyle]}>
      <Feather name="wifi-off" size={16} color={theme.colors.warning} />
      <Text style={styles.text}>Offline — showing saved books</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    banner: {
      minHeight: 40,
      paddingBottom: spacing.sm,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.warningSurface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
    },
    text: {
      color: colors.warning,
      fontSize: typography.small,
      fontWeight: '700',
    },
  });
}
