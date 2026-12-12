import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadThemePreference,
  resolveThemePreference,
  saveThemePreference,
  THEME_PREFERENCE_KEY,
} from '../src/theme/themeStorage';

describe('theme preference storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('saves and restores a valid device-wide preference', async () => {
    await saveThemePreference('dark');

    await expect(loadThemePreference()).resolves.toBe('dark');
    await expect(AsyncStorage.getItem(THEME_PREFERENCE_KEY)).resolves.toBe(
      'dark',
    );
  });

  test('falls back to System when storage contains an unsupported value', async () => {
    await AsyncStorage.setItem(THEME_PREFERENCE_KEY, 'sepia');

    await expect(loadThemePreference()).resolves.toBe('system');
  });

  test('resolves System against the current device appearance', () => {
    expect(resolveThemePreference('system', 'dark')).toBe('dark');
    expect(resolveThemePreference('system', 'light')).toBe('light');
    expect(resolveThemePreference('system', null)).toBe('light');
    expect(resolveThemePreference('dark', 'light')).toBe('dark');
  });
});
