import NetInfo, {type NetInfoState} from '@react-native-community/netinfo';
import {configureStore} from '@reduxjs/toolkit';
import {act, render, screen} from '@testing-library/react-native';
import type {ComponentProps} from 'react';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {authReducer, setAuthenticated} from '../src/features/auth/authSlice';
import {booksApi} from '../src/features/books/booksApi';
import {
  booksCacheReducer,
  hydrateBooksCache,
} from '../src/features/books/booksCacheSlice';
import {BookDetailsScreen} from '../src/features/books/screens/BookDetailsScreen';
import {HomeScreen} from '../src/features/books/screens/HomeScreen';
import type {BookSummary} from '../src/features/books/types';
import {ConnectivityManager} from '../src/features/connectivity/ConnectivityManager';
import {
  connectivityReducer,
  setConnectivityStatus,
} from '../src/features/connectivity/connectivitySlice';
import {
  favouritesLoaded,
  favouritesReducer,
} from '../src/features/favourites/favouritesSlice';
import {OfflineBanner} from '../src/components/OfflineBanner';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({navigate: jest.fn()}),
}));

const book: BookSummary = {
  id: 'OL45804W',
  title: 'Fantastic Mr Fox',
  authors: ['Roald Dahl'],
  coverUrl: null,
  firstPublishYear: 1970,
  editionCount: 42,
};

const user = {
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: null,
};

function createTestStore(books: BookSummary[] = [book]) {
  const testStore = configureStore({
    reducer: {
      auth: authReducer,
      connectivity: connectivityReducer,
      favourites: favouritesReducer,
      booksCache: booksCacheReducer,
      [booksApi.reducerPath]: booksApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(booksApi.middleware),
  });

  testStore.dispatch(setAuthenticated({user}));
  testStore.dispatch(setConnectivityStatus('offline'));
  testStore.dispatch(favouritesLoaded({userId: user.id, favourites: []}));
  testStore.dispatch(
    hydrateBooksCache({
      list: books,
      listCachedAt: books.length > 0 ? '2026-12-11T10:00:00.000Z' : null,
      details: {},
    }),
  );

  return testStore;
}

const safeAreaMetrics = {
  frame: {x: 0, y: 0, width: 390, height: 844},
  insets: {top: 24, left: 0, right: 0, bottom: 0},
};

describe('offline behaviour', () => {
  beforeEach(() => jest.clearAllMocks());

  test('renders the cached Home list with the global offline banner', async () => {
    const testStore = createTestStore();

    await render(
      <Provider store={testStore}>
        <SafeAreaProvider initialMetrics={safeAreaMetrics}>
          <OfflineBanner />
          <HomeScreen />
        </SafeAreaProvider>
      </Provider>,
    );

    expect(screen.getByText('Offline — showing saved books')).toBeOnTheScreen();
    expect(screen.getByText('Fantastic Mr Fox')).toBeOnTheScreen();
    expect(screen.getByText(/Saved/)).toBeOnTheScreen();
  });

  test('keeps Sign out accessible when offline Home has no cached books', async () => {
    const testStore = createTestStore([]);

    await render(
      <Provider store={testStore}>
        <HomeScreen />
      </Provider>,
    );

    expect(screen.getByText('No saved books yet')).toBeOnTheScreen();
    expect(screen.getByRole('button', {name: 'Sign out'})).toBeOnTheScreen();
  });

  test('shows a saved summary when full details were not cached', async () => {
    const testStore = createTestStore();
    const props = {
      route: {
        key: 'BookDetails-test',
        name: 'BookDetails',
        params: {bookId: book.id},
      },
      navigation: {},
    } as ComponentProps<typeof BookDetailsScreen>;

    await render(
      <Provider store={testStore}>
        <BookDetailsScreen {...props} />
      </Provider>,
    );

    expect(screen.getByText('Fantastic Mr Fox')).toBeOnTheScreen();
    expect(
      screen.getByText('Full details are unavailable offline. Showing the saved summary.'),
    ).toBeOnTheScreen();
  });

  test('invalidates book queries once for one offline-to-online transition', async () => {
    const testStore = createTestStore();
    const dispatched: unknown[] = [];
    const originalDispatch = testStore.dispatch;
    jest.spyOn(testStore, 'dispatch').mockImplementation(action => {
      dispatched.push(action);
      return originalDispatch(action);
    });
    let connectionListener: ((state: NetInfoState) => void) | undefined;
    jest.mocked(NetInfo.addEventListener).mockImplementation(listener => {
      connectionListener = listener;
      return jest.fn();
    });

    await render(
      <Provider store={testStore}>
        <ConnectivityManager />
      </Provider>,
    );

    const offline = {
      type: 'none',
      isConnected: false,
      isInternetReachable: false,
      details: null,
    } as NetInfoState;
    const online = {
      type: 'wifi',
      isConnected: true,
      isInternetReachable: true,
      details: {isConnectionExpensive: false, ssid: null, bssid: null},
    } as NetInfoState;

    await act(() => connectionListener?.(offline));
    await act(() => connectionListener?.(online));
    await act(() => connectionListener?.(online));

    expect(dispatched.filter(booksApi.util.invalidateTags.match)).toHaveLength(1);
  });
});
