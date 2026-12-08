import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  groups: true,\n  columns: layoutColumns({\n    name: { group: 'Person' }, age: { group: 'Person' }, gender: { group: 'Person' },\n    email: { group: 'Contact' }, phone: { group: 'Contact' }, address: { group: 'Contact' },\n  }),\n});\nconst column = c.picker('Column');\nc.demo.button('Widen column', () => c.layout.resize(column.value, c.layout.get(column.value).width + 40));";

export default {
  featureId: 'GRID-A08-F15',
  title: 'Multi-Level Grouped Headers',
  description:
    "Column definitions can be nested to create header groups that span multiple levels. Related columns sit together visually under a shared label, such as 'Q1 > Jan, Feb, Mar'.",
  expectedBehavior:
    "Group headers span exactly the width of their visible children. Ungrouped columns either span all header rows or show padded empty group cells, depending on the toggle. Resizing a child updates the group's width.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.children',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnGroupDef.groupId',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnGroupDef.headerName',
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
        gender: { group: 'Person' },
        email: { group: 'Contact' },
        phone: { group: 'Contact' },
        address: { group: 'Contact' },
      }),
    });
    const column = c.picker('Column');
    c.demo.button('Widen column', () =>
      c.layout.resize(column.value, c.layout.get(column.value).width + 40),
    );
  },
} satisfies Example;
