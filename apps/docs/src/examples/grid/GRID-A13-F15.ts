import { mountGridDemo } from './_demo/index.js';
import { createNamedExpressions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createNamedExpressions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const names = createNamedExpressions();\n    names.add('Rate', '0.19');\n    names.add('Rate', '0.21', 'Sheet2');\n    let invalid = 'accepted';\n    try {\n      names.add('A1', '1');\n    } catch (e) {\n      invalid = (e as Error).message;\n    }\n    const pairs: [string, string][] = [\n      ['Global', names.expand('=Total*Rate')],\n      ['Sheet2', names.expand('=Total*Rate', 'Sheet2')],\n      ['Name \"A1\"', invalid],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Named ranges and named expressions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F15',
  title: 'Named ranges and named expressions',
  description:
    'Names stand for ranges or expressions, with sheet scope overriding global scope.',
  expectedBehavior:
    'The scoped name wins on its sheet and invalid names are rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createNamedExpressions',
      description:
        'Registry of named ranges and expressions with sheet scopes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const names = createNamedExpressions();
    names.add('Rate', '0.19');
    names.add('Rate', '0.21', 'Sheet2');
    let invalid = 'accepted';
    try {
      names.add('A1', '1');
    } catch (e) {
      invalid = (e as Error).message;
    }
    const pairs: [string, string][] = [
      ['Global', names.expand('=Total*Rate')],
      ['Sheet2', names.expand('=Total*Rate', 'Sheet2')],
      ['Name "A1"', invalid],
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
      label: 'Named ranges and named expressions',
    });
    void demo;
  },
} satisfies Example;
