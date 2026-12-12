import { Feather } from '@react-native-vector-icons/feather/static';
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
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Avatar } from '../../../components/Avatar';
import { BookCard } from '../../../components/BookCard';
import { ScreenState } from '../../../components/ScreenState';
import { TabScreen } from '../../../components/TabScreen';
import type { AppStackParamList } from '../../../navigation/navigationTypes';
import { useAppTheme } from '../../../theme/ThemeProvider';
import {
  fontFamilies,
  layout,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from '../../../theme/tokens';
import { toggleFavourite } from '../../favourites/favouritesSlice';
import { useGetBooksQuery } from '../booksApi';

type Navigation = NativeStackNavigationProp<AppStackParamList>;

function greetingForHour(hour: number) {
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function HomeScreen() {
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
  const networkStatus = useAppSelector(state => state.connectivity.status);
  const cachedBooks = useAppSelector(state => state.booksCache.list);
  const cachedAt = useAppSelector(state => state.booksCache.listCachedAt);
  const favourites = useAppSelector(state => state.favourites.items);
  const user = useAppSelector(state => state.auth.user);
  const isOffline = networkStatus === 'offline';
  const { data, error, isLoading, isFetching, refetch } = useGetBooksQuery(
    undefined,
    {
      skip: isOffline,
    },
  );
  const books = data ?? cachedBooks;
  const isSavedCopy = !data && cachedBooks.length > 0;
  const savedLabel = useMemo(() => {
    if (!isSavedCopy || !cachedAt) {
      return null;
    }
    const date = new Date(cachedAt);
    return Number.isNaN(date.getTime())
      ? 'Showing your saved catalogue'
      : `Saved ${date.toLocaleString()}`;
  }, [cachedAt, isSavedCopy]);
  const greeting = greetingForHour(new Date().getHours());

  let emptyState = null;
  if (isLoading && books.length === 0) {
    emptyState = <ScreenState title="Curating your book list" loading />;
  } else if (error && books.length === 0) {
    emptyState = (
      <ScreenState
        title="Books could not be loaded"
        message="Check your connection and try again."
        icon="alert-circle"
        actionLabel="Retry"
        actionDisabled={isOffline}
        onAction={() => refetch()}
      />
    );
  } else if (books.length === 0) {
    emptyState = (
      <ScreenState
        title={isOffline ? 'No saved books yet' : 'No books found'}
        message={
          isOffline
            ? 'Connect once to save the fiction catalogue for offline reading.'
            : 'Open Library returned an empty catalogue. Pull to refresh.'
        }
        icon={isOffline ? 'wifi-off' : 'book-open'}
      />
    );
  }

  return (
    <TabScreen>
      <FlatList
        key={columns}
        data={books}
        numColumns={columns}
        keyExtractor={book => book.id}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        refreshing={isFetching && !isLoading}
        onRefresh={() => {
          if (!isOffline) {
            refetch();
          }
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.profileHeader}>
              <Avatar
                imageUri={user?.image}
                firstName={user?.firstName}
                lastName={user?.lastName}
                accessibilityLabel={`${
                  user?.firstName || 'Reader'
                } profile picture`}
              />
              <View style={styles.greetingText}>
                <Text style={styles.eyebrow}>WELCOME BACK</Text>
                <Text style={styles.greeting}>
                  {greeting}, {user?.firstName || 'reader'}
                </Text>
              </View>
            </View>

            <View style={styles.discoveryBanner}>
              <View style={styles.bannerCopy}>
                <Text style={styles.bannerEyebrow}>EDITOR'S SHELF</Text>
                <Text style={styles.bannerTitle}>
                  Stories worth discovering
                </Text>
                <Text style={styles.bannerBody}>
                  {books.length > 0
                    ? `${books.length} fiction picks ready to explore.`
                    : 'A focused fiction collection from Open Library.'}
                </Text>
              </View>
              <View style={styles.bannerIcon}>
                <Feather
                  name="book-open"
                  size={30}
                  color={theme.colors.onPrimary}
                />
              </View>
            </View>

            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.title}>Discover fiction</Text>
                <Text style={styles.subtitle}>
                  Thoughtful reads for your next chapter.
                </Text>
              </View>
              <Feather name="compass" size={24} color={theme.colors.accent} />
            </View>
            {savedLabel ? <Text style={styles.saved}>{savedLabel}</Text> : null}
            {error && books.length > 0 ? (
              <Text accessibilityRole="alert" style={styles.saved}>
                Refresh failed — your saved list is still available.
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={emptyState ?? undefined}
        renderItem={({ item }) => (
          <View style={[styles.item, itemStyle]}>
            <BookCard
              book={item}
              isFavourite={Boolean(favourites[item.id])}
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
    header: { gap: spacing.lg, marginBottom: spacing.xl },
    profileHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    greetingText: { flex: 1, gap: spacing.xs },
    eyebrow: {
      color: colors.accent,
      fontSize: typography.caption,
      fontWeight: '900',
      letterSpacing: 1.4,
    },
    greeting: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.heading,
      fontWeight: '800',
    },
    discoveryBanner: {
      minHeight: 168,
      overflow: 'hidden',
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing.xl,
      borderRadius: radii.xl,
      backgroundColor: colors.primary,
    },
    bannerCopy: { flex: 1, gap: spacing.sm },
    bannerEyebrow: {
      color: colors.accent,
      fontSize: typography.caption,
      fontWeight: '900',
      letterSpacing: 1.5,
    },
    bannerTitle: {
      color: colors.onPrimary,
      fontFamily: fontFamilies.display,
      fontSize: typography.title,
      fontWeight: '800',
      lineHeight: 36,
    },
    bannerBody: {
      color: colors.onPrimary,
      fontSize: typography.small,
      lineHeight: 20,
    },
    bannerIcon: {
      width: 72,
      height: 72,
      marginLeft: spacing.md,
      borderRadius: radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.overlay,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    title: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.title,
      fontWeight: '800',
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: typography.small,
      marginTop: spacing.xs,
    },
    saved: {
      color: colors.warning,
      fontSize: typography.caption,
      fontWeight: '700',
    },
  });
}
