import lit from 'eslint-plugin-lit';
import wc from 'eslint-plugin-wc';
import tseslint from 'typescript-eslint';

export default tseslint.config({
  files: ['packages/*/src/**/*.{ts,tsx}'],
  extends: [
    ...tseslint.configs.recommendedTypeChecked,
    lit.configs['flat/recommended'],
    wc.configs['flat/recommended'],
  ],
  languageOptions: {
    parserOptions: {
      project: ['packages/*/tsconfig.test.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
});
