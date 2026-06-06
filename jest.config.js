module.exports = {
  preset: 'react-native',
  testPathIgnorePatterns: ['/node_modules/', '/src/utils/'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|@gorhom|react-native-reanimated|react-native-gesture-handler|react-native-screens|react-native-safe-area-context|@rnmapbox)/)',
  ],
}
