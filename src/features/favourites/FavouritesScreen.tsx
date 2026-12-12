import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { BookCard } from '../../components/BookCard';
import { ScreenState } from '../../components/ScreenState';
import { TabScreen } from '../../components/TabScreen';
import type { AppStackParamList } from '../../navigation/navigationTypes';
import { useAppTheme } from '../../theme/ThemeProvider';
import {
  fontFamilies,
  layout,
  spacing,
  typography,
  type ThemeColors,
} from '../../theme/tokens';
import { toggleFavourite } from './favouritesSlice';

type Navigation = NativeStackNavigationProp<AppStackParamList>;

export function FavouritesScreen() {
  const navigation = useNavigation<Navigation>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const columns = width >= layout.tabletBreakpoint ? 3 : 2;
  const availableWidth =
    Math.min(width, layout.maxContentWidth) - spacing.xl * 2;
  const itemWidth = (availableWidth - spacing.md * (columns - 1)) / columns;
  const itemStyle = { width: itemWidth };
  const { items, status, persistenceError } = useAppSelector(
    state => state.favourites,
  );
  const favourites = Object.values(items).sort((left, right) =>
    right.favouritedAt.localeCompare(left.favouritedAt),
  );

  const emptyState =
    status === 'loading' ? (
      <ScreenState title="Loading favourites" loading />
    ) : (
      <ScreenState
        title="Your shelf is waiting"
        message="Tap the heart on Discover or Book Details to build an offline reading list."
        icon="heart"
      />
    );

  return (
    <TabScreen>
      <FlatList
        key={columns}
        data={favourites}
        numColumns={columns}
        keyExtractor={book => book.id}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
            <Text style={styles.title}>Saved favourites</Text>
            <Text style={styles.subtitle}>
              {favourites.length > 0
                ? `${favourites.length} ${
                    favourites.length === 1 ? 'book' : 'books'
                  } available on your personal shelf.`
                : 'Books you love, kept ready for your next reading moment.'}
            </Text>
            {persistenceError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {persistenceError}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={emptyState}
        renderItem={({ item }) => (
          <View style={[styles.item, itemStyle]}>
            <BookCard
              book={item}
              isFavourite
              onPress={() =>
                navigation.navigate('BookDetails', { bookId: item.id })
              }
              onToggleFavourite={() => dispatch(toggleFavourite(item))}
            />
          </View>
        )}
      />
    </TabScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    listContent: {
      width: '100%',
      maxWidth: layout.maxContentWidth,
      alignSelf: 'center',
      padding: spacing.xl,
      paddingBottom: spacing.xxxl,
    },
    row: { gap: spacing.md },
    item: { marginBottom: spacing.lg },
    header: { gap: spacing.sm, marginBottom: spacing.xl },
    eyebrow: {
      color: colors.accent,
      fontSize: typography.caption,
      fontWeight: '900',
      letterSpacing: 1.5,
    },
    title: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.display,
      fontWeight: '800',
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: typography.body,
      lineHeight: 24,
    },
    error: {
      color: colors.danger,
      fontSize: typography.small,
      marginTop: spacing.sm,
    },
  });
}
