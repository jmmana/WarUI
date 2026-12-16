import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// `virtual:warui-element-manifest/<tag>` is the shipped custom-elements.json reduced, at build time,
// to the declaration of one element (same shape: { schemaVersion, modules }). The whole manifest is
// over 30 MB: shipped as a page asset (`?url`) it broke the Cloudflare Pages deploy, which rejects
// any file over 25 MiB, and bundled into a chunk it would load the whole API on one page.
const prefix = 'virtual:warui-element-manifest/';
const require = createRequire(import.meta.url);

export function elementManifest(tag, manifest) {
  const modules = manifest.modules
    .map((module) => ({
      kind: module.kind,
      path: module.path,
      declarations: (module.declarations ?? []).filter(
        (declaration) => declaration.tagName === tag,
      ),
    }))
    .filter((module) => module.declarations.length > 0);
  if (modules.length === 0)
    throw new Error(`custom-elements.json has no declaration for <${tag}>`);
  return { schemaVersion: manifest.schemaVersion, modules };
}

export const elementManifestPlugin = {
  name: 'warui-element-manifest',
  resolveId: (source) => (source.startsWith(prefix) ? `\0${source}` : null),
  load(id) {
    if (!id.startsWith(`\0${prefix}`)) return null;
    const manifestPath =
      require.resolve('@warlockcode/warui/custom-elements.json');
    this.addWatchFile(manifestPath);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    const slice = elementManifest(id.slice(prefix.length + 1), manifest);
    return `export default ${JSON.stringify(slice)};`;
  },
};
