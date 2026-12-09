import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F11',
  title: 'Jumper error feedback',
  description: 'Errors appear inline, as a tooltip, or only as an event.',
  expected: 'Type 99 and press Enter to see the chosen error display.',
  attributes: [
    ['total-items', '95'],
    ['show-quick-jumper', true],
    ['jumper-out-of-range', 'reject'],
  ],
  events: ['war-jump-error'],
  setup({ element, button }) {
    for (const display of ['inline', 'tooltip', 'none'])
      button(display, () => {
        element.jumperErrorDisplay = display;
      });
  },
});
