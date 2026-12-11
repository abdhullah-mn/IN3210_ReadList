import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {BookSummary, FavouriteBook} from '../books/types';

interface FavouritesState {
  ownerUserId: number | null;
  items: Record<string, FavouriteBook>;
  status: 'idle' | 'loading' | 'ready';
  persistenceError: string | null;
}

const initialState: FavouritesState = {
  ownerUserId: null,
  items: {},
  status: 'idle',
  persistenceError: null,
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouritesLoading(state, action: PayloadAction<number>) {
      state.ownerUserId = action.payload;
      state.items = {};
      state.status = 'loading';
      state.persistenceError = null;
    },
    favouritesLoaded(
      state,
      action: PayloadAction<{userId: number; favourites: FavouriteBook[]}>,
    ) {
      state.ownerUserId = action.payload.userId;
      state.items = Object.fromEntries(
        action.payload.favourites.map(book => [book.id, book]),
      );
      state.status = 'ready';
      state.persistenceError = null;
    },
    toggleFavourite(state, action: PayloadAction<BookSummary>) {
      const existing = state.items[action.payload.id];
      if (existing) {
        delete state.items[action.payload.id];
      } else {
        state.items[action.payload.id] = {
          ...action.payload,
          favouritedAt: new Date().toISOString(),
        };
      }
      state.persistenceError = null;
    },
    favouritesPersistenceFailed(state, action: PayloadAction<string>) {
      state.persistenceError = action.payload;
    },
    clearFavourites() {
      return initialState;
    },
  },
});

export const {
  favouritesLoading,
  favouritesLoaded,
  toggleFavourite,
  favouritesPersistenceFailed,
  clearFavourites,
} = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;
