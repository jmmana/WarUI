

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { normalizeLicense } from './supply-chain-licenses.mjs';

export const purl = (c) =>
  `pkg:npm/${c.name.startsWith('@') ? `%40${c.name.slice(1)}` : c.name}@${c.version}`;

/** Flattens the output of `pnpm ls --json --depth Infinity`. Workspace packages and links are skipped. */
export function flattenPnpmTree(trees, scope, readManifest = defaultManifest) {
  const seen = new Map();
  const visit = (deps) => {
    for (const [name, info] of Object.entries(deps ?? {})) {
      if (!info || typeof info.version !== 'string') continue;
      if (/^(link|file|workspace):/u.test(info.version)) continue;
      const key = `${name}@${info.version}`;
      if (!seen.has(key)) {
        const manifest = info.path ? readManifest(info.path) : undefined;
        seen.set(key, {
          name,
          version: info.version,
          scope,
          license: manifest ? normalizeLicense(manifest) : undefined,
        });
        visit(info.dependencies);
      }
    }
  };
  for (const tree of trees) {
    visit(tree.dependencies);
    if (scope === 'dev') visit(tree.devDependencies);
  }
  return [...seen.values()];
}

export function defaultManifest(path) {
  try {
    return JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
  } catch {
    return undefined;
  }
}

/** Names the SPDX element of a component. */
function spdxId(c) {
  return `SPDXRef-${c.name}-${c.version}`.replace(/[^A-Za-z0-9.-]/gu, '-');
}

/** Lists the SPDX packages: the root and every component. */
function listSpdxPackages(components, root) {
  return [
    {
      SPDXID: 'SPDXRef-Root',
      name: root.name,
      versionInfo: root.version,
      downloadLocation: 'NOASSERTION',
      licenseConcluded: 'Apache-2.0',
      licenseDeclared: 'Apache-2.0',
      filesAnalyzed: false,
    },
    ...components.map((c) => ({
      SPDXID: spdxId(c),
      name: c.name,
      versionInfo: c.version,
      downloadLocation: 'NOASSERTION',
      filesAnalyzed: false,
      licenseConcluded: 'NOASSERTION',
      licenseDeclared: c.license ?? 'NOASSERTION',
      externalRefs: [
        {
          referenceCategory: 'PACKAGE-MANAGER',
          referenceType: 'purl',
          referenceLocator: purl(c),
        },
      ],
    })),
  ];
}

/** Lists the SPDX relationships of the root with its components. */
function listSpdxRelationships(components) {
  return [
    {
      spdxElementId: 'SPDXRef-DOCUMENT',
      relationshipType: 'DESCRIBES',
      relatedSpdxElement: 'SPDXRef-Root',
    },
    ...components.map((c) => ({
      spdxElementId: 'SPDXRef-Root',
      relationshipType:
        c.scope === 'runtime' ? 'DEPENDS_ON' : 'DEV_DEPENDENCY_OF',
      relatedSpdxElement: spdxId(c),
    })),
  ];
}

/** Merges runtime and dev lists; a package present in both is runtime. */
export function mergeComponents(runtime, dev) {
  const map = new Map(runtime.map((c) => [`${c.name}@${c.version}`, c]));
  for (const c of dev)
    if (!map.has(`${c.name}@${c.version}`))
      map.set(`${c.name}@${c.version}`, c);
  return [...map.values()].sort((a, b) =>
    `${a.name}@${a.version}`.localeCompare(`${b.name}@${b.version}`),
  );
}

export function buildCycloneDx(components, root, now = new Date()) {
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    version: 1,
    metadata: {
      timestamp: now.toISOString(),
      component: { type: 'library', name: root.name, version: root.version },
      tools: {
        components: [{ type: 'application', name: 'warui-supply-chain' }],
      },
    },
    components: components.map((c) => ({
      type: 'library',
      'bom-ref': purl(c),
      name: c.name,
      version: c.version,
      purl: purl(c),
      scope: c.scope === 'runtime' ? 'required' : 'excluded',
      ...(c.license && { licenses: [{ expression: c.license }] }),
    })),
  };
}

export function buildSpdx(components, root, now = new Date()) {
  return {
    spdxVersion: 'SPDX-2.3',
    dataLicense: 'CC0-1.0',
    SPDXID: 'SPDXRef-DOCUMENT',
    name: `${root.name}-${root.version}`,
    documentNamespace: `https://github.com/jmmana/warui/spdx/${root.version}/${now.getTime()}`,
    creationInfo: {
      created: now.toISOString().replace(/\.\d+Z$/u, 'Z'),
      creators: ['Tool: warui-supply-chain'],
    },
    packages: listSpdxPackages(components, root),
    relationships: listSpdxRelationships(components),
  };
}
