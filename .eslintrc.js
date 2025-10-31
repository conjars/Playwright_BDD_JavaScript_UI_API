module.exports = {
    env: {
        node: true,
        es2021: true,
        'cucumber/cucumber': true
    },
    extends: [
        'eslint:recommended',
        'plugin:playwright/recommended'
    ],
    plugins: [
        'cucumber',
        'playwright'
    ],
    parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module'
    },
    rules: {
        'indent': ['error', 2],
        'linebreak-style': ['error', 'windows'],
        'quotes': ['error', 'single'],
        'semi': ['error', 'always'],
        'no-unused-vars': 'warn',
        'no-console': 'off',
        'cucumber/async-then': 'error',
        'cucumber/expression-type': 'error',
        'cucumber/no-empty-step': 'error',
        'playwright/no-conditional-in-test': 'error',
        'playwright/no-focused-test': 'error',
        'playwright/no-skipped-test': 'warn',
        'playwright/valid-expect': 'error'
    },
    ignorePatterns: [
        'node_modules/',
        'reports/',
        'cucumber_report.json'
    ]
};
