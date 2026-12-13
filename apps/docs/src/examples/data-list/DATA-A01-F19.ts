import { check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F19',
  title: 'Optimistic updates with rollback',
  expected:
    'Actions apply instantly with a pending marker. On success the temporary key is replaced by the server id. On failure the change rolls back to the previous state and mutationSettled reports rolledBack.',
  controls: [
    {
      name: 'latency',
      label: 'Server latency (ms)',
      type: 'number',
      default: 800,
    },
    check('fail', 'Server fails', false),
    check('pending', 'Show pending indicator', true),
  ],
  setup(list, values, log, button) {
    list.itemKey = 'id';
    list.textField = 'text';
    list.pendingTemplate = values.pending ? ' (saving)' : '';
    list.items = Array.from({ length: 8 }, (_, id) => ({
      id,
      text: `Comment ${id + 1}`,
    }));
    let next = 100;
    const server = <T>(result: T) =>
      new Promise<T>((resolve, reject) =>
        setTimeout(
          () =>
            values.fail ? reject(new Error('Server error')) : resolve(result),
          Number(values.latency),
        ),
      );
    list.addEventListener('mutationSettled', (event) => {
      const detail = (event as CustomEvent<{ status: string; type: string }>)
        .detail;
      log(`${detail.type}: ${detail.status}`);
    });
    button('Add comment', () => {
      const id = next++;
      void list.mutate({
        type: 'add',
        key: `tmp-${id}`,
        item: { id: `tmp-${id}`, text: `New comment ${id}` },
        commit: () => server({ id, text: `New comment ${id}` }),
      });
    });
    button('Edit first', () => {
      const first = list.items[0] as { id: number; text: string } | undefined;
      if (first)
        void list.mutate({
          type: 'update',
          key: first.id,
          item: { ...first, text: `${first.text} (edited)` },
          commit: () => server(undefined),
        });
    });
    button('Delete last', () => {
      const last = list.items.at(-1) as { id: number } | undefined;
      if (last)
        void list.mutate({
          type: 'remove',
          key: last.id,
          commit: () => server(undefined),
        });
    });
  },
});
