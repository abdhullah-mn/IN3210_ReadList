import {
  booksCacheReducer,
  cacheBookList,
} from '../src/features/books/booksCacheSlice';
import type {BookSummary} from '../src/features/books/types';

const book: BookSummary = {
  id: 'OL1W',
  title: 'A Test Book',
  authors: ['A. Reader'],
  coverUrl: null,
  firstPublishYear: 2024,
  editionCount: 1,
};

describe('books cache reducer', () => {
  test('preserves the last useful list when a successful response is empty', () => {
    const populated = booksCacheReducer(undefined, cacheBookList([book]));
    const afterEmpty = booksCacheReducer(populated, cacheBookList([]));

    expect(afterEmpty.list).toEqual([book]);
    expect(afterEmpty.listCachedAt).toBe(populated.listCachedAt);
  });
});
