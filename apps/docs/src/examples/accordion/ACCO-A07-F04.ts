import { choice } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F04',
  title: 'Indicator placement at logical start or end',
  expected: 'indicator-position start or end follows the reading direction.',
  controls: [
    choice('dir', 'dir', 'rtl', ['ltr', 'rtl']),
    choice('position', 'indicator-position', 'start', ['start', 'end']),
  ],
  attributes: (v) => [['dir', String(v.dir)]],
  markup: (v) =>
    faq(
      Object.fromEntries(
        ['shipping', 'returns', 'warranty'].map((name) => [
          name,
          ` indicator-position="${v.position}"`,
        ]),
      ),
    ),
});
