import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  columns: layoutColumns({ id: { lockPosition: 'left', lockVisible: true, lockPinned: true, resizable: false } }),\n});\nconst column = c.picker('Column');\nconst result = c.demo.output('Lock result', '', 'Locks');\nconst say = (ok: boolean) => (result.textContent = ok ? 'Done' : 'Refused by a lock');\nc.demo.button('Move right', () => say(c.layout.move(column.value, c.layout.all().findIndex((x) => x.id === column.value) + 1, 'pointer')));\nc.demo.button('Hide', () => say(c.layout.setVisible([column.value], false, 'chooser').length > 0));\nc.demo.button('Pin right', () => say(c.layout.pin(column.value, 'right', 'menu')));";

export default {
  featureId: 'GRID-A08-F20',
  title: 'Locked Columns',
  description:
    'Individual columns can be locked against moving, hiding, pinning changes or resizing. Essential columns, such as row selectors or IDs, then stay in place no matter what the user does.',
  expectedBehavior:
    'Locked columns show a lock indicator on hover. Other columns cannot be dropped past a lockPosition column. The chooser, menu and API respect the locks. Locks restrict user interactions by default. API calls bypass the locks only when force:true is passed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columnDef.lockPosition ('left'|'right'|true)",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnDef.lockVisible',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnDef.lockPinned',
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
      columns: layoutColumns({
        id: {
          lockPosition: 'left',
          lockVisible: true,
          lockPinned: true,
          resizable: false,
        },
      }),
    });
    const column = c.picker('Column');
    const result = c.demo.output('Lock result', '', 'Locks');
    const say = (ok: boolean) =>
      (result.textContent = ok ? 'Done' : 'Refused by a lock');
    c.demo.button('Move right', () =>
      say(
        c.layout.move(
          column.value,
          c.layout.all().findIndex((x) => x.id === column.value) + 1,
          'pointer',
        ),
      ),
    );
    c.demo.button('Hide', () =>
      say(c.layout.setVisible([column.value], false, 'chooser').length > 0),
    );
    c.demo.button('Pin right', () =>
      say(c.layout.pin(column.value, 'right', 'menu')),
    );
  },
} satisfies Example;
