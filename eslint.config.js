import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import pluginCypress from 'eslint-plugin-cypress';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

export default [
  {
    ignores: [
      'dist',
      'coverage',
      'cypress/screenshots',
      'cypress/videos',
      'public/mockServiceWorker.js',
      'playwright-report',
      'test-results',
    ],
  },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  {
    // Archivos que corren en Node: configuración y pruebas de Playwright.
    files: ['e2e/**/*.js', 'playwright.config.js', 'vite.config.js', 'jest.config.js', 'cypress.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    // Pruebas de Jest y su configuración: globals de Jest (describe, it, expect...).
    files: ['src/**/*.test.{js,jsx}', 'jest/**/*.{js,jsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.jest, ...globals.node } },
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Configuración de Babel y su plugin: CommonJS.
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    // Pruebas E2E de Cypress: globals cy, Cypress, describe, it... y las reglas
    // recomendadas (por ejemplo, prohíbe cy.wait(ms) fijos y pruebas async).
    // Así no hace falta el comentario /* eslint-disable no-undef */ de la guía.
    files: ['cypress/**/*.js'],
    ...pluginCypress.configs.recommended,
  },
  // Al final: desactiva las reglas de estilo que se contradicen con Prettier.
  eslintConfigPrettier,
];
