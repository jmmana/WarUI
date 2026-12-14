import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F08',
  title: 'Density presets',
  expected:
    'Comfortable, standard and compact presets scale padding, type and media in every layout; overrides merge on top.',
  controls: [
    choice('density', 'Density', 'standard', [
      'comfortable',
      'standard',
      'compact',
    ]),
    choice('layout', 'Layout', 'grid', ['list', 'grid', 'table']),
  ],
  attributes: (values) => [
    ['layout', String(values.layout ?? 'grid')],
    ['density', String(values.density ?? 'standard')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.density = (values.density ?? 'standard') as
      'comfortable' | 'standard' | 'compact';
    element.data = products(16);
  },
});
