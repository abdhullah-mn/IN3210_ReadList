import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@react-native-vector-icons/feather/static';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getApiErrorMessage } from '../../../app/apiError';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/AppButton';
import { FormField } from '../../../components/FormField';
import type { AuthStackParamList } from '../../../navigation/navigationTypes';
import { useAppTheme } from '../../../theme/ThemeProvider';
import {
  fontFamilies,
  layout,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from '../../../theme/tokens';
import { hydrateFavouritesForUser } from '../../favourites/hydrateFavourites';
import { useLoginMutation } from '../authApi';
import { setAuthenticated } from '../authSlice';
import { loginSchema, type LoginFormValues } from '../schemas';
import { saveSession } from '../sessionStorage';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const connectivity = useAppSelector(state => state.connectivity.status);
  const restoreError = useAppSelector(state => state.auth.error);
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [login, { isLoading }] = useLoginMutation();
  const { control, handleSubmit, reset } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    if (connectivity === 'offline') {
      setSubmitError('Connect to the internet to sign in.');
      return;
    }

    setSubmitError(null);
    try {
      const session = await login(values).unwrap();
      await saveSession(session);
      await hydrateFavouritesForUser(dispatch, session.user.id);
      dispatch(setAuthenticated({ user: session.user }));
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, 'Sign in failed. Please try again.'),
      );
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <View style={styles.brandMark}>
              <Feather
                name="book-open"
                size={28}
                color={theme.colors.onPrimary}
              />
            </View>
            <View style={styles.heading}>
              <Text style={styles.eyebrow}>READLIST</Text>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>
                Return to your personal shelf and discover your next great read.
              </Text>
            </View>

            <View style={styles.notice}>
              <View style={styles.noticeHeading}>
                <Feather name="info" size={18} color={theme.colors.warning} />
                <Text style={styles.noticeTitle}>Assignment demo account</Text>
              </View>
              <Text style={styles.noticeText}>
                Username: emilys · Password: emilyspass
              </Text>
              <AppButton
                label="Use demo account"
                onPress={() =>
                  reset({ username: 'emilys', password: 'emilyspass' })
                }
                variant="ghost"
              />
            </View>

            <FormField
              control={control}
              name="username"
              label="Username"
              autoCapitalize="none"
              autoComplete="username"
              returnKeyType="next"
            />
            <FormField
              control={control}
              name="password"
              label="Password"
              autoCapitalize="none"
              autoComplete="current-password"
              secureTextEntry
              returnKeyType="done"
            />

            {submitError || restoreError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {submitError ?? restoreError}
              </Text>
            ) : null}

            <AppButton
              label="Sign in"
              icon="log-in"
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
            />
            <AppButton
              label="Create a demo registration"
              onPress={() => navigation.navigate('Register')}
              variant="secondary"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    keyboardAvoidingView: { flex: 1 },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.xl,
    },
    form: {
      width: '100%',
      maxWidth: layout.maxFormWidth,
      gap: spacing.lg,
      padding: spacing.xl,
      borderRadius: radii.xl,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    brandMark: {
      width: 58,
      height: 58,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.lg,
      backgroundColor: colors.primary,
    },
    heading: { gap: spacing.sm },
    eyebrow: {
      color: colors.accent,
      fontSize: typography.caption,
      fontWeight: '900',
      letterSpacing: 2,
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
    notice: {
      backgroundColor: colors.warningSurface,
      padding: spacing.md,
      gap: spacing.sm,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.accentSoft,
    },
    noticeHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    noticeTitle: { color: colors.warning, fontWeight: '800' },
    noticeText: { color: colors.warning, fontSize: typography.small },
    error: { color: colors.danger, fontSize: typography.small },
  });
}
