import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F11',
  title: 'Remote CRUD with optimistic updates and rollback',
  expected:
    'Optimistic mode shows the change at once with a pending marker; failures roll back with an error and a Retry action. Pessimistic mode locks the item until the server answers.',
  controls: [
    choice('optimisticUpdates', 'Optimistic updates', 'on', ['on', 'off']),
    choice('failure', 'Failure rate', '0%', ['0%', '50%', '100%']),
    choice('pendingIndicator', 'Show pending spinner', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.optimistic = values.optimisticUpdates !== 'off';
    const rate = Number.parseInt(values.failure ?? '0', 10) / 100;
    const wait = async <T>(value: T): Promise<T> => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      if (Math.random() < rate) throw new Error('Server rejected the change');
      return value;
    };
    let next = 100;
    element.dataProvider = {
      load: () =>
        Promise.resolve({
          items: Array.from({ length: 6 }, (_, id) => ({
            id,
            name: `Task ${id + 1}`,
          })),
        }),
      insert: (item) => wait({ ...item, id: next++ }),
      update: (item) => wait(item),
      remove: () => wait(undefined),
    };
    element.editing = {
      editableFields: ['name'],
      pendingIndicator: values.pendingIndicator !== 'off',
    };
    element.addEventListener('war-save-error', () => log('save error'));
    element.addEventListener('war-item-saved', (event) =>
      log(`saved ${String((event as CustomEvent).detail.id)}`),
    );
    button('New task', () => element.addItem());
    button('Retry failed', () => element.retrySave());
  },
});
