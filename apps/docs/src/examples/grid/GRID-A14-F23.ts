import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nlet soft = true;\ne.demo.toggle('Soft delete', true, (on) => (soft = on));\ne.demo.button('Delete focused row', () => e.log.add(`deleted ${e.store.remove([e.active().id], { soft }).join()}`));\ne.demo.button('Undo delete', () => e.store.undo());";

export default {
  featureId: 'GRID-A14-F23',
  title: 'Row Delete',
  description:
    'Deletes one or more rows with optional confirmation, soft-delete marking and undo. Deleting by mistake is costly, so the safeguards can be configured.',
  expectedBehavior:
    'With soft delete, rows show a strikethrough style and become read-only until the changes are saved. Undo restores them. Immediate delete removes the rows, and Undo is available until the timeout ends.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'deleteRows(rowIds)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'deleteKey',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'confirmDelete(fn)',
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
    const e = mountEditDemo(target);
    let soft = true;
    e.demo.toggle('Soft delete', true, (on) => (soft = on));
    e.demo.button('Delete focused row', () =>
      e.log.add(`deleted ${e.store.remove([e.active().id], { soft }).join()}`),
    );
    e.demo.button('Undo delete', () => e.store.undo());
  },
} satisfies Example;
