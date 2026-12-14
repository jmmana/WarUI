import { mountGridDemo } from './_demo/index.js';
import {
  describeFilterResult,
  createFilterAnnouncer,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['0', '1', '25', '500', '12345'];

const snippet =
  "import { defineWarGrid, describeFilterResult, createFilterAnnouncer } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { filters: \"2\", locale: \"en\" };\nconst inputs: string[] = ['0','1','25','500','12345'];\nconst compute = (v: string): string => describeFilterResult({ shown: Number(v), total: 12345, activeFilters: Number(s.filters), locale: s.locale as string });\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Filter result announcements\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Rows shown (of 12345)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Announcement\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F09',
  title: 'Filter result announcements',
  description:
    'After filtering, the grid says how many rows match, that none match, or that filters were cleared, and waits until typing stops.',
  expectedBehavior:
    'Changing the filter text changes the message; the counts use locale formatting.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'describeFilterResult',
      description: 'Message for a filter result.',
    },
    {
      kind: 'Function',
      name: 'createFilterAnnouncer',
      description: 'Debounced announcer.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { filters: '2', locale: 'en' };
    const compute = (v: string): string =>
      describeFilterResult({
        shown: Number(v),
        total: 12345,
        activeFilters: Number(s.filters),
        locale: s.locale as string,
      });
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        {
          id: 'input',
          field: 'input',
          header: 'Rows shown (of 12345)',
          width: 260,
        },
        { id: 'result', field: 'result', header: 'Announcement', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Filter result announcements',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Active filters',
      [
        ['0', '0'],
        ['1', '1'],
        ['2', '2'],
      ],
      (value) => {
        s.filters = value;
        update();
      },
      '2',
    );
    demo.select(
      'Locale',
      [
        ['en', 'en'],
        ['de', 'de'],
        ['es', 'es'],
      ],
      (value) => {
        s.locale = value;
        update();
      },
      'en',
    );
  },
} satisfies Example;
