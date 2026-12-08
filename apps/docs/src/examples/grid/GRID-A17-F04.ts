import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const { kit, demo } = mountTreeDemo(target, { tree: { defaultExpandedLevel: 1 } });\n    const log = demo.log('Tree events');\n    let locked = false;\n    kit.on('rowExpanding', (event) => {\n      if (locked && event.rowId === 'd1') event.preventDefault();\n    });\n    kit.on('rowExpanded', (e) => log.add(`expanded ${e.rowId} (level ${e.level}, ${e.source})`));\n    kit.on('rowCollapsed', (e) => log.add(`collapsed ${e.rowId} (level ${e.level}, ${e.source})`));\n    demo.button('Expand all', () => kit.expandAll());\n    demo.button('Collapse all', () => kit.collapseAll());\n    demo.button('Expand to level 2', () => kit.expandToLevel(2));\n    demo.button('Open team 2.3', () => kit.expandRow('d1t2'));\n    demo.toggle('Block Sales', false, (on) => (locked = on));";

export default {
  featureId: 'GRID-A17-F04',
  title: 'Expand and collapse API with events',
  description:
    'Provides programmatic control over expansion: expand or collapse a node, expand all, collapse all, and expand to a given depth. It also emits before/after events, and the before event can cancel the change. Applications use this to drive toolbars and deep links.',
  expectedBehavior:
    'Expand or collapse from code, listen to the events and block the Sales department from opening.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'expandRow',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'collapseRow',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'toggleRow',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'expandAll',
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
    const { kit, demo } = mountTreeDemo(target, {
      tree: { defaultExpandedLevel: 1 },
    });
    const log = demo.log('Tree events');
    let locked = false;
    kit.on('rowExpanding', (event) => {
      if (locked && event.rowId === 'd1') event.preventDefault();
    });
    kit.on('rowExpanded', (e) =>
      log.add(`expanded ${e.rowId} (level ${e.level}, ${e.source})`),
    );
    kit.on('rowCollapsed', (e) =>
      log.add(`collapsed ${e.rowId} (level ${e.level}, ${e.source})`),
    );
    demo.button('Expand all', () => kit.expandAll());
    demo.button('Collapse all', () => kit.collapseAll());
    demo.button('Expand to level 2', () => kit.expandToLevel(2));
    demo.button('Open team 2.3', () => kit.expandRow('d1t2'));
    demo.toggle('Block Sales', false, (on) => (locked = on));
  },
} satisfies Example;
