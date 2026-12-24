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
    // The samples import the whole library. Unbundled, each of their pages asks for over
    // 8,000 modules, too many for the time limit of a test in Firefox on a CI runner.
    // The React wrappers import component subpaths, so they go in the same bundle:
    // a second copy of a component would register its tag twice.
    include: [
      '@warlockcode/warui',
      '@warlockcode/warui-core',
      '@warlockcode/warui-react',
    ],
  },
  // A workspace package is bundled only when it is included by a name the root resolves.
  resolve: {
    alias: [
      ['warui', 'components'],
      ['warui-core', 'core'],
      ['warui-react', 'react'],
    ].map(([name, folder]) => ({
      find: new RegExp(`^@warlockcode/${name}$`),
      replacement: new URL(
        `../packages/${folder}/dist/index.js`,
        import.meta.url,
      ).pathname,
    })),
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
