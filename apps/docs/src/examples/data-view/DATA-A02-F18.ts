import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F18',
  title: 'Persisted layout preference',
  expected:
    'With persistence on, the chosen layout is stored locally under a namespaced key and restored on the next mount; nothing is sent to a server.',
  controls: [check('persist', 'Persist layout', true)],
  attributes: (values) => [
    ['layout-switcher', true],
    ['persist-key', 'docs-demo'],
    ...(values.persist === false ? [] : ([['persist-layout', true]] as const)),
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.layoutSwitcher = true;
    element.layoutModes = ['list', 'grid', 'compact'];
    element.persistKey = 'docs-demo';
    element.persistLayout = values.persist !== false;
    element.data = products(9);
  },
});
