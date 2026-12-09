import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F06',
  'Numbering systems and digits',
  'Displays numbers in the numbering system of the locale, such as Arabic-Indic or Devanagari digits, while data and events stay plain numbers. Mixed digits are normalised in inputs.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const n of ['latn', 'arab', 'deva', 'thai'])
        button(n, () => {
          s.numberingSystem = n;
          log(`${n}: ${s.format(2026)}`);
        });
    },
    code: "for (const n of ['latn', 'arab', 'deva', 'thai']) button(n, () => { s.numberingSystem = n; log(`${n}: ${s.format(2026)}`); });",
  },
);
