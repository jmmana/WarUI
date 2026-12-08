import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F05',
  'Density and sizes',
  'One structure at three densities.',
  {
    attributes: [
      ['heading', 'Density'],
      ['content', 'Rows and padding scale.'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const value of ['compact', 'comfortable', 'spacious'] as const)
        button(value, () => {
          pop.density = value;
          void pop.show();
        });
    },
    code: "for (const value of ['compact', 'comfortable', 'spacious'] as const) button(value, () => { pop.density = value; void pop.show(); });",
  },
);
