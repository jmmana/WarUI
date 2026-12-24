import type { WarDataView } from '@warlockcode/warui';
import { dataviewExample } from '../../lib/data-view-example.js';
import {
  createField,
  createPreview,
  createSelect,
  getEmployees,
  setTable,
} from '../../lib/data-view-state-demo.js';

const KEY = 'docs-demo-grid';
const NAME = `war-data-view-state:${KEY}`;

export default dataviewExample({
  id: 'DATA-A12-F03',
  title: 'Auto-Persist to Local Storage',
  expected:
    'Changes are written after the quiet time. Reload demo mounts a new list with the saved view from its first drawing. Clear removes the entry, and the next mount shows the defaults.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    const storage = createSelect(element, 'Storage', ['local', 'session']);
    const debounce = doc.createElement('input');
    Object.assign(debounce, { type: 'range', min: '0', max: '2000', step: '100', value: '300' });
    createField(element, 'Debounce (ms)', debounce);
    const preview = createPreview(element, 'Stored string');
    const show = () => {
      const store = storage.value === 'session' ? sessionStorage : localStorage;
      preview.textContent = store.getItem(NAME) ?? '(nothing stored)';
    };
    let view = element;
    const setUp = (target: WarDataView) => {
      target.stateOptions = {
        persistence: {
          key: KEY,
          storage: storage.value as 'local' | 'session',
          debounceMs: Number(debounce.value),
        },
      };
      setTable(target, getEmployees(20));
      target.addEventListener('war-state-persisted', show);
      target.addEventListener('war-persist-error', (event) =>
        log(JSON.stringify((event as CustomEvent).detail)),
      );
    };
    const remount = () => {
      const next = doc.createElement('war-data-view') as unknown as WarDataView;
      next.setAttribute('layout', 'table');
      setUp(next);
      view.replaceWith(next);
      view = next;
      show();
    };
    setUp(view);
    show();
    storage.addEventListener('change', remount);
    debounce.addEventListener('change', remount);
    button('Reload demo', remount);
    button('Clear saved state of the employee list', () => {
      void view.clearPersistedState().then(show);
    });
  },
});
