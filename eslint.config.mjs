import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  // CJS source files (lib/, index.js, bin/)
  {
    files: ['lib/**/*.js', 'index.js', 'bin/**/*.js'],
    languageOptions: {
      globals: { ...globals.node, ...globals.commonjs },
      sourceType: 'commonjs',
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  // ESM test files
  {
    files: ['tests/**/*.js', 'vitest.config.js'],
    languageOptions: {
      globals: { ...globals.node },
      sourceType: 'module',
      ecmaVersion: 2022,
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    ignores: ['node_modules/', 'coverage/'],
  },
];
