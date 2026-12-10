import { mountGridDemo } from './_demo/index.js';
import {
  validateLanguagePack,
  loadLanguagePack,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  '{"locale":"es","messages":{"rows":"{n} filas","clear":"Limpiar"}}',
  '{"locale":"fr","messages":{"rows":"{m} lignes"}}',
  '{"locale":"xx yy","messages":{}}',
];

const snippet =
  'import { defineWarGrid, validateLanguagePack, loadLanguagePack } from \'@warlockcode/warui-core\';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = [\'{"locale":"es","messages":{"rows":"{n} filas","clear":"Limpiar"}}\',\'{"locale":"fr","messages":{"rows":"{m} lignes"}}\',\'{"locale":"xx yy","messages":{}}\'];\nconst compute = (v: string): string => JSON.stringify(validateLanguagePack(JSON.parse(v), { rows: \'{n} rows\', clear: \'Clear\' }).map((i) => i.code));\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement(\'war-grid\');\ngrid.label = "Community language packs: format, loading and validation";\ngrid.columns = [\n  { id: \'input\', field: \'input\', header: "Pack", width: 260 },\n  { id: \'result\', field: \'result\', header: "Issues", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n';

export default {
  featureId: 'GRID-A24-F21',
  title: 'Community language packs: format, loading and validation',
  description:
    'A language pack is a locale tag plus messages; it is validated against the reference before it loads.',
  expectedBehavior:
    'Valid packs load with English filling gaps. Broken packs list each issue and are refused when blocking.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateLanguagePack',
      description: 'List issues of a pack against a reference.',
    },
    {
      kind: 'Function',
      name: 'loadLanguagePack',
      description: 'Merge a valid pack over the reference or throw.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const compute = (v: string): string =>
      JSON.stringify(
        validateLanguagePack(JSON.parse(v), {
          rows: '{n} rows',
          clear: 'Clear',
        }).map((i) => i.code),
      );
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
        { id: 'input', field: 'input', header: 'Pack', width: 260 },
        { id: 'result', field: 'result', header: 'Issues', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Community language packs: format, loading and validation',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
