import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F14',
  title: 'Breakpoint maps',
  expected:
    'Crossing each threshold merges that breakpoint over the smaller ones; an explicit setLayout wins until resetLayoutOverride().',
  controls: [choice('basis', 'Basis', 'container', ['container', 'viewport'])],
  attributes: (values) => [
    ['breakpoint-basis', String(values.basis ?? 'container')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.breakpointBasis = (values.basis ?? 'container') as
      'container' | 'viewport';
    element.breakpoints = {
      0: { layout: 'list' },
      480: { layout: 'grid', columns: 2 },
      960: { columns: 4, density: 'comfortable' },
    };
    element.data = products(16);
  },
});
