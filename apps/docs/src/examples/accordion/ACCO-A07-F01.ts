import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F01',
  title: 'Basic RTL mirrored layout via dir option',
  expected:
    'dir="rtl" mirrors the layout: text starts on the right and the indicator moves to the left.',
  controls: [],
  attributes: () => [['dir', 'rtl']],
  markup: () => item('a', 'الشحن', ' default-open') + item('b', 'الإرجاع'),
});
