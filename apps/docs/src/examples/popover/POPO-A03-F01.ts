import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F01',
  'Header, body and footer',
  'Three regions, each with a slot.',
  {
    attributes: [['closable', true]],
    setup: ({ pop, el }) => {
      pop.append(
        el('strong', 'Order 1042', { slot: 'header' }),
        el('p', 'Ready to ship.'),
        el('small', 'Updated today', { slot: 'footer' }),
      );
    },
    code: "pop.append(el('strong', 'Order 1042', { slot: 'header' }), el('p', 'Ready to ship.'), el('small', 'Updated today', { slot: 'footer' }));",
  },
);
