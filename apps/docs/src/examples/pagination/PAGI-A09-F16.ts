import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F16',
  title: 'Native-digit input in jump-to-page',
  description: 'The jumper accepts native digits.',
  expected: 'Type or press the button to enter ١٢ and open page 12.',
  attributes: [
    ['total-items', '500'],
    ['show-quick-jumper', true],
  ],
  events: ['war-jump'],
  setup({ element, button }) {
    button('Jump to ١٢', () => element.jump('١٢'));
    button('Jump to ३', () => element.jump('३'));
  },
});
