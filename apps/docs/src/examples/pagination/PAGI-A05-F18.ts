import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F18',
  title: 'Placement Options',
  description: 'The summary can sit at the start, end, above or below.',
  expected: 'Each button moves the summary.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    for (const placement of ['start', 'end', 'above', 'below'])
      button(placement, () => {
        element.infoPlacement = placement;
      });
  },
});
