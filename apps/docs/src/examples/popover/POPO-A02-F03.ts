import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F03',
  'Arrow and pointer',
  'Open it, then change the arrow size.',
  {
    attributes: [
      ['arrow', true],
      ['arrow-size', '14'],
    ],
    setup: ({ pop, button }) => {
      for (const n of [8, 14, 22])
        button(`${n} px`, () => {
          pop.arrowSize = n;
          void pop.show().then(() => pop.reposition());
        });
    },
    code: 'for (const n of [8, 14, 22]) button(`${n} px`, () => { pop.arrowSize = n; void pop.show().then(() => pop.reposition()); });',
  },
);
