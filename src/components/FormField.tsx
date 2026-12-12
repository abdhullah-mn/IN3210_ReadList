import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { Feather } from '@react-native-vector-icons/feather/static';
import { useAppTheme } from '../theme/ThemeProvider';
import {
  layout,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from '../theme/tokens';

interface FormFieldProps<TValues extends FieldValues>
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
}

export function FormField<TValues extends FieldValues>({
  control,
  name,
  label,
  secureTextEntry,
  ...inputProps
}: FormFieldProps<TValues>) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const canRevealPassword = Boolean(secureTextEntry);

  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onBlur, onChange, value },
        fieldState: { error },
      }) => (
        <View style={styles.wrapper}>
          <Text style={styles.label}>{label}</Text>
          <View style={[styles.inputContainer, error && styles.inputError]}>
            <TextInput
              {...inputProps}
              accessibilityLabel={label}
              aria-invalid={Boolean(error)}
              autoCorrect={false}
              onBlur={onBlur}
              onChangeText={onChange}
              placeholderTextColor={theme.colors.textMuted}
              secureTextEntry={canRevealPassword && !passwordVisible}
              style={styles.input}
              value={typeof value === 'string' ? value : ''}
            />
            {canRevealPassword ? (
              <Pressable
                accessibilityLabel={
                  passwordVisible ? `Hide ${label}` : `Show ${label}`
                }
                accessibilityRole="button"
                hitSlop={4}
                onPress={() => setPasswordVisible(visible => !visible)}
                style={({ pressed }) => [
                  styles.visibilityButton,
                  pressed && styles.pressed,
                ]}
              >
                <Feather
                  color={theme.colors.textMuted}
                  name={passwordVisible ? 'eye-off' : 'eye'}
                  size={20}
                />
              </Pressable>
            ) : null}
          </View>
          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    wrapper: { gap: spacing.xs },
    label: {
      color: colors.text,
      fontSize: typography.small,
      fontWeight: '700',
    },
    inputContainer: {
      minHeight: layout.minTouchTarget,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
    },
    input: {
      flex: 1,
      minHeight: layout.minTouchTarget,
      paddingHorizontal: spacing.md,
      color: colors.text,
      fontSize: typography.body,
    },
    inputError: { borderColor: colors.danger },
    error: { color: colors.danger, fontSize: typography.caption },
    visibilityButton: {
      minWidth: layout.minTouchTarget,
      minHeight: layout.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: { opacity: 0.65 },
  });
}
