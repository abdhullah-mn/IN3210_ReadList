import AsyncStorage from '@react-native-async-storage/async-storage';
import type {FavouriteBook} from '../src/features/books/types';
import {
  favouritesKey,
  loadFavourites,
  saveFavourites,
} from '../src/features/favourites/favouritesStorage';

const favourite: FavouriteBook = {
  id: 'OL1W',
  title: 'A Test Book',
  authors: ['A. Reader'],
  coverUrl: null,
  firstPublishYear: 2024,
  editionCount: 1,
  favouritedAt: '2026-12-12T10:00:00.000Z',
};

describe('favourites storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test('round-trips a snapshot under its user-specific key', async () => {
    await saveFavourites(1, [favourite]);

    expect(favouritesKey(1)).toBe('@readlist/v1/favourites:1');
    expect(favouritesKey(2)).toBe('@readlist/v1/favourites:2');
    await expect(loadFavourites(1)).resolves.toEqual([favourite]);
    await expect(loadFavourites(2)).resolves.toEqual([]);
  });

  test('treats malformed JSON as an empty snapshot', async () => {
    await AsyncStorage.setItem(favouritesKey(1), '{not valid JSON');

    await expect(loadFavourites(1)).resolves.toEqual([]);
  });
});
