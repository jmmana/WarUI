import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const packages = ['core', 'components', 'themes', 'react', 'angular', 'vue'];

const themes = fileURLToPath(
  new URL('./packages/themes/src/index.ts', import.meta.url),
);

const packageAliases: Record<string, Record<string, string>> = {
  components: {
    '@warlockcode/warui-themes': themes,
    '@warlockcode/warui-core': fileURLToPath(
      new URL('./packages/core/src/index.ts', import.meta.url),
    ),
  },
  angular: {
    '@warui/angular-test-entry': fileURLToPath(
      new URL(
        './packages/angular/dist/fixture-tests/index.js',
        import.meta.url,
      ),
    ),
    '@warui/angular-test-fixture': fileURLToPath(
      new URL(
        './packages/angular/dist/fixture-tests/generated/WarFixture.js',
        import.meta.url,
      ),
    ),
  },
};

export default defineConfig({
  root: import.meta.dirname,
  test: {
    projects: [
      {
        resolve: {
          alias: {
            '@warlockcode/warui-themes': themes,
            '@warlockcode/warui': fileURLToPath(
              new URL('./packages/components/src/index.ts', import.meta.url),
            ),
          },
        },
        test: {
          name: 'docs',
          environment: 'happy-dom',
          include: ['apps/docs/src/**/*.test.ts'],
        },
      },
      ...packages.map((name) => ({
        resolve: { alias: packageAliases[name] ?? {} },
        test: {
          name,
          environment: 'happy-dom',
          include: [`packages/${name}/src/**/*.test.ts`],
        },
      })),
    ],
  },
});
