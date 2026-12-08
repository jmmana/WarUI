import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let pending: { id: string; field: string; value: unknown } | undefined;\nconst e = mountEditDemo(target, {\n  commit: (id, field, value) => {\n    pending = { id, field, value };\n    e.log.add(`cellEditRequest row ${id} ${field} = ${String(value)}`);\n    return undefined;\n  },\n});\ne.demo.button('Edit first name', () => e.start('1', 'name'));\ne.demo.button('Accept request', () => {\n  if (pending) e.store.update(pending.id, { [pending.field]: pending.value });\n  pending = undefined;\n});\ne.demo.button('Reject request', () => {\n  if (pending) e.log.add('rejected: not allowed by the store');\n  pending = undefined;\n});";

export default {
  featureId: 'GRID-A14-F31',
  title: 'Controlled editing via edit requests',
  description:
    'In controlled edit mode the grid never mutates its own data on commit. It emits an edit-request event with row id, field, old and new value, and the application applies the change in its own store (Redux, signals, server) and passes new data back. The cell shows the edited value as pending until the new data arrives, or reverts if the app rejects it.',
  expectedBehavior:
    'Edits appear as pending, the log shows a request, then the value updates from the store; a rejection reverts the cell and shows the reason.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'controlled'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'cellEditRequest',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'pendingEditTimeout',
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
    let pending: { id: string; field: string; value: unknown } | undefined;
    const e = mountEditDemo(target, {
      commit: (id, field, value) => {
        pending = { id, field, value };
        e.log.add(`cellEditRequest row ${id} ${field} = ${String(value)}`);
        return undefined;
      },
    });
    e.demo.button('Edit first name', () => e.start('1', 'name'));
    e.demo.button('Accept request', () => {
      if (pending)
        e.store.update(pending.id, { [pending.field]: pending.value });
      pending = undefined;
    });
    e.demo.button('Reject request', () => {
      if (pending) e.log.add('rejected: not allowed by the store');
      pending = undefined;
    });
  },
} satisfies Example;
