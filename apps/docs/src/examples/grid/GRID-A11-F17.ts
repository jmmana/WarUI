import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let at = (_: string) => {};\nconst { demo } = mountSelectDemo(target, {\n  keyboard: { onMove: (cell) => at(cell.row < 0 ? 'header' : `row ${cell.row + 1}`) },\n});\nconst where = demo.output('Focus', 'Focus a cell and press ArrowUp');\nat = (text) => (where.textContent = text);";

export default {
  featureId: 'GRID-A11-F17',
  title: 'Header and filter row keyboard navigation',
  description:
    'Includes header cells, and an optional filter row, in the arrow-key navigation space. Users can sort with Enter, open column menus with a shortcut, and move into filter inputs. Headers are part of the grid structure, so they must be reachable without a mouse.',
  expectedBehavior:
    'ArrowUp from the first row reaches the header, where Enter sorts and arrows move.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'minRow',
      description: '-1 includes the header row in arrow navigation.',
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
        onMove: (cell) => at(cell.row < 0 ? 'header' : `row ${cell.row + 1}`),
      },
    });
    const where = demo.output('Focus', 'Focus a cell and press ArrowUp');
    at = (text) => (where.textContent = text);
  },
} satisfies Example;
