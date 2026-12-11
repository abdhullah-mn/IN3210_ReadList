import * as Keychain from 'react-native-keychain';
import {z} from 'zod';
import type {AuthSession} from './types';

export const AUTH_SERVICE = 'com.readlist.auth.v1';
const SESSION_USERNAME = 'readlist-session';

const authUserSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  image: z.string().nullable(),
});

const authSessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresAt: z.string().datetime(),
  user: authUserSchema,
});

export async function saveSession(session: AuthSession) {
  const result = await Keychain.setGenericPassword(
    SESSION_USERNAME,
    JSON.stringify(session),
    {service: AUTH_SERVICE},
  );

  if (!result) {
    throw new Error('The secure session could not be saved on this device.');
  }
}

export async function loadSession(): Promise<AuthSession | null> {
  const credentials = await Keychain.getGenericPassword({service: AUTH_SERVICE});
  if (!credentials) {
    return null;
  }

  try {
    return authSessionSchema.parse(JSON.parse(credentials.password));
  } catch {
    await clearSession();
    return null;
  }
}

export async function clearSession() {
  await Keychain.resetGenericPassword({service: AUTH_SERVICE});
}

export function isSessionExpired(session: AuthSession) {
  const expiresAt = Date.parse(session.expiresAt);
  return !Number.isFinite(expiresAt) || expiresAt <= Date.now();
}
