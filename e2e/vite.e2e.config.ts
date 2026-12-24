import { defineConfig } from 'vite';

// The e2e fixtures are served from the repo root. Without an ignore list the dev
// server watches every sample, build output and .NET folder, which exhausts the
// inotify limit on shared CI hosts.
export default defineConfig({
  root: '.',
  // Only the pages the tests load. Without this list the dependency scan reads every
  // HTML file, fails on one that cannot resolve, and Vite then reloads pages mid-test.
  optimizeDeps: {
    entries: [
      'e2e/fixtures/**/*.html',
      'apps/samples/{angular,html,react,vue}/*.html',
      'apps/samples/angular/main-hydrate.js',
    ],
  },
  server: {
    watch: {
      ignored: [
        '**/node_modules/**',
        '**/dist/**',
        '**/dotnet/**',
        '**/obj/**',
        '**/bin/**',
        '**/.next/**',
        '**/apps/**',
        '**/.git/**',
      ],
    },
  },
});
