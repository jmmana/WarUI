import { mountGridDemo } from './_demo/index.js';
import { gridValidateRow, gridCommitRow } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridValidateRow, gridCommitRow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst required = (row: Readonly<Record<string, unknown>>) => (row.name ? {} : { name: 'Name is required' });\nconst dates = (row: Readonly<Record<string, unknown>>) => (Number(row.end) < Number(row.start) ? { end: 'End must be after start' } : {});\nconst log: string[] = [];\nconst events = { onRowValidating: () => log.push('validating'), onRowCommitted: () => log.push('committed') };\nconst bad = await gridCommitRow({ name: '', start: 5, end: 1 }, required, dates, events);\nconst good = await gridCommitRow({ name: 'Ana', start: 1, end: 5 }, required, dates, events);\n    const pairs: [string, string][] = [\n      ['Invalid row', 'committed=' + bad.committed + '; ' + Object.entries(bad.cells).filter(([, c]) => c.state === 'invalid').map(([k, c]) => k + ': ' + c.message + ' (aria-describedby ' + c.describedBy + ')').join('; ')],\n      ['Valid row', 'committed=' + good.committed],\n      ['Events', log.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Blazor EditForm and DataAnnotations Validation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F16',
  title: 'Blazor EditForm and DataAnnotations Validation',
  description:
    'Validation rules run in the host and the grid renders cell errors linked to editors, including cross-field rules on row commit.',
  expectedBehavior:
    'An invalid row is rejected with linked messages and a valid row commits.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridValidateRow',
      description:
        'Validation runs in the host (.NET) via the supplied validator; the grid only renders the result.',
    },
    {
      kind: 'Function',
      name: 'gridCommitRow',
      description:
        'Row commit runs cross-field (IValidatableObject-style) rules and reports committed or rejected.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const required = (row: Readonly<Record<string, unknown>>) =>
      row.name ? {} : { name: 'Name is required' };
    const dates = (row: Readonly<Record<string, unknown>>) =>
      Number(row.end) < Number(row.start)
        ? { end: 'End must be after start' }
        : {};
    const log: string[] = [];
    const events = {
      onRowValidating: () => log.push('validating'),
      onRowCommitted: () => log.push('committed'),
    };
    const bad = await gridCommitRow(
      { name: '', start: 5, end: 1 },
      required,
      dates,
      events,
    );
    const good = await gridCommitRow(
      { name: 'Ana', start: 1, end: 5 },
      required,
      dates,
      events,
    );
    const pairs: [string, string][] = [
      [
        'Invalid row',
        'committed=' +
          bad.committed +
          '; ' +
          Object.entries(bad.cells)
            .filter(([, c]) => c.state === 'invalid')
            .map(
              ([k, c]) =>
                k +
                ': ' +
                c.message +
                ' (aria-describedby ' +
                c.describedBy +
                ')',
            )
            .join('; '),
      ],
      ['Valid row', 'committed=' + good.committed],
      ['Events', log.join(', ')],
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
      label: 'Blazor EditForm and DataAnnotations Validation',
    });
    void demo;
  },
} satisfies Example;
