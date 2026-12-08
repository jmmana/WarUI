import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  groups: true,\n  columns: layoutColumns({\n    name: { group: 'Person' }, age: { group: 'Person' },\n    email: { group: 'Contact' }, phone: { group: 'Contact' },\n  }),\n});\nc.demo.button('Move Contact left', () => c.layout.moveGroup('Contact', -1));\nc.demo.button('Move Contact right', () => c.layout.moveGroup('Contact', 1));\nc.demo.button('Widen Person group', () => {\n  const span = c.layout.groupSpans().find((s) => s.group === 'Person');\n  if (span) c.layout.resizeGroup('Person', span.width + 80);\n});";

export default {
  featureId: 'GRID-A08-F17',
  title: 'Group-Aware Reordering and Resizing',
  description:
    'This feature defines how moves and resizes interact with header groups. Groups can be marked as kept together so their children cannot be dragged out. Resizing a group header distributes the width change across its children.',
  expectedBehavior:
    "Dragging a group header moves all its children as a block. For a keepTogether group, its children can reorder only among themselves, and drop indicators outside the group are suppressed. Dragging a group's edge distributes the width delta across its children according to the selected mode, respecting each child's limits.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnGroupDef.keepTogether',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnGroupDef.resizable',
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
      groups: true,
      columns: layoutColumns({
        name: { group: 'Person' },
        age: { group: 'Person' },
        email: { group: 'Contact' },
        phone: { group: 'Contact' },
      }),
    });
    c.demo.button('Move Contact left', () => c.layout.moveGroup('Contact', -1));
    c.demo.button('Move Contact right', () => c.layout.moveGroup('Contact', 1));
    c.demo.button('Widen Person group', () => {
      const span = c.layout.groupSpans().find((s) => s.group === 'Person');
      if (span) c.layout.resizeGroup('Person', span.width + 80);
    });
  },
} satisfies Example;
