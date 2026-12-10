import type { Example } from '../../lib/examples.js';
import {
  collapsePane,
  dragSplitter,
  shouldAutoCollapse,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { collapsePane, dragSplitter, shouldAutoCollapse, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const rule = { collapsible: true, collapseThreshold: 0.08 };\n  return [-0.2, -0.26, -0.29].map((delta) => {\n    const dragged = dragSplitter([0.3, 0.7], 0, delta);\n    const collapse = shouldAutoCollapse(dragged[0] as number, rule);\n    return { delta, dragged, collapse, result: collapse ? collapsePane(dragged, 0).sizes : dragged };\n  });\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const rule = { collapsible: true, collapseThreshold: 0.08 };
  return [-0.2, -0.26, -0.29].map((delta) => {
    const dragged = dragSplitter([0.3, 0.7], 0, delta);
    const collapse = shouldAutoCollapse(dragged[0] as number, rule);
    return {
      delta,
      dragged,
      collapse,
      result: collapse ? collapsePane(dragged, 0).sizes : dragged,
    };
  });
}

export default {
  featureId: 'DOCK-A02-F12',
  title: 'Auto-collapse below a drag threshold',
  description:
    'Dragging a collapsible pane below its threshold collapses it instead of leaving a sliver.',
  expectedBehavior:
    'Run checks several drag results against a 0.08 threshold and collapses the ones below it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'shouldAutoCollapse',
      type: '(size, constraint) => boolean',
      description:
        'True when size is below collapseThreshold of a collapsible pane.',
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
