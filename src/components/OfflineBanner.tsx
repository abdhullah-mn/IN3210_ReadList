import {Feather} from '@react-native-vector-icons/feather/static';
import {StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppSelector} from '../app/hooks';
import {colors, spacing, typography} from '../theme/tokens';

export function OfflineBanner() {
  const isOffline = useAppSelector(state => state.connectivity.status === 'offline');
  const insets = useSafeAreaInsets();

  if (!isOffline) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      style={[styles.banner, {paddingTop: Math.max(insets.top, spacing.sm)}]}>
      <Feather name="wifi-off" size={16} color={colors.warning} />
      <Text style={styles.text}>Offline — showing saved books</Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
  text: {color: colors.warning, fontSize: typography.small, fontWeight: '700'},
});
