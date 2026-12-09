import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F13',
  title: 'Stepper input variant',
  description: 'A native number field with step controls.',
  expected: 'Use the arrows or arrow keys, then press Enter.',
  attributes: [
    ['total-items', '95'],
    ['show-quick-jumper', true],
    ['jumper-variant', 'stepper'],
  ],
  events: ['war-jump'],
});
