import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let tab: 'exit' | 'cells' | 'row' = 'cells';\nconst { demo } = mountSelectDemo(target, { keyboard: { tabBehaviour: () => tab } });\ndemo.select('Tab key', [['cells', 'Move between cells'], ['row', 'Stay in row'], ['exit', 'Leave the grid']], (value) => (tab = value as 'exit'));";

export default {
  featureId: 'GRID-A11-F13',
  title: 'Configurable Tab key behaviour',
  description:
    'Controls whether Tab leaves the grid (the ARIA default) or moves between cells, as in a spreadsheet. A third mode moves only between editable or interactive cells. Different apps need different conventions, and the choice is documented explicitly.',
  expectedBehavior:
    'Tab leaves the grid, walks every cell, or stops at the end of the row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'tabBehaviour',
      description: 'exit, cells or row.',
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
    let tab: 'exit' | 'cells' | 'row' = 'cells';
    const { demo } = mountSelectDemo(target, {
      keyboard: { tabBehaviour: () => tab },
    });
    demo.select(
      'Tab key',
      [
        ['cells', 'Move between cells'],
        ['row', 'Stay in row'],
        ['exit', 'Leave the grid'],
      ],
      (value) => (tab = value as 'exit'),
    );
  },
} satisfies Example;
