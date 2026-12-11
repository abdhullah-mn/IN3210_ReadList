import {Controller, type Control, type FieldPath, type FieldValues} from 'react-hook-form';
import {StyleSheet, Text, TextInput, type TextInputProps, View} from 'react-native';
import {colors, layout, radii, spacing, typography} from '../theme/tokens';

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
  ...inputProps
}: FormFieldProps<TValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({field: {onBlur, onChange, value}, fieldState: {error}}) => (
        <View style={styles.wrapper}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            {...inputProps}
            accessibilityLabel={label}
            aria-invalid={Boolean(error)}
            autoCorrect={false}
            onBlur={onBlur}
            onChangeText={onChange}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, error && styles.inputError]}
            value={typeof value === 'string' ? value : ''}
          />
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

const styles = StyleSheet.create({
  wrapper: {gap: spacing.xs},
  label: {color: colors.text, fontSize: typography.small, fontWeight: '700'},
  input: {
    minHeight: layout.minTouchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: colors.surface,
    fontSize: typography.body,
  },
  inputError: {borderColor: colors.danger},
  error: {color: colors.danger, fontSize: typography.caption},
});
