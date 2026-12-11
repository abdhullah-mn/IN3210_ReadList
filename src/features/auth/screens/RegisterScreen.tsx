import {zodResolver} from '@hookform/resolvers/zod';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useState} from 'react';
import {useForm} from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {getApiErrorMessage} from '../../../app/apiError';
import {useAppSelector} from '../../../app/hooks';
import {AppButton} from '../../../components/AppButton';
import {FormField} from '../../../components/FormField';
import type {AuthStackParamList} from '../../../navigation/navigationTypes';
import {colors, layout, spacing, typography} from '../../../theme/tokens';
import {useRegisterMutation} from '../authApi';
import {registerSchema, type RegisterFormValues} from '../schemas';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({navigation}: Props) {
  const connectivity = useAppSelector(state => state.connectivity.status);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [register, {isLoading}] = useRegisterMutation();
  const {control, handleSubmit} = useForm<RegisterFormValues>({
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

  const onSubmit = async ({confirmPassword: _confirmPassword, ...values}: RegisterFormValues) => {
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
        [{text: 'Go to sign in', onPress: () => navigation.navigate('Login')}],
      );
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, 'Registration could not be submitted. Try again.'),
      );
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
          <Text style={styles.title}>Create a demo profile</Text>
          <Text style={styles.subtitle}>
            This validates and submits to DummyJSON. The provider simulates creation but does
            not persist the account.
          </Text>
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
            loading={isLoading}
            onPress={handleSubmit(onSubmit)}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  scrollContent: {alignItems: 'center', padding: spacing.xl},
  form: {width: '100%', maxWidth: layout.maxFormWidth, gap: spacing.lg},
  title: {color: colors.text, fontSize: typography.title, fontWeight: '900'},
  subtitle: {color: colors.textMuted, fontSize: typography.body, lineHeight: 24},
  error: {color: colors.danger, fontSize: typography.small},
});
