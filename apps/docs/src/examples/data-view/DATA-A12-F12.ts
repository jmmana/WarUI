import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F12',
  title: 'Custom State Store Adapter',
  expected:
    'A custom adapter with load, save and remove stores the state. Failures raise war-persist-error and the view keeps working. block marks aria-busy while loading.',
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
        key: 'demo-f12',
        loadingBehavior: 'block',
        storage: {
          load: (key) => JSON.parse(sessionStorage.getItem(key) ?? 'null'),
          save: (key, state) =>
            sessionStorage.setItem(key, JSON.stringify(state)),
          remove: (key) => sessionStorage.removeItem(key),
        },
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
