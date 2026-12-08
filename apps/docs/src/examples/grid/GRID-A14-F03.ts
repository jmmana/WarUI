import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let enter: 'down' | 'right' | 'none' = 'down';\nlet keep = false;\nconst e = mountEditDemo(target, { enter: () => enter, keepEditing: () => keep });\ne.demo.select('Enter moves', [['down', 'Down'], ['right', 'Right'], ['none', 'Nowhere']], (v) => (enter = v as 'down'));\ne.demo.toggle('Keep editing on navigate', false, (on) => (keep = on));";

export default {
  featureId: 'GRID-A14-F03',
  title: 'Keyboard Navigation While Editing',
  description:
    'Defines where focus goes after a commit. Enter moves down, Shift+Enter moves up, Tab moves to the next editable cell and Shift+Tab moves to the previous one. Fast entry depends on moving between cells without the mouse.',
  expectedBehavior:
    "After a commit, focus moves according to the settings. With 'keep editing' on, the next cell opens its editor automatically. Tab skips read-only cells in 'editableOnly' mode and wraps to the next row at the end of a row.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "enterNavigation: 'down'|'right'|'none'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "tabNavigation: 'editableOnly'|'all'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'keepEditingOnNavigate',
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
    let enter: 'down' | 'right' | 'none' = 'down';
    let keep = false;
    const e = mountEditDemo(target, {
      enter: () => enter,
      keepEditing: () => keep,
    });
    e.demo.select(
      'Enter moves',
      [
        ['down', 'Down'],
        ['right', 'Right'],
        ['none', 'Nowhere'],
      ],
      (v) => (enter = v as 'down'),
    );
    e.demo.toggle('Keep editing on navigate', false, (on) => (keep = on));
  },
} satisfies Example;
