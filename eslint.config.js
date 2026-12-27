// @ts-check

const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const restrictedUiImportPatterns = [
  {
    group: ['@spartan-ng/*', '@spartan-ng/**'],
    message:
      'Los patterns deben consumir la capa foundation (@vitral/patterns/foundation) en lugar de importar Spartan directamente.',
  },
  {
    group: ['@ng-icons/*', '@ng-icons/**'],
    message:
      'Los patterns deben consumir la capa foundation (@vitral/patterns/foundation) en lugar de importar ng-icons directamente.',
  },
  {
    group: ['@angular/cdk', '@angular/cdk/*', '@angular/cdk/**'],
    message:
      'Los patterns deben consumir la capa foundation (@vitral/patterns/foundation) en lugar de importar CDK directamente.',
  },
];

module.exports = tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.angular/**',
      'storybook-static/**',
      'out-tsc/**',
      'coverage/**',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: ['app', 'vitral'],
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: ['app', 'vitral'],
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['projects/patterns/**/*.ts'],
    ignores: [
      'projects/patterns/foundation/**',
      'projects/patterns/ngx-translate/**',
      'projects/patterns/**/*.stories.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...restrictedUiImportPatterns,
            {
              group: ['@ngx-translate/*', '@ngx-translate/**'],
              message:
                'Solo el entry point @vitral/patterns/ngx-translate puede importar @ngx-translate/*.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['projects/patterns/ngx-translate/**/*.ts'],
    ignores: ['projects/patterns/ngx-translate/**/*.stories.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: restrictedUiImportPatterns,
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  },
  {
    files: ['**/*.js'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        __dirname: 'readonly',
        console: 'readonly',
        module: 'writable',
        process: 'readonly',
        require: 'readonly',
      },
    },
  },
);
