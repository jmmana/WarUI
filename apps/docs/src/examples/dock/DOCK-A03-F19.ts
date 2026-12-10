import type { Example } from '../../lib/examples.js';
import { createMruSwitcher, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createMruSwitcher, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const switcher = createMruSwitcher(['a', 'b', 'c', 'd']);\n  const steps = [switcher.next(), switcher.next(), switcher.prev()];\n  const committed = switcher.commit();\n  return { steps, committed, order: switcher.order() };\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const switcher = createMruSwitcher(['a', 'b', 'c', 'd']);
  const steps = [switcher.next(), switcher.next(), switcher.prev()];
  const committed = switcher.commit();
  return { steps, committed, order: switcher.order() };
}

export default {
  featureId: 'DOCK-A03-F19',
  title: 'Most-Recently-Used Tab Switcher',
  description:
    'A Ctrl+Tab style switcher cycles through tabs in most-recently-used order and commits the selection.',
  expectedBehavior:
    'Run cycles forward twice, back once and commits; the MRU order is updated.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createMruSwitcher',
      type: '(initialOrder) => MruSwitcher',
      description: 'next, prev, commit, cancel, order.',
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
