import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F15',
  title: 'Storybook-Style Playground with Shareable State',
  description: 'A playground whose state lives in the URL, ready to share.',
  expected: 'Change controls and page, then copy the address.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
    ['url-sync', true],
    ['page-param', 'playPage'],
    ['page-size-param', 'playSize'],
  ],
  events: ['war-change'],
  setup({ element, button }) {
    for (const variant of ['numeric', 'compact', 'simple'])
      button(variant, () => {
        element.variant = variant;
      });
  },
});
