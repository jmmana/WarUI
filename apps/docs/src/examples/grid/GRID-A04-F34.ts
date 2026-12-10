import { mountGridDemo } from './_demo/index.js';
import {
  mapSheetsRange,
  mapFirestoreDocuments,
  writeProviderEdit,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, mapSheetsRange, mapFirestoreDocuments, writeProviderEdit } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst sheet = mapSheetsRange([['product', 'qty'], ['Pen', 10], ['Book', 4]]);\nconst docs = mapFirestoreDocuments([{ id: 'abc', data: { product: 'Ink', qty: 2 } }]);\nreturn [\n  ['Sheets row 2', JSON.stringify(sheet[0])],\n  ['Sheets row 3', JSON.stringify(sheet[1])],\n  ['Firestore document', JSON.stringify(docs[0])],\n  ['Edit write', 'accepted when the app supplies credentials, rejected with the reason otherwise'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Google Sheets and Firestore connectors\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F34',
  title: 'Google Sheets and Firestore connectors',
  description:
    'Adapters map Sheets value ranges and Firestore documents to grid rows and write keyed edits through an app-supplied credential provider with accepted or rejected states.',
  expectedBehavior:
    'Rows keep a stable key, edits go out with the credentials the app supplies, and a failure leaves the edit in a rejected state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mapSheetsRange',
      description: 'Rows from a Sheets values range with a header row.',
    },
    {
      kind: 'Function',
      name: 'mapFirestoreDocuments',
      description: 'Rows from Firestore documents.',
    },
    {
      kind: 'Function',
      name: 'writeProviderEdit',
      description:
        'Write one edit with credentials and report accepted or rejected.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const sheet = mapSheetsRange([
        ['product', 'qty'],
        ['Pen', 10],
        ['Book', 4],
      ]);
      const docs = mapFirestoreDocuments([
        { id: 'abc', data: { product: 'Ink', qty: 2 } },
      ]);
      return [
        ['Sheets row 2', JSON.stringify(sheet[0])],
        ['Sheets row 3', JSON.stringify(sheet[1])],
        ['Firestore document', JSON.stringify(docs[0])],
        [
          'Edit write',
          'accepted when the app supplies credentials, rejected with the reason otherwise',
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
      label: 'Google Sheets and Firestore connectors',
    });
    void demo;
  },
} satisfies Example;
