import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useForm } from 'react-hook-form';
import { FormField } from '../src/components/FormField';

interface PasswordForm {
  password: string;
}

function PasswordFieldFixture() {
  const { control } = useForm<PasswordForm>({
    defaultValues: { password: 'secret' },
  });
  return (
    <FormField
      control={control}
      label="Password"
      name="password"
      secureTextEntry
    />
  );
}

describe('FormField password visibility', () => {
  test('exposes an accessible control that reveals and hides the password', async () => {
    await render(<PasswordFieldFixture />);
    expect(screen.getByLabelText('Password')).toHaveProp(
      'secureTextEntry',
      true,
    );
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Show Password' }));
    });
    expect(screen.getByLabelText('Password')).toHaveProp(
      'secureTextEntry',
      false,
    );
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Hide Password' }));
    });
    expect(screen.getByLabelText('Password')).toHaveProp(
      'secureTextEntry',
      true,
    );
  });
});
