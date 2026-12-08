import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  'let extend = (_row: number) => {};\nconst { selection, ids } = mountSelectDemo(target, {\n  keyboard: { onMove: (cell, _from, event) => event.shiftKey && extend(cell.row) },\n});\nextend = (row) => {\n  const id = ids()[row];\n  if (id) selection.extendTo(id, ids());\n};';

export default {
  featureId: 'GRID-A11-F14',
  title: 'Keyboard-driven row selection',
  description:
    'Lets users select rows with the keyboard alone. Space toggles the focused row, Shift+Arrow extends the selection from the anchor, Ctrl+A selects all within scope, and Escape optionally clears. This gives full keyboard parity with mouse selection.',
  expectedBehavior:
    'Space toggles the row, Shift+Arrow extends, Ctrl+A selects everything.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onAction',
      description: 'toggleRow (Space) and selectAll (Ctrl+A).',
    },
    { kind: 'Method', name: 'extendTo', description: 'Range from the anchor.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let extend = (_row: number) => {};
    const { selection, ids } = mountSelectDemo(target, {
      keyboard: {
        onMove: (cell, _from, event) => event.shiftKey && extend(cell.row),
      },
    });
    extend = (row) => {
      const id = ids()[row];
      if (id) selection.extendTo(id, ids());
    };
  },
} satisfies Example;
