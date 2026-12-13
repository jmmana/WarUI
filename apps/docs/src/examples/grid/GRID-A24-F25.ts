import { mountGridDemo } from './_demo/index.js';
import { createTranslator } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createTranslator } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = createTranslator({\n      prefix: 'status.',\n      catalog: {\n        en: { 'status.active': 'Active' },\n        es: { 'status.active': 'Activo' },\n      },\n      exportAs: 'key',\n    });\n    const pairs: [string, string][] = [\n      ['active in en', t.text('active', 'en')],\n      ['active in es', t.text('active', 'es')],\n      ['export value', t.exportValue('active', 'es')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Translate cell values via i18n keys\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F25',
  title: 'Translate cell values via i18n keys',
  description:
    'A translate formatter treats cell values as keys and shows the text for the current locale while sort, filter and export can use the key or the text.',
  expectedBehavior:
    'The same key shows English or Spanish text and export can keep the key.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createTranslator',
      description:
        'Creates a translator with text, sortValue, filterValue, exportValue and compare.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = createTranslator({
      prefix: 'status.',
      catalog: {
        en: { 'status.active': 'Active' },
        es: { 'status.active': 'Activo' },
      },
      exportAs: 'key',
    });
    const pairs: [string, string][] = [
      ['active in en', t.text('active', 'en')],
      ['active in es', t.text('active', 'es')],
      ['export value', t.exportValue('active', 'es')],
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
      label: 'Translate cell values via i18n keys',
    });
    void demo;
  },
} satisfies Example;
