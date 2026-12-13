import { mountGridDemo } from './_demo/index.js';
import {
  gridCSharpTypings,
  gridCSharpExpressionPath,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridCSharpTypings, gridCSharpExpressionPath } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const typings = gridCSharpTypings(\n      'WarGridOptions',\n      [\n        { name: 'height', type: 'number', nullable: true },\n        { name: 'label', type: 'string' },\n        { name: 'onReady', type: 'boolean' },\n      ],\n      ['onReady'],\n    );\n    const pairs: [string, string][] = [\n      ['Mapping', typings.mapping.map(([a, b]) => a + ' -> ' + b).join(', ')],\n      ['Nullable property', typings.source.includes('double? Height') ? 'double? Height' : 'missing'],\n      ['Excluded option', typings.missing.join(', ')],\n      ['Lambda path', gridCSharpExpressionPath('o => o.Customer.Name')],\n    ];\nconst grid = document.createElement('war-grid');\ngrid.label = \"C# typings for the Blazor adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F04',
  title: 'C# typings for the Blazor adapter',
  description:
    'Strongly typed C# options are emitted from the TypeScript options.',
  expectedBehavior:
    'One-to-one mapping with documented exclusions and nullable annotations.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridCSharpTypings',
      description: 'Emits a nullable-aware C# options record and its mapping.',
    },
    {
      kind: 'Function',
      name: 'gridCSharpExpressionPath',
      description: 'Resolves a C# lambda to the TypeScript field path.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const typings = gridCSharpTypings(
      'WarGridOptions',
      [
        { name: 'height', type: 'number', nullable: true },
        { name: 'label', type: 'string' },
        { name: 'onReady', type: 'boolean' },
      ],
      ['onReady'],
    );
    const pairs: [string, string][] = [
      ['Mapping', typings.mapping.map(([a, b]) => a + ' -> ' + b).join(', ')],
      [
        'Nullable property',
        typings.source.includes('double? Height')
          ? 'double? Height'
          : 'missing',
      ],
      ['Excluded option', typings.missing.join(', ')],
      ['Lambda path', gridCSharpExpressionPath('o => o.Customer.Name')],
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
      label: 'C# typings for the Blazor adapter',
    });
    void demo;
  },
} satisfies Example;
