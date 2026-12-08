import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let rtl = false;\nlet at = (_: string) => {};\nconst { ids, demo } = mountSelectDemo(target, {\n  keyboard: {\n    getBounds: () => ({ rowCount: ids().length, colCount: 4, rtl }),\n    onMove: (cell) => at(`row ${cell.row + 1}, column ${cell.col + 1}`),\n  },\n});\nconst where = demo.output('Focused cell', 'Focus a cell');\nat = (text) => (where.textContent = text);\ndemo.toggle('Right to left', false, (on) => {\n  rtl = on;\n  demo.view.gridElement.dir = on ? 'rtl' : 'ltr';\n});";

export default {
  featureId: 'GRID-A11-F10',
  title: 'Arrow key cell navigation',
  description:
    'The arrow keys move the focus one cell at a time, with RTL-aware horizontal movement. The focused cell scrolls into view. Movement stops at the edges unless wrap is enabled. This is the core of keyboard grid usability.',
  expectedBehavior:
    'Arrows move one cell, following the reading direction, and the cell scrolls into view.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachGridKeyboard',
      description: 'Keyboard navigation over the rendered grid.',
    },
    { kind: 'Option', name: 'rtl', description: 'Mirrors left and right.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let rtl = false;
    let at = (_: string) => {};
    const { ids, demo } = mountSelectDemo(target, {
      keyboard: {
        getBounds: () => ({ rowCount: ids().length, colCount: 4, rtl }),
        onMove: (cell) => at(`row ${cell.row + 1}, column ${cell.col + 1}`),
      },
    });
    const where = demo.output('Focused cell', 'Focus a cell');
    at = (text) => (where.textContent = text);
    demo.toggle('Right to left', false, (on) => {
      rtl = on;
      demo.view.gridElement.dir = on ? 'rtl' : 'ltr';
    });
  },
} satisfies Example;
