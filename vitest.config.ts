import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { elementManifestPlugin } from './apps/docs/scripts/element-manifest.mjs';

const packages = ['components', 'themes', 'react', 'angular', 'vue'];

// Core test files that never touch DOM globals run in the node environment: creating
// the happy-dom window was 71 % of the core project's time. A file counts as DOM when
// it mentions a browser global; everything else is node.
const domGlobals =
  /\b(document|window|navigator|location|history|localStorage|sessionStorage|customElements|HTMLElement|HTML\w*Element|SVG\w*Element|ShadowRoot|MutationObserver|ResizeObserver|IntersectionObserver|matchMedia|requestAnimationFrame|cancelAnimationFrame|getComputedStyle|DOMParser|DocumentFragment|CSSStyleSheet|Element|Node|KeyboardEvent|MouseEvent|PointerEvent|FocusEvent|InputEvent|DragEvent|ClipboardEvent|WheelEvent|TouchEvent|happy-dom|happyDOM|@vitest-environment)\b/;
const coreSrc = fileURLToPath(new URL('./packages/core/src', import.meta.url));
function coreTests(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory())
      return entry.name === 'node_modules' ? [] : coreTests(path);
    return /\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}
const coreDomTests: string[] = [];
const coreNodeTests: string[] = [];
for (const file of coreTests(coreSrc)) {
  const relative = `packages/core/src${file.slice(coreSrc.length)}`;
  (domGlobals.test(readFileSync(file, 'utf8'))
    ? coreDomTests
    : coreNodeTests
  ).push(relative);
}

const themes = fileURLToPath(
  new URL('./packages/themes/src/index.ts', import.meta.url),
);

const packageAliases: Record<string, Record<string, string>> = {
  components: {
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
    'react-dom/server': fileURLToPath(
      new URL(
        './node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/server.node.js',
        import.meta.url,
      ),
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
    '@warui/angular-test-validators': fileURLToPath(
      new URL(
        './packages/angular/dist/fixture-tests/war-form-validators.js',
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
        // The docs build serves `virtual:warui-element-manifest/<tag>`; the examples import it.
        plugins: [elementManifestPlugin],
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
          include: [
            'tools/bundle-budget/**/*.test.ts',
            'tools/e2e-scope/**/*.test.ts',
            'tools/file-size/**/*.test.ts',
            'tools/weight-map/**/*.test.ts',
            'tools/material-api-diff/**/*.test.ts',
            'tools/minify-styles/**/*.test.ts',
            'tools/wrapper-gen/**/*.test.ts',
          ],
        },
      },
      ...(
        [
          ['core-dom', 'happy-dom', coreDomTests],
          ['core-node', 'node', coreNodeTests],
        ] as const
      ).map(([name, environment, include]) => ({
        test: {
          name,
          environment,
          testTimeout: 30_000,
          hookTimeout: 30_000,
          include: [...include],
        },
      })),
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
