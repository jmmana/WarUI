import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F17',
  title: 'Navigation Button Labels: Icons, Text, First/Last',
  description: 'Navigation buttons show icons, text or both.',
  expected: 'Each button changes all four controls.',
  attributes: [
    ['total-items', '95'],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ element, button }) {
    for (const value of ['icon', 'text', 'both'])
      button(String(value), () => {
        element.edgeContent = value;
      });
  },
});
