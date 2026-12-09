import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F09',
  title: 'Elevation levels',
  expected: 'elevation 1 to 3 adds a shadow to the accordion.',
  controls: [choice('elevation', 'elevation', '2', ['1', '2', '3'])],
  attributes: (v) => [
    ['elevation', String(v.elevation)],
    ['variant', 'bordered'],
  ],
});
