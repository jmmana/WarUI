import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F09',
  'Typography and number styling',
  'Scale the font; the panel stays readable.',
  {
    attributes: [
      ['content', 'Total 1234567.89'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const scale of ['0.9', '1', '1.4'])
        button(`scale ${scale}`, () => {
          pop.style.setProperty('--war-popover-font-scale', scale);
          void pop.show();
        });
    },
    code: "for (const scale of ['0.9', '1', '1.4'])\n  button(`scale ${scale}`, () => { pop.style.setProperty('--war-popover-font-scale', scale); void pop.show(); });",
  },
);
