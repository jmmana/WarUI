import { defineConfig } from 'vite';

// The e2e fixtures are served from the repo root. Without an ignore list the dev
// server watches every sample, build output and .NET folder, which exhausts the
// inotify limit on shared CI hosts.
export default defineConfig({
  root: '.',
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
