import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const packages = ['core', 'components', 'themes', 'react', 'angular', 'vue'];

export default defineConfig({
  root: import.meta.dirname,
  test: {
    projects: packages.map((name) => ({
      resolve: {
        alias:
          name === 'components'
            ? {
                '@warlockcode/warui-core': fileURLToPath(
                  new URL('./packages/core/src/index.ts', import.meta.url),
                ),
              }
            : {},
      },
      test: {
        name,
        environment: 'happy-dom',
        include: [`packages/${name}/src/**/*.test.ts`],
      },
    })),
  },
});
