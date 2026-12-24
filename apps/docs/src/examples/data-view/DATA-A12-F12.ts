import { dataviewExample } from '../../lib/data-view-example.js';
import { createField, createPreview, createSelect, getEmployees, setTable } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F12',
  title: 'Custom State Store Adapter',
  expected:
    'A mock server keeps the view. In block mode a loading skeleton shows until it answers; otherwise the defaults show first and the saved view applies after, never over what you changed meanwhile. A failure raises war-persist-error and the view stays as it is.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    setTable(element, getEmployees(12));
    const range = (label: string, max: number, value: number) => {
      const input = doc.createElement('input');
      Object.assign(input, { type: 'range', min: '0', max: String(max), step: '10', value: String(value) });
      createField(element, label, input);
      return input;
    };
    const latency = range('Latency (ms)', 3000, 500);
    const failures = range('Failure rate (%)', 100, 0);
    const behaviour = createSelect(element, 'Loading behavior', ['defaults-then-apply', 'block']);
    const requests = createPreview(element, 'Request log');
    const answer = <T>(name: string, run: () => T) =>
      new Promise<T>((resolve, reject) =>
        setTimeout(() => {
          const failed = Math.random() * 100 < Number(failures.value);
          requests.textContent += `${name} ${failed ? 'failed' : 'ok'}\n`;
          if (failed) reject(new Error(`${name}: the server said no`));
          else resolve(run());
        }, Number(latency.value)),
      );
    const connect = (view: typeof element) => {
      view.stateOptions = {
        persistence: {
          key: 'demo-f12',
          loadingBehavior: behaviour.value as 'block' | 'defaults-then-apply',
          loadTimeoutMs: 5000,
          storage: {
            load: (key) => answer('load', () => JSON.parse(sessionStorage.getItem(key) ?? 'null') as unknown),
            save: (key, state) => answer('save', () => sessionStorage.setItem(key, JSON.stringify(state))),
            remove: (key) => answer('remove', () => sessionStorage.removeItem(key)),
          },
        },
      };
      view.addEventListener('war-persist-error', (event) =>
        log(JSON.stringify((event as CustomEvent).detail)),
      );
    };
    connect(element);
    // A view asks its store once, so loading again takes a new one.
    button('Load the view again', () => {
      const view = element.cloneNode() as typeof element;
      setTable(view, element.data as Record<string, unknown>[]);
      connect(view);
      element.replaceWith(view);
      element = view;
    });
  },
});
