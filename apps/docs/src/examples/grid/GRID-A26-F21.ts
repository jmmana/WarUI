import { mountGridDemo } from './_demo/index.js';
import {
  assessQuality,
  summarizeQuality,
  builtInRules,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [];

const snippet =
  "import { defineWarGrid, assessQuality, summarizeQuality, builtInRules } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { maxAge: \"120\" };\nconst inputs: string[] = [];\nconst pairs = (): [string, string][] => (() => {const rows = [{ name: 'Ada', email: 'ada@x.org', age: 36 }, { name: ' Bob ', email: 'bob@', age: 250 }, { name: '', email: '', age: 20 }];\n      const issues = assessQuality(rows, { name: [builtInRules.required(), builtInRules.trimmed()], email: [builtInRules.email()], age: [builtInRules.range(0, Number(s.maxAge))] });\n      const sum = summarizeQuality(issues, rows.length * 3);\n      return [...issues.map((i): [string, string] => ['Row ' + String(i.rowIndex + 1) + ', ' + i.columnId, i.severity + ': ' + i.label]), ['Summary', sum.error + ' errors, ' + sum.warning + ' warnings, ' + sum.info + ' info, ' + String(sum.cleanShare * 100) + '% clean']];})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Data Quality Indicators\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Cell\", width: 260 },\n  { id: 'result', field: 'result', header: \"Issue\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F21',
  title: 'Data Quality Indicators',
  description:
    'Cells that break a rule get a marker with a text cue (error, warning or info) so problems are seen without relying on colour.',
  expectedBehavior:
    'Each failing cell is listed with its rule and severity; the summary counts issues and the clean share of cells.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'assessQuality',
      description: 'Run rules over rows.',
    },
    {
      kind: 'Function',
      name: 'summarizeQuality',
      description: 'Counts and clean share.',
    },
    {
      kind: 'Function',
      name: 'qualityCue',
      description: 'Text cue for a cell.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { maxAge: '120' };
    const pairs = (): [string, string][] =>
      (() => {
        const rows = [
          { name: 'Ada', email: 'ada@x.org', age: 36 },
          { name: ' Bob ', email: 'bob@', age: 250 },
          { name: '', email: '', age: 20 },
        ];
        const issues = assessQuality(rows, {
          name: [builtInRules.required(), builtInRules.trimmed()],
          email: [builtInRules.email()],
          age: [builtInRules.range(0, Number(s.maxAge))],
        });
        const sum = summarizeQuality(issues, rows.length * 3);
        return [
          ...issues.map((i): [string, string] => [
            'Row ' + String(i.rowIndex + 1) + ', ' + i.columnId,
            i.severity + ': ' + i.label,
          ]),
          [
            'Summary',
            sum.error +
              ' errors, ' +
              sum.warning +
              ' warnings, ' +
              sum.info +
              ' info, ' +
              String(sum.cleanShare * 100) +
              '% clean',
          ],
        ];
      })();
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Cell', width: 260 },
        { id: 'result', field: 'result', header: 'Issue', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Data Quality Indicators',
    });
    const update = () => demo.grid.setRows(rows());
    demo.input('Maximum age', { value: '120' }, (value) => {
      s.maxAge = value;
      update();
    });
  },
} satisfies Example;
