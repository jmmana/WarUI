import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F04',
  title: 'Density scales',
  expected:
    'Switching density resizes rows, headers and padding through --war-dv-density-* tokens. The scroll position stays anchored and war-density-change fires once.',
  controls: [
    choice('density', 'density', 'standard', [
      'compact',
      'standard',
      'comfortable',
    ]),
    choice('override', 'rowHeight', 'none', ['none', '40']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.keyField = 'id';
    element.density = values.density as 'standard';
    element.theme =
      values.override === 'none' ? {} : { rowHeight: Number(values.override) };
    element.data = Array.from({ length: 10000 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.addEventListener('war-density-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
