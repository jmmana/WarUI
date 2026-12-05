import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { supplyChain } from '../../data/supply-chain.js';

const source = `node scripts/supply-chain.mjs --out supply-chain --require-audit`;

export default {
  featureId: 'GRID-A29-F21',
  title: 'Dependency, SBOM and license audit',
  description:
    'Dependencies of the published packages with license and advisory status, from a snapshot of the real tree.',
  expectedBehavior:
    'The table lists each dependency with license, scope and advisory text. The runtime count is shown above it.',
  controls: [
    {
      name: 'version',
      label: 'Version',
      type: 'select',
      default: supplyChain.version,
      options: [
        {
          label: `${supplyChain.version} (snapshot)`,
          value: supplyChain.version,
        },
      ],
    },
    { name: 'license', label: 'License contains', type: 'text', default: '' },
    {
      name: 'scope',
      label: 'Dependency kind',
      type: 'select',
      default: 'all',
      options: [
        { label: 'All', value: 'all' },
        { label: 'Runtime', value: 'runtime' },
        { label: 'Development', value: 'dev' },
      ],
    },
    {
      name: 'advisories',
      label: 'Show advisory column',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(host, values) {
    const doc = host.ownerDocument;
    const needle = String(values.license).toLowerCase();
    const rows = supplyChain.components
      .filter((c) => values.scope === 'all' || c.scope === values.scope)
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
    const summary = doc.createElement('p');
    summary.setAttribute('role', 'status');
    summary.textContent = `Runtime dependencies: ${supplyChain.runtimeCount}. Showing ${rows.length} of ${supplyChain.components.length}. Advisory audit: ${supplyChain.advisoryStatus}.`;
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Dependencies';
    const columns = [
      { id: 'name', header: 'Package' },
      { id: 'version', header: 'Version' },
      { id: 'scope', header: 'Kind' },
      { id: 'license', header: 'License' },
      { id: 'allowed', header: 'Policy' },
      ...(values.advisories ? [{ id: 'advisory', header: 'Advisory' }] : []),
    ];
    const api = createGrid({
      rows,
      getRowId: (r) => r.id,
      columns: columns.map((c) => ({
        id: c.id,
        header: c.header,
        field: c.id,
      })),
    });
    const head = table.createTHead().insertRow();
    for (const c of columns) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = c.header;
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of api.getVisibleRows().slice(0, 300)) {
      const tr = body.insertRow();
      for (const c of columns)
        tr.insertCell().textContent = String(
          (row as Record<string, unknown>)[c.id],
        );
    }
    host.append(summary, table);
  },
} satisfies Example;
