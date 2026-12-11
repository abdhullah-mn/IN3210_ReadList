/**
 * @format
 */
/* eslint-env jest */

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest').default,
);

jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn().mockResolvedValue({service: 'com.readlist.auth.v1'}),
  getGenericPassword: jest.fn().mockResolvedValue(false),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));

jest.mock('@react-native-vector-icons/feather/static', () => {
  const React = require('react');
  const {Text} = require('react-native');
  const Feather = ({name}) => React.createElement(Text, null, name);
  return {Feather};
});
