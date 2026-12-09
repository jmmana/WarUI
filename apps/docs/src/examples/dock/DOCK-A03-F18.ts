import type { Example } from '../../lib/examples.js';
import {
  createActivationHistory,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createActivationHistory, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const history = createActivationHistory({ limit: 10 });\n  ['a', 'c', 'b', 'd', 'b'].forEach((id) => history.activate(id));\n  const open = ['a', 'b', 'c', 'd'];\n  return {\n    entries: history.entries(),\n    afterClosingB: history.nextAfterClose('b', open),\n    adjacent: history.nextAfterClose('b', open, 'adjacent'),\n  };\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const history = createActivationHistory({ limit: 10 });
  ['a', 'c', 'b', 'd', 'b'].forEach((id) => history.activate(id));
  const open = ['a', 'b', 'c', 'd'];
  return {
    entries: history.entries(),
    afterClosingB: history.nextAfterClose('b', open),
    adjacent: history.nextAfterClose('b', open, 'adjacent'),
  };
}

export default {
  featureId: 'DOCK-A03-F18',
  title: 'Sticky Active-Tab History',
  description:
    'When the active tab closes, the previously used tab is activated, not just a neighbour.',
  expectedBehavior:
    'Run activates tabs in order and closes the active one with history and adjacent policies.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createActivationHistory',
      type: '(options?) => ActivationHistory',
      description: 'Options: limit.',
    },
    {
      kind: 'Method',
      name: 'nextAfterClose',
      type: '(closedId, openIds, mode?) => string | null',
      description: 'history or adjacent.',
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
