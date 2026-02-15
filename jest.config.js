module.exports = {
  preset: 'react-native',
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|react-native|react-native-progress|react-redux|@reduxjs/toolkit|immer|redux|redux-thunk|reselect)/)',
  ],
};
