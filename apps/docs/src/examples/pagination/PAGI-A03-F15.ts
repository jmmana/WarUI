import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F15',
  title: 'Quick Jumper Presentation',
  description:
    'The jumper as a text field or stepper, with or without a button, before or after the pager.',
  expected: 'Each button changes its presentation.',
  attributes: [
    ['total-items', '95'],
    ['show-quick-jumper', true],
  ],
  setup({ element, button }) {
    for (const value of ['input', 'stepper'])
      button(String(value), () => {
        element.jumperVariant = value;
      });
    for (const value of ['always', 'never'])
      button(String(value), () => {
        element.jumperButton = value;
      });
    button('Jumper first', () => {
      element.layout = 'jumper,pager';
    });
  },
});
