import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let skip = false;\nconst { demo } = mountSelectDemo(target, {\n  keyboard: {\n    keyBindings: { j: 'down', k: 'up', PageDown: null },\n    onNavigate: (next) => (skip && next.col === 0 ? { row: next.row, col: 1 } : next),\n  },\n});\ndemo.toggle('Skip first column', false, (on) => (skip = on));";

export default {
  featureId: 'GRID-A11-F26',
  title: 'Custom key bindings and navigation hooks',
  description:
    "Lets applications remap, disable or extend the grid's keyboard shortcuts, and intercept navigation to customize the next focus target. A built-in help dialog lists the effective key map. This supports domain-specific workflows without forking the grid's keyboard logic.",
  expectedBehavior:
    'j and k move like arrows, PageDown is disabled and column 1 is skipped when the hook is on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'keyBindings',
      description: 'Remap or disable (null) any chord.',
    },
    {
      kind: 'Event',
      name: 'onNavigate',
      description: 'Override or cancel a move.',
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
    let skip = false;
    const { demo } = mountSelectDemo(target, {
      keyboard: {
        keyBindings: { j: 'down', k: 'up', PageDown: null },
        onNavigate: (next) =>
          skip && next.col === 0 ? { row: next.row, col: 1 } : next,
      },
    });
    demo.toggle('Skip first column', false, (on) => (skip = on));
  },
} satisfies Example;
