import { mountGridDemo } from './_demo/index.js';
import { createScreenReaderMatrix } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createScreenReaderMatrix } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst m = createScreenReaderMatrix([\n  { interaction: 'Arrow to a cell', reader: 'NVDA', expected: 'Name, Ada, column 1 row 2', result: 'pass', verifiedWith: 'NVDA 2025.1, Firefox' },\n  { interaction: 'Sort a column', reader: 'NVDA', expected: 'Sorted ascending', result: 'pass', verifiedWith: 'NVDA 2025.1, Firefox' },\n  { interaction: 'Arrow to a cell', reader: 'VoiceOver', expected: 'Ada, row 2 column 1', result: 'known-issue', issue: 'Row count is read twice' },\n  { interaction: 'Sort a column', reader: 'VoiceOver', expected: 'Sorted ascending', result: 'untested' },\n]);\nreturn [\n  ...m.entries().map((e): [string, string] => [e.reader + ': ' + e.interaction, e.result + ' - says \"' + e.expected + '\"' + (e.issue ? ' (' + e.issue + ')' : '')]),\n  ['NVDA supported', String(m.supports('NVDA'))],\n  ['VoiceOver supported', String(m.supports('VoiceOver'))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Screen Reader Test Matrix and Expected Output Viewer\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F29',
  title: 'Screen Reader Test Matrix and Expected Output Viewer',
  description:
    'A data model for the published screen reader matrix: scripted interactions with the expected announcement per reader, the latest verified result and known issues.',
  expectedBehavior:
    'Each interaction shows what a reader should announce and whether it was verified, and unverified or failing combinations are never reported as supported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createScreenReaderMatrix',
      description: 'Matrix of interactions, readers and verified results.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const m = createScreenReaderMatrix([
        {
          interaction: 'Arrow to a cell',
          reader: 'NVDA',
          expected: 'Name, Ada, column 1 row 2',
          result: 'pass',
          verifiedWith: 'NVDA 2025.1, Firefox',
        },
        {
          interaction: 'Sort a column',
          reader: 'NVDA',
          expected: 'Sorted ascending',
          result: 'pass',
          verifiedWith: 'NVDA 2025.1, Firefox',
        },
        {
          interaction: 'Arrow to a cell',
          reader: 'VoiceOver',
          expected: 'Ada, row 2 column 1',
          result: 'known-issue',
          issue: 'Row count is read twice',
        },
        {
          interaction: 'Sort a column',
          reader: 'VoiceOver',
          expected: 'Sorted ascending',
          result: 'untested',
        },
      ]);
      return [
        ...m
          .entries()
          .map((e): [string, string] => [
            e.reader + ': ' + e.interaction,
            e.result +
              ' - says "' +
              e.expected +
              '"' +
              (e.issue ? ' (' + e.issue + ')' : ''),
          ]),
        ['NVDA supported', String(m.supports('NVDA'))],
        ['VoiceOver supported', String(m.supports('VoiceOver'))],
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
      label: 'Screen Reader Test Matrix and Expected Output Viewer',
    });
    void demo;
  },
} satisfies Example;
