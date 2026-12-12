import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';
import {useMemo} from 'react';
import {FlatList, StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {AppButton} from '../../../components/AppButton';
import {BookCard} from '../../../components/BookCard';
import {ScreenState} from '../../../components/ScreenState';
import type {AppStackParamList} from '../../../navigation/navigationTypes';
import {colors, layout, spacing, typography} from '../../../theme/tokens';
import {authApi} from '../../auth/authApi';
import {setAnonymous} from '../../auth/authSlice';
import {clearSession} from '../../auth/sessionStorage';
import {clearFavourites, toggleFavourite} from '../../favourites/favouritesSlice';
import {booksApi, useGetBooksQuery} from '../booksApi';

type Navigation = NativeStackNavigationProp<AppStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const dispatch = useAppDispatch();
  const {width} = useWindowDimensions();
  const columns = width >= layout.tabletBreakpoint ? 2 : 1;
  const networkStatus = useAppSelector(state => state.connectivity.status);
  const cachedBooks = useAppSelector(state => state.booksCache.list);
  const cachedAt = useAppSelector(state => state.booksCache.listCachedAt);
  const favourites = useAppSelector(state => state.favourites.items);
  const user = useAppSelector(state => state.auth.user);
  const isOffline = networkStatus === 'offline';
  const {data, error, isLoading, isFetching, refetch} = useGetBooksQuery(undefined, {
    skip: isOffline,
  });
  const books = data ?? cachedBooks;
  const isSavedCopy = !data && cachedBooks.length > 0;
  const savedLabel = useMemo(() => {
    if (!isSavedCopy || !cachedAt) {
      return null;
    }
    const date = new Date(cachedAt);
    return Number.isNaN(date.getTime()) ? 'Showing saved books' : `Saved ${date.toLocaleString()}`;
  }, [cachedAt, isSavedCopy]);

  const logout = async () => {
    try {
      await clearSession();
    } finally {
      dispatch(clearFavourites());
      dispatch(authApi.util.resetApiState());
      dispatch(booksApi.util.resetApiState());
      dispatch(setAnonymous(undefined));
    }
  };

  let stateContent = null;
  if (isLoading && books.length === 0) {
    stateContent = <ScreenState title="Loading your book list" loading />;
  } else if (error && books.length === 0) {
    stateContent = (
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
    stateContent = (
      <ScreenState
        title={isOffline ? 'No saved books yet' : 'No books found'}
        message={
          isOffline
            ? 'Connect once to load the fiction catalogue for offline use.'
            : 'Open Library returned an empty catalogue. Pull to refresh.'
        }
        icon={isOffline ? 'wifi-off' : 'book'}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.accountHeader}>
        <Text style={styles.eyebrow}>HELLO {user?.firstName.toUpperCase()}</Text>
        <AppButton label="Sign out" icon="log-out" variant="ghost" onPress={logout} />
      </View>
      {stateContent ?? (
        <FlatList
          key={columns}
          data={books}
          numColumns={columns}
          keyExtractor={book => book.id}
          columnWrapperStyle={columns > 1 ? styles.row : undefined}
          contentContainerStyle={styles.listContent}
          refreshing={isFetching && !isLoading}
          onRefresh={() => {
            if (!isOffline) {
              refetch();
            }
          }}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.title}>Discover fiction</Text>
                <Text style={styles.subtitle}>A focused list of books from Open Library.</Text>
                {savedLabel ? <Text style={styles.saved}>{savedLabel}</Text> : null}
                {error && books.length > 0 ? (
                  <Text accessibilityRole="alert" style={styles.saved}>
                    Refresh failed — the saved list is still available.
                  </Text>
                ) : null}
              </View>
            </View>
          }
          renderItem={({item}) => (
            <View style={styles.item}>
              <BookCard
                book={item}
                isFavourite={Boolean(favourites[item.id])}
                onPress={() => navigation.navigate('BookDetails', {bookId: item.id})}
                onToggleFavourite={() => dispatch(toggleFavourite(item))}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  listContent: {padding: spacing.lg, gap: spacing.md},
  row: {gap: spacing.md},
  item: {flex: 1, marginBottom: spacing.md},
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  header: {
    marginBottom: spacing.xl,
  },
  headerText: {gap: spacing.xs},
  eyebrow: {
    flex: 1,
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  title: {color: colors.text, fontSize: typography.title, fontWeight: '900'},
  subtitle: {color: colors.textMuted, fontSize: typography.body},
  saved: {
    color: colors.warning,
    fontSize: typography.caption,
    marginTop: spacing.xs,
  },
});
