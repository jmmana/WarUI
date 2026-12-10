import { expandPaste } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { expandPaste } from '@warlockcode/warui-core';\n\nconst cells = expandPaste(block, { rows: 2, columns: 4 }, 'tile');";

export default {
  featureId: 'GRID-A12-F38',
  title: 'Paste with dimensional expansion',
  description:
    'A small block repeats over a larger selection, or the target grows.',
  expectedBehavior: 'Tile fills the selection; expand pads to the target size.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'expandPaste',
      description:
        'A small block repeats over a larger selection, or the target grows.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(20),
      height: 240,
    });
    const out = demo.code('Result');
    const add = (label: string, run: () => string) =>
      demo.button(label, () => (out.textContent = `${label}: ${run()}`));
    for (const mode of ['tile', 'expand'] as const)
      add(mode, () =>
        JSON.stringify(
          expandPaste([['a', 'b']], { rows: 2, columns: 4 }, mode),
        ),
      );
  },
} satisfies Example;
