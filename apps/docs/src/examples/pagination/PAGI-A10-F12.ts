import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F12',
  title: 'Style Passthrough per Slot',
  description: 'partStyles sets inline styles by slot.',
  expected: 'The current page and Next get their own style.',
  attributes: [['total-items', '95']],
  setup({ element }) {
    element.partStyles = {
      current: 'transform: scale(1.15)',
      next: 'border-style: dotted; border-width: 3px',
    };
  },
});
