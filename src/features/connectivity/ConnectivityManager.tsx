import NetInfo from '@react-native-community/netinfo';
import {useEffect, useRef} from 'react';
import {refreshSecureSession} from '../../app/bootstrap';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {booksApi} from '../books/booksApi';
import {
  connectivityStatusFromNetInfo,
  setConnectivityStatus,
  type ConnectivityStatus,
} from './connectivitySlice';

export function ConnectivityManager() {
  const dispatch = useAppDispatch();
  const requiresRefresh = useAppSelector(state => state.auth.requiresRefresh);
  const previousStatus = useRef<ConnectivityStatus>('unknown');

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const nextStatus = connectivityStatusFromNetInfo(state);
      const didReconnect =
        previousStatus.current === 'offline' && nextStatus === 'online';

      dispatch(setConnectivityStatus(nextStatus));

      if (didReconnect) {
        dispatch(booksApi.util.invalidateTags(['Books']));
        if (requiresRefresh) {
          refreshSecureSession(dispatch);
        }
      }

      previousStatus.current = nextStatus;
    });

    return unsubscribe;
  }, [dispatch, requiresRefresh]);

  return null;
}
