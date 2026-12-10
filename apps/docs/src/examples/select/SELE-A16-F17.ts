import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F17',
  title: 'Long value truncation with adornments',
  description:
    'A long selected label is cut with an ellipsis and keeps the clear button and chevron visible.',
  attributes: [
    ['clearable', true],
    ['value', 'x'],
  ],
  options: [
    {
      value: 'x',
      label:
        'An extremely long option label that cannot possibly fit inside a narrow select control',
    },
  ],
  setup(element) {
    element.style.maxInlineSize = '16rem';
    Object.assign(element, { value: 'x' });
  },
});
