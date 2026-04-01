export default {
  displayName: 'user-svc',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage/apps/user-svc',
  moduleNameMapper: {
    '^@shared$': '<rootDir>/../../libs/shared/src/index.ts',
    '^@shared/(.*)$': '<rootDir>/../../libs/shared/src/$1/index.ts',
  },
};
