import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F04',
  title: 'Custom labels and option formatting',
  description: 'The label and each option can be reworded.',
  expected: 'Options read "10 rows"; the last one reads "Everything".',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['page-size-label', 'Show'],
    ['show-all-option', true],
    ['all-option-label', 'Everything'],
  ],
  events: ['war-page-size-change'],
  setup({ element }) {
    element.formatPageSizeOption = (size: number) => `${size} rows`;
  },
});
