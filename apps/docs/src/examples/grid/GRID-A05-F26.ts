import { createQueryHistory } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { astFromGrid } from './_demo/query-state.js';

const source = `const history = createQueryHistory(initial, 50);
const change = history.record(next, "ui");
const previous = history.undoQuery();`;

export default {
  featureId: 'GRID-A05-F26',
  title: 'AST diff and change provenance',
  description:
    'Every query change logs a JSON-Patch-style diff and a source; undo and redo walk a capped in-memory history.',
  expectedBehavior:
    'Sorting logs a diff with source ui. Undo restores the previous sort and Redo reapplies it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createQueryHistory',
      description: 'Capped in-memory history with undoQuery and redoQuery.',
    },
    {
      kind: 'Function',
      name: 'diffQuery',
      description: 'RFC 6902 subset between canonical ASTs.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const history = createQueryHistory(astFromGrid(grid), 50);
    const log = demo.log('Query change log');
    let applying = false;
    grid.on('sortChanged', () => {
      if (applying) return;
      const change = history.record(astFromGrid(grid), 'ui');
      if (change) log.add(`ui ${JSON.stringify(change.diff)}`);
    });
    const restore = (
      ast: ReturnType<typeof astFromGrid> | null,
      label: string,
    ) => {
      if (!ast) return;
      applying = true;
      grid.setSort(ast.sort);
      applying = false;
      log.add(label);
    };
    demo.button('Undo', () => restore(history.undoQuery(), 'undo'));
    demo.button('Redo', () => restore(history.redoQuery(), 'redo'));
  },
} satisfies Example;
