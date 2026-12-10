import type { Example } from '../../lib/examples.js';
import { dragSplitter, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { dragSplitter, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  return {\n    fixedLeft: dragSplitter([0.2, 0.8], 0, 0.1, [{ fixed: true }, {}]),\n    notResizable: dragSplitter([0.2, 0.8], 0, 0.1, [{}, { resizable: false }]),\n    normal: dragSplitter([0.2, 0.8], 0, 0.1),\n  };\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  return {
    fixedLeft: dragSplitter([0.2, 0.8], 0, 0.1, [{ fixed: true }, {}]),
    notResizable: dragSplitter([0.2, 0.8], 0, 0.1, [{}, { resizable: false }]),
    normal: dragSplitter([0.2, 0.8], 0, 0.1),
  };
}

export default {
  featureId: 'DOCK-A02-F07',
  title: 'Fixed-size and non-resizable panes',
  description:
    'Fixed panes keep their size; splitters next to them do not move.',
  expectedBehavior:
    'Run drags the splitter next to a fixed pane and a normal one; only the normal one changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'fixed',
      type: 'boolean',
      description: 'Pane never changes size when dragging.',
    },
    {
      kind: 'Property',
      name: 'resizable',
      type: 'boolean',
      description: 'Set false to lock the pane.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    lab(target, { input: initial, run });
  },
} satisfies Example;
