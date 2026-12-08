import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F10',
  'Test hooks and stable selectors',
  'data-testid, getState() and eventLog make tests deterministic.',
  {
    attributes: [['test-id', 'order-popover']],
    setup: ({ pop, log, button }) => {
      button('Snapshot', () =>
        log(
          `${JSON.stringify(pop.getState())} events: ${pop.eventLog.map((e) => e.type).join(', ')}`,
        ),
      );
    },
    code: "button('Snapshot', () => log(`${JSON.stringify(pop.getState())} events: ${pop.eventLog.map((e) => e.type).join(', ')}`));",
  },
);
