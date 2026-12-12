import { Feather } from '@react-native-vector-icons/feather/static';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppButton } from '../../components/AppButton';
import { Avatar } from '../../components/Avatar';
import { TabScreen } from '../../components/TabScreen';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { ThemePreference } from '../../theme/themeStorage';
import {
  fontFamilies,
  layout,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from '../../theme/tokens';
import { authApi } from '../auth/authApi';
import { setAnonymous } from '../auth/authSlice';
import { clearSession } from '../auth/sessionStorage';
import { booksApi } from '../books/booksApi';
import { clearFavourites } from '../favourites/favouritesSlice';

const themeOptions: Array<{ label: string; value: ThemePreference }> = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const favouriteCount = useAppSelector(
    state => Object.keys(state.favourites.items).length,
  );
  const { theme, preference, setPreference } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [appearanceError, setAppearanceError] = useState<string | null>(null);

  const signOut = async () => {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    setSignOutError(null);
    try {
      await clearSession();
    } catch {
      setSignOutError(
        'Sign out could not clear the secure session. Please try again.',
      );
      setIsSigningOut(false);
      return;
    }

    dispatch(clearFavourites());
    dispatch(authApi.util.resetApiState());
    dispatch(booksApi.util.resetApiState());
    dispatch(setAnonymous(undefined));
  };

  const selectAppearance = async (next: ThemePreference) => {
    setAppearanceError(null);
    try {
      await setPreference(next);
    } catch {
      setAppearanceError(
        'The theme changed for this session but could not be saved to this device.',
      );
    }
  };

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');

  return (
    <TabScreen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>YOUR READING SPACE</Text>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>
            Personalise your reading experience and manage your session.
          </Text>
        </View>

        <View style={styles.profileCard}>
          <Avatar
            imageUri={user?.image}
            firstName={user?.firstName}
            lastName={user?.lastName}
            size={88}
            accessibilityLabel={`${fullName || 'Reader'} profile picture`}
          />
          <View style={styles.identity}>
            <Text style={styles.name}>{fullName || 'ReadList reader'}</Text>
            {user?.username ? (
              <Text style={styles.detail}>@{user.username}</Text>
            ) : null}
            {user?.email ? (
              <Text style={styles.detail}>{user.email}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Feather name="heart" size={22} color={theme.colors.accent} />
          </View>
          <View>
            <Text style={styles.statValue}>{favouriteCount}</Text>
            <Text style={styles.statLabel}>
              {favouriteCount === 1 ? 'saved favourite' : 'saved favourites'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <Text style={styles.sectionDescription}>
            Follow your device or choose a consistent reading theme.
          </Text>
          <View accessibilityRole="radiogroup" style={styles.selector}>
            {themeOptions.map(option => {
              const selected = preference === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityLabel={`${option.label} appearance`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => selectAppearance(option.value)}
                  style={({ pressed }) => [
                    styles.themeOption,
                    selected && styles.themeOptionSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.themeOptionText,
                      selected && styles.themeOptionTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {appearanceError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {appearanceError}
            </Text>
          ) : null}
        </View>

        <View style={styles.signOutSection}>
          <AppButton
            accessibilityHint="Clears the secure session and returns to Login"
            icon="log-out"
            label="Sign out"
            loading={isSigningOut}
            onPress={signOut}
            variant="danger"
          />
          {signOutError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {signOutError}
            </Text>
          ) : null}
          <Text style={styles.signOutNote}>
            Your saved favourites remain on this device for your next sign in.
          </Text>
        </View>
      </ScrollView>
    </TabScreen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: {
      width: '100%',
      maxWidth: layout.maxContentWidth,
      alignSelf: 'center',
      padding: spacing.xl,
      paddingBottom: spacing.xxxl,
      gap: spacing.xl,
    },
    heading: { gap: spacing.sm },
    eyebrow: {
      color: colors.accent,
      fontSize: typography.caption,
      fontWeight: '900',
      letterSpacing: 1.5,
    },
    title: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.display,
      fontWeight: '800',
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: typography.body,
      lineHeight: 24,
    },
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
      padding: spacing.xl,
      borderRadius: radii.xl,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    identity: { flex: 1, gap: spacing.xs },
    name: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.heading,
      fontWeight: '800',
    },
    detail: { color: colors.textMuted, fontSize: typography.small },
    statCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radii.lg,
      backgroundColor: colors.accentSoft,
    },
    statIcon: {
      width: layout.minTouchTarget,
      height: layout.minTouchTarget,
      borderRadius: radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    statValue: {
      color: colors.text,
      fontSize: typography.heading,
      fontWeight: '900',
    },
    statLabel: { color: colors.textMuted, fontSize: typography.small },
    section: { gap: spacing.sm },
    sectionTitle: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.heading,
      fontWeight: '800',
    },
    sectionDescription: { color: colors.textMuted, fontSize: typography.small },
    selector: {
      flexDirection: 'row',
      padding: spacing.xs,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceMuted,
    },
    themeOption: {
      flex: 1,
      minHeight: layout.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.sm,
    },
    themeOptionSelected: { backgroundColor: colors.primary },
    themeOptionText: { color: colors.textMuted, fontWeight: '700' },
    themeOptionTextSelected: { color: colors.onPrimary },
    pressed: { opacity: 0.72 },
    error: { color: colors.danger, fontSize: typography.small },
    signOutSection: { gap: spacing.sm, marginTop: spacing.sm },
    signOutNote: {
      color: colors.textMuted,
      fontSize: typography.caption,
      textAlign: 'center',
      lineHeight: 18,
    },
  });
}
