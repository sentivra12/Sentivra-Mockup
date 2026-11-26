module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: [],
  rules: {
    // Catch undefined variables (prevents crashes like LucideIcons/Sparkles)
    'no-undef': 'error',
    'react/jsx-no-undef': 'error',
    // Make hooks rules strict to catch dependency issues
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    // Allow prop-types to be optional (we're using JSDoc/TypeScript comments)
    'react/prop-types': 'off',
  },
}
