import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let at = (_: string) => {};\nconst { demo } = mountSelectDemo(target, { keyboard: { onMove: (cell) => at(`row ${cell.row + 1}, column ${cell.col + 1}`) } });\nconst where = demo.output('Focused cell', 'Press Home, End, Ctrl+Home or Ctrl+End');\nat = (text) => (where.textContent = text);";

export default {
  featureId: 'GRID-A11-F11',
  title: 'Home/End and Ctrl+Home/Ctrl+End',
  description:
    'Home and End move the focus to the first or last cell of the current row. Ctrl+Home and Ctrl+End jump to the first cell of the first row or the last cell of the last row. Long tables need these large jumps to stay efficient.',
  expectedBehavior:
    'Home and End jump within the row; Ctrl+Home and Ctrl+End jump to the first and last cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'moveCell',
      description: 'Computes rowStart, rowEnd, gridStart and gridEnd.',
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
    let at = (_: string) => {};
    const { demo } = mountSelectDemo(target, {
      keyboard: {
        onMove: (cell) => at(`row ${cell.row + 1}, column ${cell.col + 1}`),
      },
    });
    const where = demo.output(
      'Focused cell',
      'Press Home, End, Ctrl+Home or Ctrl+End',
    );
    at = (text) => (where.textContent = text);
  },
} satisfies Example;
