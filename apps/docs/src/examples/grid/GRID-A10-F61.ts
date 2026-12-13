import { mountGridDemo } from './_demo/index.js';
import {
  suggestGridFilterValues,
  createGridSuggestionDebounce,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, suggestGridFilterValues, createGridSuggestionDebounce } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cities = ['Madrid', 'Malaga', 'Amsterdam', 'Barcelona'];\n    const pairs: [string, string][] = [\n      ['\"m\"', suggestGridFilterValues(cities, 'm').join(', ') || '(too short)'],\n      ['\"ma\"', suggestGridFilterValues(cities, 'ma').join(', ')],\n      ['\"er\"', suggestGridFilterValues(cities, 'er').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Autocomplete filter suggestions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F61',
  title: 'Autocomplete filter suggestions',
  description:
    'Suggestions need a minimum of characters and list prefix matches first.',
  expectedBehavior:
    'One character gives nothing and prefixes precede substrings.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'suggestGridFilterValues',
      description:
        'Autocomplete suggestions for filter inputs with a minimum length and a debounce helper.',
    },
    {
      kind: 'Function',
      name: 'createGridSuggestionDebounce',
      description: 'createGridSuggestionDebounce',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cities = ['Madrid', 'Malaga', 'Amsterdam', 'Barcelona'];
    const pairs: [string, string][] = [
      ['"m"', suggestGridFilterValues(cities, 'm').join(', ') || '(too short)'],
      ['"ma"', suggestGridFilterValues(cities, 'ma').join(', ')],
      ['"er"', suggestGridFilterValues(cities, 'er').join(', ')],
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
      label: 'Autocomplete filter suggestions',
    });
    void demo;
  },
} satisfies Example;
