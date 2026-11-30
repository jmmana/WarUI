import { defineConfig } from 'vitest/config';

const packages = ['core', 'components', 'themes', 'react', 'angular', 'vue'];

export default defineConfig({
  root: import.meta.dirname,
  test: {
    projects: packages.map((name) => ({
      test: {
        name,
        environment: 'happy-dom',
        include: [`packages/${name}/src/**/*.test.ts`],
      },
    })),
  },
});
