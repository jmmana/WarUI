import { defineConfig } from 'astro/config';

// One chunk per component area instead of one per example: Cloudflare Pages accepts at most
// 20,000 files per deployment.
// A module in `_element/` joins the area of its example: left in the example's own chunk it forms a
// cycle with the group, which then reads the raw source before it is assigned.
const exampleGroup = (id) => {
  const match =
    /\/src\/examples\/([a-z0-9-]+)\/(?:[A-Z0-9]+-|_element\/)([Aa]\d+)-/.exec(
      id,
    );
  return match ? `examples-${match[1]}-${match[2].toUpperCase()}` : null;
};

// Keeps shared libraries out of those chunks. Astro asks for exact entry exports, which rolldown
// does not allow together with that, so the option is relaxed for the browser build.
const groupExamples = {
  name: 'group-examples',
  applyToEnvironment: (environment) => environment.name === 'client',
  options: (options) => ({
    ...options,
    preserveEntrySignatures: 'allow-extension',
  }),
  outputOptions: (options) => ({
    ...options,
    codeSplitting: {
      includeDependenciesRecursively: false,
      groups: [{ name: exampleGroup }],
    },
  }),
};

// Local dev and tests serve from '/'. Production (Cloudflare Pages) builds with DOCS_BASE=/ and
// DOCS_SITE=https://warui.warlockcode.com; see .github/workflows/pages.yml.
export default defineConfig({
  output: 'static',
  site: process.env.DOCS_SITE ?? 'https://warui.warlockcode.com',
  base: process.env.DOCS_BASE ?? '/',
  vite: { plugins: [groupExamples] },
});
