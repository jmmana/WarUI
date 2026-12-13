import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F14',
  title: 'State Versioning and Migration',
  expected:
    'A stored version that differs runs migrate and fires war-state-migrated. Without migrate, onIncompatible reset drops the stored state.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.stateOptions = {
      persistence: {
        key: 'demo-f14',
        version: 2,
        migrate: (old) => old as never,
      },
    };
    element.addEventListener('war-state-persisted', () => log('persisted'));
    element.addEventListener('war-persist-error', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Select rows 1 and 2', () => (element.selectedKeys = [1, 2]));
    button('Clear persisted', () => void element.clearPersistedState());
  },
});
