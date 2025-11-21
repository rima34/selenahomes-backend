module.exports = {
  testEnvironment: 'node',
  testEnvironmentOptions: {
    NODE_ENV: 'test',
  },
  restoreMocks: true,
  coveragePathIgnorePatterns: ['node_modules', 'dist/config', 'dist/app.js'],
  coverageReporters: ['text', 'lcov', 'clover', 'html'],
  globals: {
    'ts-jest': {
      diagnostics: false,
    },
  },
  testMatch: ['**/__tests__/modules/**/*.(test|spec).[j]s?(x)'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.(m)?js$': '$1',
    '^nodemailer$': '<rootDir>/src/__mocks__/nodemailer.ts',
  },
  transform: { '\\.ts$': ['ts-jest'] },
};
