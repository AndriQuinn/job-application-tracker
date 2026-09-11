// jest.config.mjs
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config = {
    coverageProvider: 'v8',
    testEnvironment: 'jsdom',
    // setupFiles: ['<rootDir>/jest.polyfills.ts'], // NEW — runs earlier
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/.next/', '<rootDir>/e2e/'], // exclude Playwright tests
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1', // 👈 must include /src/ to match your tsconfig
    },
    transformIgnorePatterns: [
        'node_modules/(?!(uncrypto)/)', // 👈 exclude uncrypto from the "don't transform" list
    ],
}

export default createJestConfig(config)