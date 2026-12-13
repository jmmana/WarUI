import { mountGridDemo } from './_demo/index.js';
import {
  auditGridLicenses,
  auditGridNetworkCalls,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, auditGridLicenses, auditGridNetworkCalls } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = auditGridLicenses([{ name: 'left-pad', license: 'MIT' }, { name: 'gpl-thing', license: 'GPL-3.0' }]);\n    const calls = auditGridNetworkCalls(['https://telemetry.example/ping']);\n    const pairs: [string, string][] = [\n      ['Licenses ok', String(r.ok)],\n      ['Violations', r.violations.map((v) => v.name).join(', ')],\n      ['Unexpected network calls', calls.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"License and network audit\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F25',
  title: 'License and network audit',
  description:
    'Dependencies must be permissive and the grid makes no network calls.',
  expectedBehavior: 'A copyleft dependency fails and unknown hosts are listed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'auditGridLicenses',
      description: 'Third-party license report and permissive-only check.',
    },
    {
      kind: 'Function',
      name: 'auditGridNetworkCalls',
      description:
        'Network audit: lists calls that target a host not in the allow list (the grid itself makes none).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = auditGridLicenses([
      { name: 'left-pad', license: 'MIT' },
      { name: 'gpl-thing', license: 'GPL-3.0' },
    ]);
    const calls = auditGridNetworkCalls(['https://telemetry.example/ping']);
    const pairs: [string, string][] = [
      ['Licenses ok', String(r.ok)],
      ['Violations', r.violations.map((v) => v.name).join(', ')],
      ['Unexpected network calls', calls.join(', ')],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'License and network audit',
    });
    void demo;
  },
} satisfies Example;
