// ESLint flat config: browser scripts in assets/js, Node scripts and the hook in .claude, CommonJS configs (.pa11yci.cjs).
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['_site/**', 'vendor/**', 'node_modules/**', '.lighthouseci/**', 'coverage/**'] },
  js.configs.recommended,
  {
    files: ['assets/js/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: globals.browser },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: globals.node },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'commonjs', globals: globals.node },
  },
  {
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      'prefer-arrow-callback': 'error',
      eqeqeq: 'error',
    },
  },
];
