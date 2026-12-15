module.exports = {
  preset: '@react-native/jest-preset',
  transform: {
    '^.+\\.jsx$': 'babel-jest',
    '^.+\\.(css|avif|ttf)$': require.resolve(
      '@react-native/jest-preset/jest/assetFileTransformer.js',
    ),
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native[^/]*|react-native-[^/]+|@react-navigation|react-redux|@reduxjs|redux|redux-thunk|reselect|immer|nanoid|use-latest-callback|color|color-string|@react-native-vector-icons)/)',
  ],
  moduleNameMapper: {
    '^@react-native-async-storage/async-storage$': require.resolve(
      '@react-native-async-storage/async-storage/jest',
    ),
  },
};
