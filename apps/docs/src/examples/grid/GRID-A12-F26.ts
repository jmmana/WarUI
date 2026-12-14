import { mountGridDemo } from './_demo/index.js';
import {
  chooseClipboardStrategy,
  createInternalClipboard,
  copyWithFallback,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, chooseClipboardStrategy, createInternalClipboard, copyWithFallback } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst choice = chooseClipboardStrategy({ preferred: 'async-api', secureContext: true, hasAsyncApi: true, permissionDenied: s.t });\nconst internal = createInternalClipboard();\ninternal.write('Ada\\t36');\nreturn [\n  ['Strategy', choice.strategy],\n  ['Notice', choice.notice ?? 'none'],\n  ['Paste from the in-grid clipboard', internal.read().replace('\\t', ' | ')],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Clipboard permissions and fallback\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F26',
  title: 'Clipboard permissions and fallback',
  description:
    'The clipboard uses native events by default, the async API only in a secure context, and an in-grid clipboard when the system clipboard is blocked, with guidance.',
  expectedBehavior:
    'When permission is denied copy and paste keep working inside the grid and a dismissible notice explains why.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'chooseClipboardStrategy',
      description:
        'Picks native events, the async API or the internal clipboard.',
    },
    {
      kind: 'Function',
      name: 'createInternalClipboard',
      description: 'Clipboard held inside the grid.',
    },
    {
      kind: 'Function',
      name: 'copyWithFallback',
      description:
        'Writes text with the chosen strategy and falls back on failure.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const choice = chooseClipboardStrategy({
        preferred: 'async-api',
        secureContext: true,
        hasAsyncApi: true,
        permissionDenied: s.t,
      });
      const internal = createInternalClipboard();
      internal.write('Ada\t36');
      return [
        ['Strategy', choice.strategy],
        ['Notice', choice.notice ?? 'none'],
        [
          'Paste from the in-grid clipboard',
          internal.read().replace('\t', ' | '),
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
      label: 'Clipboard permissions and fallback',
    });
    demo.toggle('Permission denied', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
