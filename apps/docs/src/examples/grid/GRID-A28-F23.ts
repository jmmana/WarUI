import { mountGridDemo } from './_demo/index.js';
import {
  limitationsMissingEvidence,
  staleLimitations,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, limitationsMissingEvidence, staleLimitations } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const base = { area: 'timers', statement: 'Timer coarsening', status: 'open' as const };\n    const items = [\n      { ...base, id: 'L1', evidenceRunId: 'run-12', lastVerifiedVersion: '1.2.0' },\n      { ...base, id: 'L2', lastVerifiedVersion: '1.2.0' },\n      { ...base, id: 'L3', notReproducibleReason: 'Needs real devices', lastVerifiedVersion: '1.1.0' },\n    ];\n    const pairs: [string, string][] = [\n      ['Missing evidence', limitationsMissingEvidence(items).join(', ')],\n      ['Stale in 1.2.0', staleLimitations(items, '1.2.0').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Published limitations and methodology page\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F23',
  title: 'Published limitations and methodology page',
  description:
    'Each limitation links evidence or states why it cannot be reproduced, and entries not verified this release are flagged stale.',
  expectedBehavior:
    'One entry lacks evidence and one is stale for the current version.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'limitationsMissingEvidence',
      description:
        'Limitations that link to neither a scenario run nor a reason.',
    },
    {
      kind: 'Function',
      name: 'staleLimitations',
      description:
        'Entries not verified against the current release are stale.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = {
      area: 'timers',
      statement: 'Timer coarsening',
      status: 'open' as const,
    };
    const items = [
      {
        ...base,
        id: 'L1',
        evidenceRunId: 'run-12',
        lastVerifiedVersion: '1.2.0',
      },
      { ...base, id: 'L2', lastVerifiedVersion: '1.2.0' },
      {
        ...base,
        id: 'L3',
        notReproducibleReason: 'Needs real devices',
        lastVerifiedVersion: '1.1.0',
      },
    ];
    const pairs: [string, string][] = [
      ['Missing evidence', limitationsMissingEvidence(items).join(', ')],
      ['Stale in 1.2.0', staleLimitations(items, '1.2.0').join(', ')],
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
      label: 'Published limitations and methodology page',
    });
    void demo;
  },
} satisfies Example;
