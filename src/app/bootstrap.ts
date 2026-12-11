import NetInfo from '@react-native-community/netinfo';
import {getApiErrorStatus} from './apiError';
import type {AppDispatch} from './store';
import {authApi, refreshedSession} from '../features/auth/authApi';
import {
  setAnonymous,
  setAuthenticated,
  setRequiresRefresh,
} from '../features/auth/authSlice';
import {
  clearSession,
  isSessionExpired,
  loadSession,
  saveSession,
} from '../features/auth/sessionStorage';
import {hydrateBooksCache} from '../features/books/booksCacheSlice';
import {loadBooksCache} from '../features/books/booksCacheStorage';
import {
  connectivityStatusFromNetInfo,
  setConnectivityStatus,
} from '../features/connectivity/connectivitySlice';
import {clearFavourites} from '../features/favourites/favouritesSlice';
import {hydrateFavouritesForUser} from '../features/favourites/hydrateFavourites';

export async function bootstrapApp(dispatch: AppDispatch) {
  let networkStatus: 'unknown' | 'online' | 'offline' = 'unknown';

  try {
    const netInfo = await NetInfo.fetch();
    networkStatus = connectivityStatusFromNetInfo(netInfo);
    dispatch(setConnectivityStatus(networkStatus));
  } catch {
    dispatch(setConnectivityStatus('unknown'));
  }

  try {
    dispatch(hydrateBooksCache(await loadBooksCache()));
  } catch {
    // A cache failure must not block authentication or online data.
  }

  try {
    let session = await loadSession();
    if (!session) {
      dispatch(setAnonymous(undefined));
      return;
    }

    let requiresRefresh = false;
    if (isSessionExpired(session)) {
      if (networkStatus === 'offline') {
        requiresRefresh = true;
      } else {
        try {
          const tokens = await dispatch(
            authApi.endpoints.refreshSession.initiate({
              refreshToken: session.refreshToken,
            }),
          ).unwrap();
          session = refreshedSession(session, tokens);
          await saveSession(session);
        } catch (error) {
          const status = getApiErrorStatus(error);
          if (status === 400 || status === 401) {
            await clearSession();
            dispatch(setAnonymous('Your session expired. Please sign in again.'));
            return;
          }
          requiresRefresh = true;
        }
      }
    }

    await hydrateFavouritesForUser(dispatch, session.user.id);
    dispatch(setAuthenticated({user: session.user, requiresRefresh}));
  } catch {
    dispatch(setAnonymous('Your saved session could not be restored.'));
  }
}

export async function refreshSecureSession(dispatch: AppDispatch) {
  try {
    const session = await loadSession();
    if (!session) {
      dispatch(clearFavourites());
      dispatch(setAnonymous(undefined));
      return;
    }
    const tokens = await dispatch(
      authApi.endpoints.refreshSession.initiate({
        refreshToken: session.refreshToken,
      }),
    ).unwrap();
    const refreshed = refreshedSession(session, tokens);
    await saveSession(refreshed);
    dispatch(setAuthenticated({user: refreshed.user}));
  } catch (error) {
    const status = getApiErrorStatus(error);
    if (status === 400 || status === 401) {
      await clearSession();
      dispatch(clearFavourites());
      dispatch(setAnonymous('Your session expired. Please sign in again.'));
      return;
    }
    dispatch(setRequiresRefresh(true));
  }
}
