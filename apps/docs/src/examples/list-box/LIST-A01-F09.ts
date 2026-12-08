import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F09',
  'Compact, comfortable and spacious density',
  'Density changes the row height.',
  {
    setup: ({ s, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          s.density = density;
        });
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const) button(density, () => { s.density = density; });",
  },
);
