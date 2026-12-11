import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {FlatList, StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {BookCard} from '../../components/BookCard';
import {ScreenState} from '../../components/ScreenState';
import type {AppStackParamList} from '../../navigation/navigationTypes';
import {colors, layout, spacing, typography} from '../../theme/tokens';
import {toggleFavourite} from './favouritesSlice';

type Navigation = NativeStackNavigationProp<AppStackParamList>;

export function FavouritesScreen() {
  const navigation = useNavigation<Navigation>();
  const dispatch = useAppDispatch();
  const {width} = useWindowDimensions();
  const columns = width >= layout.tabletBreakpoint ? 2 : 1;
  const {items, status, persistenceError} = useAppSelector(state => state.favourites);
  const favourites = Object.values(items).sort((left, right) =>
    right.favouritedAt.localeCompare(left.favouritedAt),
  );

  if (status === 'loading') {
    return <ScreenState title="Loading favourites" loading />;
  }

  if (favourites.length === 0) {
    return (
      <ScreenState
        title="No favourites yet"
        message="Tap the heart on Home or Book Details to build your offline reading list."
        icon="heart"
      />
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        key={columns}
        data={favourites}
        numColumns={columns}
        keyExtractor={book => book.id}
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Your favourites</Text>
            <Text style={styles.subtitle}>
              Saved per account and available without a connection.
            </Text>
            {persistenceError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {persistenceError}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({item}) => (
          <View style={styles.item}>
            <BookCard
              book={item}
              isFavourite
              onPress={() => navigation.navigate('BookDetails', {bookId: item.id})}
              onToggleFavourite={() => dispatch(toggleFavourite(item))}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  listContent: {padding: spacing.lg},
  row: {gap: spacing.md},
  item: {flex: 1, marginBottom: spacing.md},
  header: {gap: spacing.xs, marginBottom: spacing.xl},
  title: {color: colors.text, fontSize: typography.title, fontWeight: '900'},
  subtitle: {color: colors.textMuted, fontSize: typography.body},
  error: {color: colors.danger, fontSize: typography.small, marginTop: spacing.sm},
});
