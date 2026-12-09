import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F14',
  title: 'Animation and Motion Tokens',
  description: 'Duration and easing tokens drive the colour transition.',
  expected: 'A slow transition is visible on page change.',
  attributes: [['total-items', '95']],
  setup({ element }) {
    element.style.setProperty('--war-pagination-duration', '900ms');
    element.style.setProperty('--war-pagination-easing', 'ease-in-out');
  },
});
