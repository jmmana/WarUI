import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F08',
  'Locale switching at run time',
  'Changes language, direction and formatting while the component shows data, keeping state and focus and reformatting everything without flicker. Switching is fast.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const l of ['en', 'es', 'fr'])
        button(l, async () => {
          s.locale = l;
          await s.updateComplete;
          log(`${l}: ${s.text('kitEmpty')} (${s.format(1234.5)})`);
        });
    },
    code: "for (const l of ['en', 'es', 'fr']) button(l, async () => { s.locale = l; await s.updateComplete; log(`${l}: ${s.text('kitEmpty')} (${s.format(1234.5)})`); });",
  },
);
