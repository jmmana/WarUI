import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F10',
  'Currency and unit-aware layout',
  'reserveFormatSpace gives numeric slots the width of a sample value, so prices do not shift the layout.',
  {
    attributes: [
      ['reserve-format-space', ''],
      ['sample-value', '\u20ac 1.234.567,89'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.querySelectorAll('article').forEach((card, i) =>
        card.append(
          demo.el('b', String(i * 100), { 'data-format': 'currency' }),
        ),
      );
      s.layout();
      log(`reserved ${s.sampleValue.length}ch`);
    },
    code: "await s.updateComplete;\ns.layout();\ns.querySelectorAll('article').forEach((card, i) => card.append(demo.el('b', String(i * 100), { 'data-format': 'currency' })));\ns.layout();\nlog(`reserved ${s.sampleValue.length}ch`);",
  },
);
