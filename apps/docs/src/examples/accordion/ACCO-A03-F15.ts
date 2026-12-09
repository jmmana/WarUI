import { choice } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F15',
  title: 'Hover-to-open with intent delay',
  expected:
    'Resting the mouse on a header for the delay opens the item; passing over it quickly does not.',
  controls: [
    choice('delay', 'hover-delay (ms)', '300', ['0', '150', '300', '600']),
  ],
  markup: (v) =>
    faq(
      Object.fromEntries(
        ['shipping', 'returns', 'warranty'].map((name) => [
          name,
          ` trigger="hover" hover-delay="${v.delay}"`,
        ]),
      ),
    ),
});
