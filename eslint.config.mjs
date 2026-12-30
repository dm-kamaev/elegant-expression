import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import promisePlugin from 'eslint-plugin-promise';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import newWithError from 'eslint-plugin-new-with-error';

export default [
  {
    ignores: ['dist/**', 'coverage/**'],
  },
  js.configs.recommended,
  ...tsPlugin.configs['flat/recommended'],
  promisePlugin.configs['flat/recommended'],
  prettierRecommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      globals: {
        module: 'readonly',
        require: 'readonly',
      },
    },
  },
  {
    files: ['**/*.ts'],
    plugins: {
      'new-with-error': newWithError,
    },
    rules: {
      'max-len': [
        2,
        {
          code: 200,
          tabWidth: 2,
          ignoreComments: true,
          ignoreUrls: true,
        },
      ],
      indent: ['error', 2, { SwitchCase: 1, ignoredNodes: ['TemplateLiteral *', 'PropertyDefinition'] }],
      'linebreak-style': ['error', 'unix'],
      quotes: ['error', 'single'],
      semi: ['error', 'always'],
      'require-atomic-updates': 'off',
      'no-use-before-define': ['error', { functions: false, classes: false }],
      'no-multi-spaces': ['error'],
      'array-callback-return': ['error'],
      'block-scoped-var': ['error'],
      curly: ['error'],
      'no-throw-literal': ['error'],
      'guard-for-in': ['error'],
      'no-extend-native': ['error'],

      eqeqeq: ['error', 'always'],
      'no-extra-boolean-cast': ['off'],
      'no-console': ['off'],
      'no-useless-escape': ['off'],

      // === node js
      'handle-callback-err': ['error'],
      'global-require': ['error'],
      'callback-return': ['error'],
      'no-buffer-constructor': ['error'],
      'no-new-require': ['error'],
      // ===

      // === promise
      'promise/no-promise-in-callback': 'off',

      // always 'new' for throw
      'new-with-error/new-with-error': 2,

      // typescript
      '@typescript-eslint/no-explicit-any': ['off'],
      '@typescript-eslint/explicit-module-boundary-types': ['off'],
      '@typescript-eslint/no-this-alias': ['off'],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          varsIgnorePattern: '_',
          argsIgnorePattern: '_',
        },
      ],
    },
  },
];
