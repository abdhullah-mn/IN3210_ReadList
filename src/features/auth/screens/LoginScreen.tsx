import {zodResolver} from '@hookform/resolvers/zod';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useState} from 'react';
import {useForm} from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {getApiErrorMessage} from '../../../app/apiError';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {AppButton} from '../../../components/AppButton';
import {FormField} from '../../../components/FormField';
import type {AuthStackParamList} from '../../../navigation/navigationTypes';
import {colors, layout, spacing, typography} from '../../../theme/tokens';
import {hydrateFavouritesForUser} from '../../favourites/hydrateFavourites';
import {useLoginMutation} from '../authApi';
import {setAuthenticated} from '../authSlice';
import {loginSchema, type LoginFormValues} from '../schemas';
import {saveSession} from '../sessionStorage';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const connectivity = useAppSelector(state => state.connectivity.status);
  const restoreError = useAppSelector(state => state.auth.error);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [login, {isLoading}] = useLoginMutation();
  const {control, handleSubmit, reset} = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {username: '', password: ''},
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
      dispatch(setAuthenticated({user: session.user}));
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'Sign in failed. Please try again.'));
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          <Text style={styles.eyebrow}>READLIST</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in to keep your reading favourites available on this device.
          </Text>

          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Assignment demo account</Text>
            <Text style={styles.noticeText}>Username: emilys · Password: emilyspass</Text>
            <AppButton
              label="Use demo account"
              onPress={() => reset({username: 'emilys', password: 'emilyspass'})}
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
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  form: {width: '100%', maxWidth: layout.maxFormWidth, gap: spacing.lg},
  eyebrow: {
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: {color: colors.text, fontSize: typography.title, fontWeight: '900'},
  subtitle: {color: colors.textMuted, fontSize: typography.body, lineHeight: 24},
  notice: {
    backgroundColor: colors.warningSurface,
    padding: spacing.md,
    gap: spacing.xs,
    borderRadius: 12,
  },
  noticeTitle: {color: colors.warning, fontWeight: '800'},
  noticeText: {color: colors.warning, fontSize: typography.small},
  error: {color: colors.danger, fontSize: typography.small},
});
