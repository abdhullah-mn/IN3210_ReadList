import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import type {
  AuthSession,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from './types';

interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

interface RegisterResponse extends AuthUser {}

const SESSION_MINUTES = 60;

function toUser(response: AuthUser): AuthUser {
  return {
    id: response.id,
    username: response.username,
    email: response.email,
    firstName: response.firstName,
    lastName: response.lastName,
    image: response.image ?? null,
  };
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({baseUrl: 'https://dummyjson.com', timeout: 12_000}),
  endpoints: builder => ({
    login: builder.mutation<AuthSession, LoginRequest>({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: {...credentials, expiresInMins: SESSION_MINUTES},
      }),
      transformResponse: (response: LoginResponse) => ({
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        expiresAt: new Date(Date.now() + SESSION_MINUTES * 60_000).toISOString(),
        user: toUser(response),
      }),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: user => ({url: '/users/add', method: 'POST', body: user}),
    }),
    refreshSession: builder.mutation<RefreshResponse, {refreshToken: string}>({
      query: body => ({
        url: '/auth/refresh',
        method: 'POST',
        body: {...body, expiresInMins: SESSION_MINUTES},
      }),
    }),
    currentUser: builder.query<AuthUser, string>({
      query: accessToken => ({
        url: '/auth/me',
        headers: {Authorization: `Bearer ${accessToken}`},
      }),
      transformResponse: (response: AuthUser) => toUser(response),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useRefreshSessionMutation,
} = authApi;

export function refreshedSession(
  session: AuthSession,
  tokens: RefreshResponse,
): AuthSession {
  return {
    ...session,
    ...tokens,
    expiresAt: new Date(Date.now() + SESSION_MINUTES * 60_000).toISOString(),
  };
}
