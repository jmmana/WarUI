import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  test: {
    disableConsoleIntercept: true,
    benchmark: {
      enabled: true,
      include: ['virtualizer.bench.ts'],
    },
  },
});
