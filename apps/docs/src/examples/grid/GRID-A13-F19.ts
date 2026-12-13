import { mountGridDemo } from './_demo/index.js';
import { parseSheetRef, createSheetRegistry } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, parseSheetRef, createSheetRegistry } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const reg = createSheetRegistry({ Data: { A1: 5 }, Main: { A1: 1 } });\n    const crossValue = reg.get('Data!A1', 'Main');\n    const renamed = reg.rename('Data', 'Sales Data', ['=Data!A1*2']);\n    reg.remove('Sales Data');\n    const pairs: [string, string][] = [\n      ['Data!A1 from Main', String(crossValue)],\n      ['After rename', renamed.join('')],\n      ['After removal', String(reg.get(\"'Sales Data'!A1\", 'Main'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cross-sheet references\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F19',
  title: 'Cross-sheet references',
  description:
    'A formula can read another sheet by name, quoted when it has spaces, with renames rewriting the references.',
  expectedBehavior:
    'Lookups cross sheets, a rename rewrites formulas and removed sheets give #REF!.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseSheetRef',
      description:
        'Parses SheetName!A1 and quoted-name references; unquoted refs return undefined sheet.',
    },
    {
      kind: 'Function',
      name: 'createSheetRegistry',
      description:
        'Sheet registry: lookup, rename with reference rewrite, and removal giving #REF!.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const reg = createSheetRegistry({ Data: { A1: 5 }, Main: { A1: 1 } });
    const crossValue = reg.get('Data!A1', 'Main');
    const renamed = reg.rename('Data', 'Sales Data', ['=Data!A1*2']);
    reg.remove('Sales Data');
    const pairs: [string, string][] = [
      ['Data!A1 from Main', String(crossValue)],
      ['After rename', renamed.join('')],
      ['After removal', String(reg.get("'Sales Data'!A1", 'Main'))],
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
      label: 'Cross-sheet references',
    });
    void demo;
  },
} satisfies Example;
