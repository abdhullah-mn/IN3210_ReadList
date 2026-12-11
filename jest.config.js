module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^immer$': '<rootDir>/node_modules/immer/dist/cjs/index.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((@)?react-native|react-redux|@react-native-async-storage|@react-native-community|@react-navigation)/)',
  ],
};
