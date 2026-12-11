import * as Keychain from 'react-native-keychain';
import {
  AUTH_SERVICE,
  loadSession,
  saveSession,
} from '../src/features/auth/sessionStorage';
import type {AuthSession} from '../src/features/auth/types';

const session: AuthSession = {
  accessToken: 'access',
  refreshToken: 'refresh',
  expiresAt: '2030-01-01T00:00:00.000Z',
  user: {
    id: 1,
    username: 'emilys',
    email: 'emily@example.com',
    firstName: 'Emily',
    lastName: 'Johnson',
    image: null,
  },
};

describe('secure session storage', () => {
  beforeEach(() => jest.clearAllMocks());

  test('stores the full session under the versioned Keychain service', async () => {
    await saveSession(session);

    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'readlist-session',
      JSON.stringify(session),
      {service: AUTH_SERVICE},
    );
  });

  test('restores a valid session from secure storage', async () => {
    jest.mocked(Keychain.getGenericPassword).mockResolvedValueOnce({
      service: AUTH_SERVICE,
      username: 'readlist-session',
      password: JSON.stringify(session),
      storage: 'keychain',
    });

    await expect(loadSession()).resolves.toEqual(session);
  });

  test('clears malformed secure data instead of crashing', async () => {
    jest.mocked(Keychain.getGenericPassword).mockResolvedValueOnce({
      service: AUTH_SERVICE,
      username: 'readlist-session',
      password: '{bad json',
      storage: 'keychain',
    });

    await expect(loadSession()).resolves.toBeNull();
    expect(Keychain.resetGenericPassword).toHaveBeenCalledWith({service: AUTH_SERVICE});
  });
});
