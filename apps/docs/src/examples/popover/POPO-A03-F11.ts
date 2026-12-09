import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F11',
  'Size, padding and density',
  'Compare sizes and densities.',
  {
    attributes: [
      ['content', 'Spacing follows the settings'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => {
          pop.size = size;
          void pop.show();
        });
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          pop.density = density;
          void pop.show();
        });
    },
    code: "for (const size of ['sm', 'md', 'lg'] as const) button(size, () => { pop.size = size; void pop.show(); });\nfor (const density of ['compact', 'comfortable', 'spacious'] as const) button(density, () => { pop.density = density; void pop.show(); });",
  },
);
