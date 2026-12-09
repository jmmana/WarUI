import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F17',
  title: 'Live total updates without jumps',
  description: 'A growing total keeps you on the same page.',
  expected: 'Rows arrive; page 4 stays selected.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['page', '4'],
  ],
  setup({ element, button }) {
    button('Start live updates', () => {
      let ticks = 0;
      const timer = setInterval(() => {
        element.totalItems += 7;
        if (++ticks === 10 || !element.isConnected) clearInterval(timer);
      }, 300);
    });
  },
});
