// ESLint flat config: browser scripts in assets/js, Node scripts and the hook in .claude.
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
    // Loaded with <script type="module"> (top-level await, dynamic import of Mermaid).
    files: ['assets/js/mermaid-diagrams.js'],
    languageOptions: { sourceType: 'module' },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: globals.node },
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
