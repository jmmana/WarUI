import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F04',
  title: 'Initially expanded items',
  expected: 'Items listed in default-expanded are open on first render.',
  controls: [
    choice('value', 'default-expanded', 'returns', [
      'shipping',
      'returns',
      'warranty',
    ]),
  ],
  attributes: (v) => [['default-expanded', JSON.stringify([v.value])]],
});
