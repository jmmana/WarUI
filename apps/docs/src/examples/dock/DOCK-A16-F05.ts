import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F05',
  'Density modes',
  'Compact, comfortable and spacious change the size of tabs and tools.',
  {
    setup: ({ s, log, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          s.density = density;
          log(`density: ${density}`);
        });
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const)\n  button(density, () => { s.density = density; log(`density: ${density}`); });",
  },
);
