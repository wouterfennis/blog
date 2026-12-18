// ESLint flat config: browser scripts in assets/js, Node scripts and the hook in .claude, CommonJS configs (.pa11yci.cjs).
// Clean-code rules apply to all JavaScript: braces on every block, small functions with few parameters and little
// nesting, and a JSDoc comment on every function that is not a short inline callback. Tests may have longer
// functions (a test is a list of cases), but follow the other rules.
import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import jsdoc from 'eslint-plugin-jsdoc';
import globals from 'globals';

export default [
  { ignores: ['_site/**', 'vendor/**', 'node_modules/**', '.lighthouseci/**', 'coverage/**'] },
  js.configs.recommended,
  jsdoc.configs['flat/recommended'],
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
    plugins: { '@stylistic': stylistic },
    rules: {
      // Modern syntax
      'no-var': 'error',
      'prefer-const': 'error',
      'prefer-arrow-callback': 'error',
      'prefer-template': 'error',
      'object-shorthand': 'error',
      // Readable control flow
      curly: ['error', 'all'],
      '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: false }],
      eqeqeq: 'error',
      'no-else-return': ['error', { allowElseIf: false }],
      'no-nested-ternary': 'error',
      'no-lonely-if': 'error',
      'no-implicit-coercion': 'error',
      'no-param-reassign': 'error',
      'consistent-return': 'error',
      'default-param-last': 'error',
      // Small functions
      complexity: ['error', 10],
      'max-depth': ['error', 3],
      'max-params': ['error', 4],
      'max-nested-callbacks': ['error', 3],
      'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
      // Documentation: every named function and every function assigned to a name gets JSDoc
      'jsdoc/require-jsdoc': ['error', {
        require: { FunctionDeclaration: true, ArrowFunctionExpression: false, FunctionExpression: false },
        contexts: ['VariableDeclarator > ArrowFunctionExpression', 'VariableDeclarator > FunctionExpression'],
      }],
      'jsdoc/require-description': 'error',
      'jsdoc/require-param-description': 'error',
      'jsdoc/require-returns-description': 'error',
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
    },
  },
  {
    files: ['**/*.test.mjs'],
    rules: { 'max-lines-per-function': 'off', 'max-nested-callbacks': 'off' },
  },
];
