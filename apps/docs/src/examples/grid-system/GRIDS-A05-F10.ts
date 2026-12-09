import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F10',
  'Reduced motion',
  'Turns off animations and transitions when the user prefers reduced motion, keeping changes instant and clear, and avoids flashing. A manual override exists.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const m of ['auto', 'reduce', 'full'] as const)
        button(`motion ${m}`, () => {
          s.motion = m;
          s.move(0, 1);
          log(
            `motion=${m}, prefers-reduced-motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`,
          );
        });
    },
    code: "for (const m of ['auto', 'reduce', 'full'] as const) button(`motion ${m}`, () => { s.motion = m; s.move(0, 1); log(`motion=${m}, prefers-reduced-motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`); });",
  },
);
