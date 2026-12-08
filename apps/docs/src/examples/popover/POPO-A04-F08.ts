import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F08',
  'Escape stack and nested closing',
  'Open both panels, then press Escape twice: the top one closes first.',
  {
    attributes: [['heading', 'Lower']],
    setup: ({ pop, el }) => {
      const upper = pop.cloneNode(false) as typeof pop;
      upper.heading = 'Upper';
      upper.placement = 'right';
      upper.append(el('button', 'Open upper', { slot: 'trigger' }));
      pop.append(upper);
    },
    code: "const upper = pop.cloneNode(false) as typeof pop;\nupper.heading = 'Upper';\nupper.placement = 'right';\nupper.append(el('button', 'Open upper', { slot: 'trigger' }));\npop.append(upper);",
  },
);
