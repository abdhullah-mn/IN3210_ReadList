import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@react-native-vector-icons/feather/static';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getApiErrorMessage } from '../../../app/apiError';
import { useAppSelector } from '../../../app/hooks';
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
import { useRegisterMutation } from '../authApi';
import { registerSchema, type RegisterFormValues } from '../schemas';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const connectivity = useAppSelector(state => state.connectivity.status);
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [register, { isLoading }] = useRegisterMutation();
  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async ({
    confirmPassword: _confirmPassword,
    ...values
  }: RegisterFormValues) => {
    if (connectivity === 'offline') {
      setSubmitError('Connect to the internet to submit a demo registration.');
      return;
    }

    setSubmitError(null);
    try {
      await register(values).unwrap();
      Alert.alert(
        'Demo registration submitted',
        'DummyJSON does not save new accounts, so use the supplied demo credentials to sign in.',
        [
          {
            text: 'Go to sign in',
            onPress: () => navigation.navigate('Login'),
          },
        ],
      );
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(
          error,
          'Registration could not be submitted. Try again.',
        ),
      );
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <View style={styles.heading}>
              <Text style={styles.eyebrow}>JOIN READLIST</Text>
              <Text style={styles.title}>Create a demo profile</Text>
              <Text style={styles.subtitle}>
                Explore validation and registration while keeping the assignment
                provider's simulated-account limitation clear.
              </Text>
            </View>

            <View style={styles.notice}>
              <Feather name="info" size={20} color={theme.colors.warning} />
              <Text style={styles.noticeText}>
                DummyJSON accepts this form but does not create a login-capable
                account.
              </Text>
            </View>

            <FormField control={control} name="firstName" label="First name" />
            <FormField control={control} name="lastName" label="Last name" />
            <FormField
              control={control}
              name="email"
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <FormField
              control={control}
              name="username"
              label="Username"
              autoCapitalize="none"
              autoComplete="username-new"
            />
            <FormField
              control={control}
              name="password"
              label="Password"
              autoCapitalize="none"
              secureTextEntry
              autoComplete="new-password"
            />
            <FormField
              control={control}
              name="confirmPassword"
              label="Confirm password"
              autoCapitalize="none"
              secureTextEntry
              autoComplete="new-password"
            />
            {submitError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {submitError}
              </Text>
            ) : null}
            <AppButton
              label="Submit registration"
              icon="user-plus"
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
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
    scrollContent: { alignItems: 'center', padding: spacing.xl },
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
      fontSize: typography.title,
      fontWeight: '800',
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: typography.body,
      lineHeight: 24,
    },
    notice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      backgroundColor: colors.warningSurface,
    },
    noticeText: {
      flex: 1,
      color: colors.warning,
      fontSize: typography.small,
      lineHeight: 20,
    },
    error: { color: colors.danger, fontSize: typography.small },
  });
}
