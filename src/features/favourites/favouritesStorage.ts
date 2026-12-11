import AsyncStorage from '@react-native-async-storage/async-storage';
import type {FavouriteBook} from '../books/types';

export const favouritesKey = (userId: number) => `@readlist/v1/favourites:${userId}`;

function isFavourite(value: unknown): value is FavouriteBook {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const book = value as Partial<FavouriteBook>;
  return (
    typeof book.id === 'string' &&
    typeof book.title === 'string' &&
    Array.isArray(book.authors) &&
    book.authors.every(author => typeof author === 'string') &&
    typeof book.favouritedAt === 'string'
  );
}

export async function loadFavourites(userId: number) {
  const raw = await AsyncStorage.getItem(favouritesKey(userId));
  if (!raw) {
    return [];
  }
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(isFavourite) : [];
  } catch {
    return [];
  }
}

export async function saveFavourites(userId: number, favourites: FavouriteBook[]) {
  await AsyncStorage.setItem(favouritesKey(userId), JSON.stringify(favourites));
}
