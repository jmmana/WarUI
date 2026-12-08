import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { supplyChain } from '../../data/supply-chain.js';

const source = `node scripts/supply-chain.mjs --out supply-chain --require-audit`;

export default {
  featureId: 'GRID-A29-F21',
  title: 'Dependency, SBOM and license audit',
  description:
    'Dependencies of the published packages with license and advisory status, from a snapshot of the real tree.',
  expectedBehavior:
    'The table lists each dependency with license, scope and advisory text. The runtime count is shown above it.',
  controls: [],
  api: [
    { kind: 'Method', name: 'createGrid' },
    { kind: 'Property', name: 'sbom.cdx.json' },
    { kind: 'Property', name: 'sbom.spdx.json' },
    { kind: 'Property', name: 'licenses.json' },
    { kind: 'Property', name: 'audit-report.json' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host) {
    let license = '';
    let scope = 'all';
    let advisories = true;
    type Row = Record<string, string>;
    const createDependencyGrid = () => {
      const needle = license.toLowerCase();
      const rows: Row[] = supplyChain.components
        .filter((c) => scope === 'all' || c.scope === scope)
        .filter(
          (c) => !needle || (c.license ?? '').toLowerCase().includes(needle),
        )
        .map((c) => ({
          id: `${c.name}@${c.version}`,
          name: c.name,
          version: c.version,
          scope: c.scope === 'runtime' ? 'Runtime' : 'Development',
          license: c.license ?? 'None declared',
          allowed: c.allowed ? 'Allowed' : 'Not on allowlist',
          advisory:
            supplyChain.advisoryStatus !== 'ok'
              ? 'Audit unavailable'
              : c.advisories.length
                ? c.advisories.map((a) => `${a.id} (${a.severity})`).join(', ')
                : 'No known advisories',
        }));
      const columns = [
        { id: 'name', header: 'Package', width: 240 },
        { id: 'version', header: 'Version', width: 110 },
        { id: 'scope', header: 'Kind', width: 130 },
        { id: 'license', header: 'License', width: 150 },
        { id: 'allowed', header: 'Policy', width: 150 },
        ...(advisories
          ? [{ id: 'advisory', header: 'Advisory', width: 220 }]
          : []),
      ];
      return createGrid<Row>({
        batching: 'sync',
        rows,
        getRowId: (r) => r.id!,
        defaultColDef: { sortable: true },
        columns: columns.map((c) => ({ ...c, field: c.id })),
      });
    };
    let grid = createDependencyGrid();
    const demo = mountGridDemo<Row>(host, { grid, label: 'Dependencies' });
    const summary = demo.output('Dependency summary', '', 'Audit');
    const describe = () => {
      summary.value = `Runtime dependencies: ${supplyChain.runtimeCount}. Showing ${grid.getRowCount()} of ${supplyChain.components.length}. Advisory audit: ${supplyChain.advisoryStatus}.`;
    };
    const rebuild = () => {
      const next = createDependencyGrid();
      demo.setGrid(next);
      grid.dispose();
      grid = next;
      describe();
    };
    demo.select(
      'Version',
      [[supplyChain.version, `${supplyChain.version} (snapshot)`]],
      rebuild,
    );
    demo.input('License contains', {}, (value) => {
      license = value;
      rebuild();
    });
    demo.select(
      'Dependency kind',
      [
        ['all', 'All'],
        ['runtime', 'Runtime'],
        ['dev', 'Development'],
      ],
      (value) => {
        scope = value;
        rebuild();
      },
    );
    demo.toggle('Show advisory column', advisories, (on) => {
      advisories = on;
      rebuild();
    });
    describe();
  },
} satisfies Example;
