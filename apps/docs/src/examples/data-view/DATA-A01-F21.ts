import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F21',
  title: 'Optimistic updates with rollback',
  expected:
    'An edit applies instantly with a pending marker. Success swaps in the server item; failure reverts the row and reports the rollback.',
  controls: [
    check('optimistic', 'Optimistic', true),
    choice('outcome', 'Mock outcome', 'success', [
      'success',
      'failure',
      'conflict',
    ]),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.optimistic = values.optimistic === true;
    element.itemTemplate = (item) =>
      `${item.name as string}${element.pendingMutations.includes(item.id as number) ? ' (pending)' : ''}` as never;
    const server = async (item: Record<string, unknown>) => {
      await wait(1500, new AbortController().signal);
      if (values.outcome === 'failure') throw new Error('Server error');
      if (values.outcome === 'conflict')
        throw Object.assign(new Error('Conflict'), { status: 409 });
      return { ...item, savedAt: 'server' };
    };
    element.dataProvider = {
      load: () => Promise.resolve(products(5)),
      update: server,
      insert: server,
      remove: async () => {
        await server({});
      },
    };
    element.onMutationPending = (m) => log(`Pending ${m.kind} ${m.keys}`);
    element.onMutationCommit = (m) => log(`Committed ${m.kind} ${m.keys}`);
    element.onMutationRollback = (m) =>
      log(`Rolled back ${m.kind} ${m.keys}: ${m.error?.message}`);
    button('Edit row 1', () => {
      void element.updateItems({ id: 1, name: 'Edited' });
    });
    button('Two rapid edits', () => {
      void element.updateItems({ id: 2, name: 'First' });
      void element.updateItems({ id: 2, name: 'Second' });
    });
    button('Delete row 3', () => {
      void element.removeItems(3);
    });
  },
});
