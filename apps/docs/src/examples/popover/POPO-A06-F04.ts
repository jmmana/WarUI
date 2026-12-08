import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F04',
  'Arrow and tail styles',
  'Four arrow styles.',
  {
    attributes: [
      ['arrow', true],
      ['arrow-size', '14'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const value of ['point', 'round', 'bar', 'dot'] as const)
        button(value, () => {
          pop.arrowStyle = value;
          void pop.show();
        });
    },
    code: "for (const value of ['point', 'round', 'bar', 'dot'] as const) button(value, () => { pop.arrowStyle = value; void pop.show(); });",
  },
);
