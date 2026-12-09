import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F03',
  'Locale number formatting',
  'Formats every number shown, including values, percentages, counts and axes, by locale with grouping, decimal marks, compact notation and units, using platform data.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const l of ['en-US', 'de-DE', 'es-MX', 'ar-EG'])
        button(l, () => {
          s.locale = l;
          log(`${l}: ${s.format(1234567.891)}`);
        });
      button('Compact', () => {
        s.abbreviate = true;
        log(s.format(1234567));
      });
    },
    code: "for (const l of ['en-US', 'de-DE', 'es-MX', 'ar-EG']) button(l, () => { s.locale = l; log(`${l}: ${s.format(1234567.891)}`); });\nbutton('Compact', () => { s.abbreviate = true; log(s.format(1234567)); });",
  },
);
