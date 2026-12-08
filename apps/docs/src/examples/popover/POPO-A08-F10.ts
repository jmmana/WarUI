import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F10',
  'Custom templates and slots',
  'Your own content replaces the default empty state and header.',
  {
    attributes: [['pattern', 'menu']],
    setup: ({ pop, el }) => {
      pop.items = [];
      pop.append(
        el('em', 'No results, try another filter', { slot: 'empty' }),
        el('b', 'Custom header', { slot: 'header' }),
      );
    },
    code: "pop.items = [];\npop.append(el('em', 'No results, try another filter', { slot: 'empty' }), el('b', 'Custom header', { slot: 'header' }));",
  },
);
