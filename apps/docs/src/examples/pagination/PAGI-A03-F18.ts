import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F18',
  title: 'Responsive Collapsing by Viewport Breakpoint',
  description: 'Rules by viewport width swap the variant.',
  expected: 'Under 900px the pager becomes compact; resize the window.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['breakpoint-target', 'viewport'],
  ],
  setup({ element }) {
    element.breakpoints = [{ maxWidth: 900, variant: 'compact' }];
  },
});
