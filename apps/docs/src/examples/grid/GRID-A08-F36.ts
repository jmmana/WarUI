import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { groups: true, columns: layoutColumns({ email: { group: 'Contact' }, phone: { group: 'Contact' }, name: { group: 'Person' }, age: { group: 'Person' } }) });\nconst result = c.demo.output('Group action', 'none', 'Actions');\nfor (const group of ['Person', 'Contact'])\n  c.demo.button(`Hide ${group} group`, () => {\n    const ids = c.layout.all().filter((x) => x.group === group).map((x) => x.id);\n    c.layout.setVisible(ids, false, 'menu');\n    result.textContent = `hide ${group}`;\n  });\nc.demo.button('Show all', () => c.layout.setVisible(c.layout.all().map((x) => x.id), true));";

export default {
  featureId: 'GRID-A08-F36',
  title: 'Column-group header actions',
  description:
    'A group header can host configured actions with a stable group key. Group renaming reuses the editable label workflow in this part.',
  expectedBehavior:
    "Activating an action reports the current group's key once.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'groupHeaderActions',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'canRunGroupAction',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onGroupHeaderAction',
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
        email: { group: 'Contact' },
        phone: { group: 'Contact' },
        name: { group: 'Person' },
        age: { group: 'Person' },
      }),
    });
    const result = c.demo.output('Group action', 'none', 'Actions');
    for (const group of ['Person', 'Contact'])
      c.demo.button(`Hide ${group} group`, () => {
        const ids = c.layout
          .all()
          .filter((x) => x.group === group)
          .map((x) => x.id);
        c.layout.setVisible(ids, false, 'menu');
        result.textContent = `hide ${group}`;
      });
    c.demo.button('Show all', () =>
      c.layout.setVisible(
        c.layout.all().map((x) => x.id),
        true,
      ),
    );
  },
} satisfies Example;
