import { defineConfig } from 'astro/config';
import { elementManifestPlugin } from './scripts/element-manifest.mjs';

// One chunk per component instead of one per example or area: Cloudflare Pages accepts at most
// 20,000 files per deployment, and every feature page already takes one. Components whose examples
// are too large to load at once (the grid) keep one chunk per area.
// A module in `_element/` joins the area of its example: left in the example's own chunk it forms a
// cycle with the group, which then reads the raw source before it is assigned.
const perAreaComponents = new Set(['grid']);
const exampleGroup = (id) => {
  const match =
    /\/src\/examples\/([a-z0-9-]+)\/(?:[A-Z0-9]+-|_element\/)([Aa]\d+)-/.exec(
      id,
    );
  if (!match) return null;
  return perAreaComponents.has(match[1])
    ? `examples-${match[1]}-${match[2].toUpperCase()}`
    : `examples-${match[1]}`;
};

// A module that only one component's examples import, directly or through others like it, joins
// their chunk too. Left alone, it is merged into the chunk of the one example that imports it, the
// group imports it back from there, and the page fails: the group runs before the value is set.
// The group imports such a module either way, so no page loads more for it.
const withPrivateModules = () => {
  const found = new Map();
  const getGroup = (id, context, seen) => {
    const own = exampleGroup(id);
    if (own) return own;
    if (found.has(id)) return found.get(id);
    if (seen.has(id)) return undefined; // decided by the other importers
    seen.add(id);
    const info = context.getModuleInfo(id);
    let group = null;
    if (info && info.dynamicImporters.length === 0) {
      const groups = info.importers.map((one) => getGroup(one, context, seen));
      const distinct = new Set(groups.filter((one) => one !== undefined));
      if (distinct.size === 1) [group] = distinct;
    }
    found.set(id, group);
    return group;
  };
  return (id, context) => getGroup(id, context, new Set());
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
      groups: [{ name: withPrivateModules() }],
    },
  }),
};

// Each feature page and component index maps every example (over 23,000) to a loader and runs one.
// Vite writes each loader's list of chunks to preload into that map; with components split into
// features the lists grew it to 16 MB, parsed on every page. An example chunk still loads its own
// imports, so its loaders carry no list (CSS still preloads).
const exampleChunk = /(^|\/)examples-[^/]*$/;
const examplePreloads = {
  name: 'example-preloads',
  configEnvironment: (name) =>
    name === 'client'
      ? {
          build: {
            modulePreload: {
              resolveDependencies: (file, deps) =>
                exampleChunk.test(file) ? [] : deps,
            },
          },
        }
      : undefined,
};

// Local dev and tests serve from '/'. Production (Cloudflare Pages) builds with DOCS_BASE=/ and
// DOCS_SITE=https://warui.warlockcode.com; see .github/workflows/pages.yml.
export default defineConfig({
  output: 'static',
  site: process.env.DOCS_SITE ?? 'https://warui.warlockcode.com',
  base: process.env.DOCS_BASE ?? '/',
  vite: { plugins: [groupExamples, examplePreloads, elementManifestPlugin] },
});
