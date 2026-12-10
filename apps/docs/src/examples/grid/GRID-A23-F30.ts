import { mountGridDemo } from './_demo/index.js';
import {
  buildConformanceReport,
  filterConformanceReport,
  conformanceReportJson,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildConformanceReport, filterConformanceReport, conformanceReportJson } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst report = buildConformanceReport('1.2.0', ['NVDA 2025.1, Firefox 140'], [\n  { id: '1.4.3', name: 'Contrast (Minimum)', level: 'AA', result: 'supports' },\n  { id: '2.1.1', name: 'Keyboard', level: 'A', result: 'supports' },\n  { id: '2.5.8', name: 'Target Size (Minimum)', level: 'AA', result: 'partially-supports', issue: '#42' },\n  { id: '4.1.2', name: 'Name, Role, Value', level: 'A', result: 'supports' },\n]);\nconst rows = filterConformanceReport(report, s.t ? { level: 'AA' } : {});\nreturn [\n  ...rows.map((c): [string, string] => [c.id + ' ' + c.name, c.result + (c.issue ? ' (' + c.issue + ')' : '')]),\n  ['Level A supports', String(report.totals.A.supports)],\n  ['Open issues', report.openIssues.map((i) => i.criterion + ' ' + i.issue).join(', ') || 'none'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Published accessibility conformance report\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F30',
  title: 'Published accessibility conformance report',
  description:
    'Builds a VPAT-style report from per-criterion results, with counts per level, filters, a list of open issues and a machine-readable copy from the same data.',
  expectedBehavior:
    'The table and the JSON come from the same criteria list and filters narrow the table without changing the totals.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildConformanceReport',
      description: 'Report with totals and open issues.',
    },
    {
      kind: 'Function',
      name: 'filterConformanceReport',
      description: 'Rows by level and result.',
    },
    {
      kind: 'Function',
      name: 'conformanceReportJson',
      description: 'Machine-readable copy.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const report = buildConformanceReport(
        '1.2.0',
        ['NVDA 2025.1, Firefox 140'],
        [
          {
            id: '1.4.3',
            name: 'Contrast (Minimum)',
            level: 'AA',
            result: 'supports',
          },
          { id: '2.1.1', name: 'Keyboard', level: 'A', result: 'supports' },
          {
            id: '2.5.8',
            name: 'Target Size (Minimum)',
            level: 'AA',
            result: 'partially-supports',
            issue: '#42',
          },
          {
            id: '4.1.2',
            name: 'Name, Role, Value',
            level: 'A',
            result: 'supports',
          },
        ],
      );
      const rows = filterConformanceReport(report, s.t ? { level: 'AA' } : {});
      return [
        ...rows.map((c): [string, string] => [
          c.id + ' ' + c.name,
          c.result + (c.issue ? ' (' + c.issue + ')' : ''),
        ]),
        ['Level A supports', String(report.totals.A.supports)],
        [
          'Open issues',
          report.openIssues
            .map((i) => i.criterion + ' ' + i.issue)
            .join(', ') || 'none',
        ],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Published accessibility conformance report',
    });
    demo.toggle('Only level AA', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
