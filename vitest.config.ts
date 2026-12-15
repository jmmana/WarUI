import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const packages = ['core', 'components', 'themes', 'react', 'angular', 'vue'];

const themes = fileURLToPath(
  new URL('./packages/themes/src/index.ts', import.meta.url),
);

const packageAliases: Record<string, Record<string, string>> = {
  components: {
    '@warlockcode/warui-themes': themes,
    '@warlockcode/warui-core/': fileURLToPath(
      new URL('./packages/core/src/', import.meta.url),
    ),
    '@warlockcode/warui-core': fileURLToPath(
      new URL('./packages/core/src/index.ts', import.meta.url),
    ),
  },
  components: {
    // Before the package alias, which would also capture this subpath.
    '@warlockcode/warui-core/i18n/messages': fileURLToPath(
      new URL('./packages/core/src/i18n/messages', import.meta.url),
    ),
    '@warlockcode/warui-core/': fileURLToPath(
      new URL('./packages/core/src/', import.meta.url),
    ),
    '@warlockcode/warui-core': fileURLToPath(
      new URL('./packages/core/src/index.ts', import.meta.url),
    ),
    // Docs specs import the package name; keep it on the same source module the tests use.
    '@warlockcode/warui/components': fileURLToPath(
      new URL('./packages/components/src/components', import.meta.url),
    ),
  },
  react: {
    // Same module instance as the tests' source imports (one registration).
    '@warlockcode/warui/components': fileURLToPath(
      new URL('./packages/components/src/components', import.meta.url),
    ),
    '@warlockcode/warui': fileURLToPath(
      new URL('./packages/components/src/index.ts', import.meta.url),
    ),
    '@warlockcode/warui-themes': themes,
    // Before the package alias, which would also capture this subpath.
    '@warlockcode/warui-core/i18n/messages': fileURLToPath(
      new URL('./packages/core/src/i18n/messages', import.meta.url),
    ),
    '@warlockcode/warui-core/': fileURLToPath(
      new URL('./packages/core/src/', import.meta.url),
    ),
    '@warlockcode/warui-core': fileURLToPath(
      new URL('./packages/core/src/index.ts', import.meta.url),
    ),
    'react-dom/client': fileURLToPath(
      new URL(
        './node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/client.js',
        import.meta.url,
      ),
    ),
    'react-dom': fileURLToPath(
      new URL(
        './node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/index.js',
        import.meta.url,
      ),
    ),
    react: fileURLToPath(
      new URL(
        './node_modules/.pnpm/react@19.3.1/node_modules/react/index.js',
        import.meta.url,
      ),
    ),
  },
  angular: {
    '@warui/angular-test-generated': fileURLToPath(
      new URL(
        './packages/angular/dist/fixture-tests/generated',
        import.meta.url,
      ),
    ),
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
            '@warlockcode/warui-react': fileURLToPath(
              new URL('./packages/react/src/index.ts', import.meta.url),
            ),
            '@warlockcode/warui-vue': fileURLToPath(
              new URL('./packages/vue/src/index.ts', import.meta.url),
            ),
            '@warlockcode/warui/custom-elements.json': fileURLToPath(
              new URL(
                './packages/components/dist/custom-elements.json',
                import.meta.url,
              ),
            ),
            '@warlockcode/warui/components': fileURLToPath(
              new URL('./packages/components/src/components', import.meta.url),
            ),
            '@warlockcode/warui/ssr': fileURLToPath(
              new URL('./packages/components/src/ssr.ts', import.meta.url),
            ),
            '@warlockcode/warui/testing': fileURLToPath(
              new URL('./packages/components/src/testing.ts', import.meta.url),
            ),
            '@warlockcode/warui/features': fileURLToPath(
              new URL('./packages/components/src/features', import.meta.url),
            ),
            '@warlockcode/warui/locales': fileURLToPath(
              new URL('./packages/components/src/locales', import.meta.url),
            ),
            '@warlockcode/warui': fileURLToPath(
              new URL('./packages/components/src/index.ts', import.meta.url),
            ),
          },
        },
        test: {
          name: 'docs',
          environment: 'happy-dom',
          testTimeout: 30_000,
          hookTimeout: 30_000,
          include: ['apps/docs/src/**/*.test.ts'],
          setupFiles: [
            'apps/docs/test/drain-pending.ts',
            'apps/docs/test/warui-features.ts',
          ],
        },
      },
      {
        test: {
          name: 'tools',
          environment: 'node',
          testTimeout: 60_000,
          include: ['tools/bundle-budget/**/*.test.ts'],
        },
      },
      ...packages.map((name) => ({
        resolve: { alias: packageAliases[name] ?? {} },
        test: {
          name,
          environment: 'happy-dom',
          // Heavy tests exceed the 5 s default when the CI host is busy.
          testTimeout: 30_000,
          hookTimeout: 30_000,
          include: [
            `packages/${name}/src/**/*.test.ts`,
            `packages/${name}/src/**/*.test.tsx`,
          ],
        },
      })),
    ],
  },
});
