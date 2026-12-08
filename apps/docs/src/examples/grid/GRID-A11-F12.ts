import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let step = 10;\nlet at = (_: string) => {};\nconst { ids, demo } = mountSelectDemo(target, {\n  keyboard: {\n    getBounds: () => ({ rowCount: ids().length, colCount: 4, pageSize: step }),\n    onMove: (cell) => at(`row ${cell.row + 1}`),\n  },\n});\nconst where = demo.output('Focused row', 'Focus a cell');\nat = (text) => (where.textContent = text);\ndemo.select('Page step', [['10', '10 rows'], ['25', '25 rows']], (value) => (step = Number(value)));";

export default {
  featureId: 'GRID-A11-F12',
  title: 'PageUp/PageDown navigation',
  description:
    'PageUp and PageDown move the focus by one viewport of rows while keeping the column. Optionally, they can change the grid page when pagination is active. This gives a middle-sized jump between arrow keys and Ctrl+Home/End.',
  expectedBehavior:
    'PageDown and PageUp move by the chosen number of rows and keep the column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pageSize',
      description: 'Rows moved by PageUp and PageDown.',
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
    let step = 10;
    let at = (_: string) => {};
    const { ids, demo } = mountSelectDemo(target, {
      keyboard: {
        getBounds: () => ({
          rowCount: ids().length,
          colCount: 4,
          pageSize: step,
        }),
        onMove: (cell) => at(`row ${cell.row + 1}`),
      },
    });
    const where = demo.output('Focused row', 'Focus a cell');
    at = (text) => (where.textContent = text);
    demo.select(
      'Page step',
      [
        ['10', '10 rows'],
        ['25', '25 rows'],
      ],
      (value) => (step = Number(value)),
    );
  },
} satisfies Example;
