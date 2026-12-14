import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F16',
  title: 'Estimated and growing totals (lower-bound mode)',
  description:
    'A lower bound grows as the user advances; confirming the exact total switches to exact mode.',
  expected:
    'Advancing past the bound raises it; confirming clamps the page to the exact total.',
  attributes: [
    ['total-items', '200'],
    ['page-size', '20'],
    ['total-mode', 'lower-bound'],
    ['show-info', true],
  ],
  events: ['war-change'],
  setup({ element, log, button }) {
    button('Advance past bound', () => {
      element.totalItems += 100;
      log(`lower bound=${element.totalItems}`);
    });
    button('Confirm exact total (130)', () => {
      element.totalMode = 'exact';
      element.totalItems = 130;
      log('exact total=130');
    });
  },
});
