import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F06',
  'React imperative ref handle',
  'The element itself is the handle: show, hide, clear, focus and scrollToOption.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'focus()',
        (f) => {
          f.focus();
        },
      ],
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      [
        'hide()',
        (f) => {
          f.hide();
        },
      ],
      [
        'clear()',
        (f) => {
          f.clear();
        },
      ],
    ],
  },
);
