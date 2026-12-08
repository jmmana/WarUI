import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F12',
  'Analytics-free usage hooks',
  'Counts stay in the page; nothing is sent.',
  {
    setup: ({ pop, log }) => {
      pop.addEventListener('war-after-close', () =>
        log(JSON.stringify(pop.getStats())),
      );
    },
    code: "pop.addEventListener('war-after-close', () => log(JSON.stringify(pop.getStats())));",
  },
);
