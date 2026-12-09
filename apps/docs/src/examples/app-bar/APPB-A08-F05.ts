import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A08-F05',
  'Density modes',
  'Three heights.',
  {
    setup: ({ bar, button }) => {
      for (const value of ['compact', 'comfortable', 'spacious'] as const)
        button(value, () => {
          bar.density = value;
        });
    },
    code: "for (const value of ['compact', 'comfortable', 'spacious'] as const) button(value, () => { bar.density = value; });",
  },
);
