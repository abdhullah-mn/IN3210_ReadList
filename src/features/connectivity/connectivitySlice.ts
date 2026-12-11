import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {NetInfoState} from '@react-native-community/netinfo';

export type ConnectivityStatus = 'unknown' | 'online' | 'offline';

const connectivitySlice = createSlice({
  name: 'connectivity',
  initialState: {status: 'unknown' as ConnectivityStatus},
  reducers: {
    setConnectivityStatus(state, action: PayloadAction<ConnectivityStatus>) {
      state.status = action.payload;
    },
  },
});

export function connectivityStatusFromNetInfo(
  state: Pick<NetInfoState, 'isConnected' | 'isInternetReachable'>,
): ConnectivityStatus {
  if (state.isConnected === false || state.isInternetReachable === false) {
    return 'offline';
  }
  if (state.isConnected === true) {
    return 'online';
  }
  return 'unknown';
}

export const {setConnectivityStatus} = connectivitySlice.actions;
export const connectivityReducer = connectivitySlice.reducer;
