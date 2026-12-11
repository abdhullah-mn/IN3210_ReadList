import {
  favouritesLoaded,
  favouritesReducer,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';
import type {BookSummary} from '../src/features/books/types';

const book: BookSummary = {
  id: 'OL1W',
  title: 'A Test Book',
  authors: ['A. Reader'],
  coverUrl: null,
  firstPublishYear: 2024,
  editionCount: 1,
};

describe('favourites reducer', () => {
  test('adds and removes a favourite without duplicates', () => {
    const added = favouritesReducer(undefined, toggleFavourite(book));
    expect(Object.keys(added.items)).toEqual(['OL1W']);

    const removed = favouritesReducer(added, toggleFavourite(book));
    expect(removed.items).toEqual({});
  });

  test('replaces state when another user is hydrated', () => {
    const firstUser = favouritesReducer(undefined, toggleFavourite(book));
    const secondUser = favouritesReducer(
      firstUser,
      favouritesLoaded({userId: 2, favourites: []}),
    );

    expect(secondUser.ownerUserId).toBe(2);
    expect(secondUser.items).toEqual({});
  });
});
