import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F03',
  title: 'Auto-Persist to Local Storage',
  expected:
    'Changes save to localStorage after the debounce and restore on load. clearPersistedState removes them. war-state-persisted and war-persist-error report outcomes.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.stateOptions = {
      persistence: { key: 'demo-f03', debounceMs: 100 },
    };
    element.addEventListener('war-state-persisted', () => log('persisted'));
    element.addEventListener('war-persist-error', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Select rows 1 and 2', () => (element.selectedKeys = [1, 2]));
    button('Clear persisted', () => void element.clearPersistedState());
  },
});
