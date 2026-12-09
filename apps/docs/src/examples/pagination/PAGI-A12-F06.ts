import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F06',
  title: 'Robust go-to-page input parsing',
  description:
    'The jumper parses spaces and native digits and rejects fractions and text.',
  expected: 'Each button shows how an input is read.',
  attributes: [
    ['total-items', '95'],
    ['show-quick-jumper', true],
    ['jumper-input-mode', 'free'],
  ],
  events: ['war-jump', 'war-jump-error'],
  setup({ element, button }) {
    for (const value of [' 4 ', '٧', '2.5', 'abc', '1e1'])
      button(`"${value}"`, () => element.jump(value));
  },
});
