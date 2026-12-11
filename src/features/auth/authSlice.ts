import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {AuthUser} from './types';

export type AuthStatus = 'restoring' | 'anonymous' | 'authenticated';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  requiresRefresh: boolean;
  error: string | null;
}

const initialState: AuthState = {
  status: 'restoring',
  user: null,
  requiresRefresh: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated(
      state,
      action: PayloadAction<{user: AuthUser; requiresRefresh?: boolean}>,
    ) {
      state.status = 'authenticated';
      state.user = action.payload.user;
      state.requiresRefresh = action.payload.requiresRefresh ?? false;
      state.error = null;
    },
    setAnonymous(state, action: PayloadAction<string | undefined>) {
      state.status = 'anonymous';
      state.user = null;
      state.requiresRefresh = false;
      state.error = action.payload ?? null;
    },
    setRequiresRefresh(state, action: PayloadAction<boolean>) {
      state.requiresRefresh = action.payload;
    },
    setAuthError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {setAuthenticated, setAnonymous, setRequiresRefresh, setAuthError} =
  authSlice.actions;
export const authReducer = authSlice.reducer;
