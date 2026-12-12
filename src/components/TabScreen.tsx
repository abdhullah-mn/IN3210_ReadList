import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSelector } from '../app/hooks';
import { useAppTheme } from '../theme/ThemeProvider';

interface TabScreenProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
}

export function TabScreen({ children, style }: TabScreenProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const isOffline = useAppSelector(
    state => state.connectivity.status === 'offline',
  );
  const insetStyle = {
    backgroundColor: theme.colors.background,
    paddingTop: isOffline ? 0 : insets.top,
  };

  return <View style={[styles.screen, insetStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
