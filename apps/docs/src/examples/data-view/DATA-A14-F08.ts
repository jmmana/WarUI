import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';
import { highlightTestIds } from '../../lib/data-view-test-ids.js';

export default dataviewExample({
  id: 'DATA-A14-F08',
  title: 'Stable data-testid attributes',
  expected:
    "Overlays show IDs such as 'wdv-row-3'. Changing the prefix updates all IDs, turning testIds off removes the attributes, and a click copies a ready-to-use selector.",
  controls: [
    check('highlight', 'Highlight test IDs', true),
    check('testIds', 'testIds on', true),
    { name: 'prefix', label: 'testIdPrefix', type: 'text', default: 'wdv' },
  ],
  attributes: (values) => [
    ['test-ids', values.testIds ? 'on' : 'off'],
    ['test-id-prefix', String(values.prefix)],
  ],
  setup(element, values, log) {
    element.keyField = 'id';
    element.data = products(6);
    highlightTestIds(element, Boolean(values.highlight), log);
  },
});
