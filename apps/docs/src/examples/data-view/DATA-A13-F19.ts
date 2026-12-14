import { dataviewExample } from '../../lib/data-view-example.js';
import { checkSizeBudget } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F19',
  title: 'Bundle-Size Budget',
  expected:
    'A manifest lists a byte budget per entry and the size of each plugin. checkSizeBudget reports entries over budget or missing, the check CI runs.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    const items = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Product ${id}`,
      qty: (id * 7) % 11,
    }));
    const host = document.createElement('div');
    element.after(host);
    const manifest = {
      schema: 1 as const,
      entries: {
        core: { budget: 1000, plugins: { sort: { bytes: 300 } } },
        react: { budget: 500 },
      },
    };
    button('Check sizes', () =>
      log(JSON.stringify(checkSizeBudget(manifest, { core: 900, react: 650 }))),
    );
  },
});
