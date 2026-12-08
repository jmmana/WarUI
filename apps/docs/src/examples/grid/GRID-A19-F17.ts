import { animateRowMoves } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "let rows = pageRows.slice(0, 12);\nconst { demo } = mountPageDemo(target, { view: { getRows: () => rows } });\nconst moved = demo.output('Rows animated', '0');\ndemo.button('Shuffle', () => {\n  rows = [...rows].sort(() => Math.random() - 0.5);\n  moved.textContent = String(animateRowMoves(demo.view.gridElement, () => demo.refresh()));\n});";

export default {
  featureId: 'GRID-A19-F17',
  title: 'Row animation respecting reduced motion',
  description:
    'Animates row position and height changes when rows are sorted, filtered, inserted or removed, so users can follow what moved. Motion is disabled or reduced automatically when the user prefers reduced motion.',
  expectedBehavior:
    'Shuffling slides the rows to their new places; with reduced motion they jump.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'animateRowMoves',
      description: 'Slides moved rows',
    },
    {
      kind: 'Option',
      name: 'does nothing with reduced motion.',
      description: '',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let rows = pageRows.slice(0, 12);
    const { demo } = mountPageDemo(target, { view: { getRows: () => rows } });
    const moved = demo.output('Rows animated', '0');
    demo.button('Shuffle', () => {
      rows = [...rows].sort(() => Math.random() - 0.5);
      moved.textContent = String(
        animateRowMoves(demo.view.gridElement, () => demo.refresh()),
      );
    });
  },
} satisfies Example;
