/**
 * @format
 */

import React from 'react';
import {render, screen} from '@testing-library/react-native';
import {AppButton} from '../src/components/AppButton';

test('renders an accessible primary action', async () => {
  await render(<AppButton label="Retry" onPress={jest.fn()} />);

  expect(screen.getByRole('button', {name: 'Retry'})).toBeOnTheScreen();
});
