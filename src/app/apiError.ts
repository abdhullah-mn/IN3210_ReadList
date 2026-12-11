import type {FetchBaseQueryError} from '@reduxjs/toolkit/query';

interface ErrorPayload {
  message?: unknown;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (typeof error !== 'object' || error === null) {
    return fallback;
  }

  if ('status' in error) {
    const queryError = error as FetchBaseQueryError;
    if (queryError.status === 'FETCH_ERROR' || queryError.status === 'TIMEOUT_ERROR') {
      return 'Unable to reach the service. Check your connection and try again.';
    }
    if (typeof queryError.data === 'object' && queryError.data !== null) {
      const message = (queryError.data as ErrorPayload).message;
      if (typeof message === 'string' && message.trim()) {
        return message;
      }
    }
  }

  if ('message' in error && typeof error.message === 'string') {
    return error.message;
  }

  return fallback;
}

export function getApiErrorStatus(error: unknown) {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as {status?: unknown}).status;
    return typeof status === 'number' ? status : undefined;
  }
  return undefined;
}
