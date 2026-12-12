import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {BookDetails, BookId, BookSummary, CachedBookDetails} from './types';

export interface BooksCacheState {
  list: BookSummary[];
  listCachedAt: string | null;
  details: Record<BookId, CachedBookDetails>;
}

const initialState: BooksCacheState = {
  list: [],
  listCachedAt: null,
  details: {},
};

const booksCacheSlice = createSlice({
  name: 'booksCache',
  initialState,
  reducers: {
    hydrateBooksCache(_state, action: PayloadAction<BooksCacheState>) {
      return action.payload;
    },
    cacheBookList(state, action: PayloadAction<BookSummary[]>) {
      if (action.payload.length === 0) {
        return;
      }

      state.list = action.payload;
      state.listCachedAt = new Date().toISOString();
    },
    cacheBookDetails(state, action: PayloadAction<BookDetails>) {
      state.details[action.payload.id] = {
        book: action.payload,
        cachedAt: new Date().toISOString(),
      };

      const oldest = Object.entries(state.details)
        .sort(([, left], [, right]) => right.cachedAt.localeCompare(left.cachedAt))
        .slice(50);
      for (const [id] of oldest) {
        delete state.details[id];
      }
    },
  },
});

export const {hydrateBooksCache, cacheBookList, cacheBookDetails} =
  booksCacheSlice.actions;
export const booksCacheReducer = booksCacheSlice.reducer;
