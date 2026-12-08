import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F11',
  'Events and imperative API',
  'The log shows the order of the lifecycle events and the final placement.',
  {
    setup: ({ pop, log }) => {
      for (const type of [
        'war-before-open',
        'war-after-open',
        'war-before-close',
        'war-after-close',
      ])
        pop.addEventListener(type, () =>
          log(`${type} (${pop.getState().placement})`),
        );
    },
    code: "for (const type of ['war-before-open', 'war-after-open', 'war-before-close', 'war-after-close'])\n  pop.addEventListener(type, () => log(`${type} (${pop.getState().placement})`));",
  },
);
