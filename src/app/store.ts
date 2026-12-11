import {
  configureStore,
  createListenerMiddleware,
  type TypedStartListening,
} from '@reduxjs/toolkit';
import {authApi} from '../features/auth/authApi';
import {authReducer} from '../features/auth/authSlice';
import {booksApi} from '../features/books/booksApi';
import {
  booksCacheReducer,
  cacheBookDetails,
  cacheBookList,
} from '../features/books/booksCacheSlice';
import {
  saveBookDetails,
  saveBookList,
} from '../features/books/booksCacheStorage';
import {connectivityReducer} from '../features/connectivity/connectivitySlice';
import {
  favouritesPersistenceFailed,
  favouritesReducer,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import {saveFavourites} from '../features/favourites/favouritesStorage';

const listenerMiddleware = createListenerMiddleware();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    connectivity: connectivityReducer,
    favourites: favouritesReducer,
    booksCache: booksCacheReducer,
    [authApi.reducerPath]: authApi.reducer,
    [booksApi.reducerPath]: booksApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware()
      .prepend(listenerMiddleware.middleware)
      .concat(authApi.middleware, booksApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
type AppStartListening = TypedStartListening<RootState, AppDispatch>;

const startAppListening = listenerMiddleware.startListening as AppStartListening;

startAppListening({
  actionCreator: toggleFavourite,
  effect: async (_action, listenerApi) => {
    listenerApi.cancelActiveListeners();
    await listenerApi.delay(30);
    const {favourites} = listenerApi.getState();
    if (favourites.ownerUserId === null) {
      return;
    }
    try {
      await saveFavourites(
        favourites.ownerUserId,
        Object.values(favourites.items),
      );
    } catch {
      listenerApi.dispatch(
        favouritesPersistenceFailed(
          'This change is visible now but could not be saved to this device.',
        ),
      );
    }
  },
});

startAppListening({
  matcher: booksApi.endpoints.getBooks.matchFulfilled,
  effect: async (action, listenerApi) => {
    listenerApi.dispatch(cacheBookList(action.payload));
    const cache = listenerApi.getState().booksCache;
    try {
      await saveBookList(cache.list, cache.listCachedAt);
    } catch {
      // The live result remains usable even if the device rejects a cache write.
    }
  },
});

startAppListening({
  matcher: booksApi.endpoints.getBookDetails.matchFulfilled,
  effect: async (action, listenerApi) => {
    listenerApi.dispatch(cacheBookDetails(action.payload));
    try {
      await saveBookDetails(listenerApi.getState().booksCache.details);
    } catch {
      // The live result remains usable even if the device rejects a cache write.
    }
  },
});
