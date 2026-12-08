import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns({ id: { lockPosition: 'left' } }) });\nconst said = c.demo.output('Announcement', 'Focus a header and press Ctrl+Shift+Arrow', 'Keyboard');\nc.headerKeys((id, event) => {\n  if (!event.ctrlKey || !event.shiftKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return false;\n  if (c.layout.keyboardMove(id, event.key)) {\n    const order = c.layout.visible().map((x) => x.id);\n    said.textContent = `${c.layout.get(id).header} moved to position ${order.indexOf(id) + 1} of ${order.length}`;\n  } else said.textContent = 'That move is not allowed';\n  return true;\n});";

export default {
  featureId: 'GRID-A08-F09',
  title: 'Keyboard Column Reordering',
  description:
    'Users can move the focused column left or right with keyboard shortcuts. Each move is announced. This gives full parity with drag reordering for keyboard and assistive-technology users.',
  expectedBehavior:
    "Ctrl+Shift+ArrowLeft or ArrowRight swaps the focused column with its neighbour. Focus follows the moved header. The announcement reads 'Region moved to position 3 of 10'. The column cannot cross a pinned or locked boundary unless pinning rules allow it.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.keyboardMoveBindings',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Event',
      name: 'event:columnMoved',
      description: 'Specified surface; shown here with the headless kit.',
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
    const c = mountColumnDemo(target, {
      columns: layoutColumns({ id: { lockPosition: 'left' } }),
    });
    const said = c.demo.output(
      'Announcement',
      'Focus a header and press Ctrl+Shift+Arrow',
      'Keyboard',
    );
    c.headerKeys((id, event) => {
      if (
        !event.ctrlKey ||
        !event.shiftKey ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      )
        return false;
      if (c.layout.keyboardMove(id, event.key)) {
        const order = c.layout.visible().map((x) => x.id);
        said.textContent = `${c.layout.get(id).header} moved to position ${order.indexOf(id) + 1} of ${order.length}`;
      } else said.textContent = 'That move is not allowed';
      return true;
    });
  },
} satisfies Example;
