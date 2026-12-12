import { act, render, screen } from '@testing-library/react-native';
import { Avatar } from '../src/components/Avatar';

describe('Avatar', () => {
  test('uses initials when no remote image is available', async () => {
    await render(<Avatar firstName="Emily" lastName="Johnson" />);

    expect(screen.getByText('EJ')).toBeOnTheScreen();
  });

  test('falls back to initials when the remote image fails', async () => {
    await render(
      <Avatar
        accessibilityLabel="Emily profile picture"
        imageUri="https://example.invalid/emily.png"
        firstName="Emily"
        lastName="Johnson"
      />,
    );

    await act(async () => {
      screen.getByLabelText('Emily profile picture').props.onError();
    });

    expect(screen.getByText('EJ')).toBeOnTheScreen();
  });
});
