import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F15',
  'Cultural preference for packing order',
  'culturalPacking and packPreference start packing from the side the language reads from.',
  {
    attributes: [
      ['cultural-packing', ''],
      ['locale', 'ar'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`first card at x=${s.getItemGeometry(1)?.x}`);
      button('Pack left to right', () => {
        s.packPreference = 'ltr';
        s.layout();
        log(`x=${s.getItemGeometry(1)?.x}`);
      });
      button('Pack right to left', () => {
        s.packPreference = 'rtl';
        s.layout();
        log(`x=${s.getItemGeometry(1)?.x}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`first card at x=${s.getItemGeometry(1)?.x}`);\nbutton('Pack left to right', () => { s.packPreference = 'ltr'; s.layout(); log(`x=${s.getItemGeometry(1)?.x}`); });\nbutton('Pack right to left', () => { s.packPreference = 'rtl'; s.layout(); log(`x=${s.getItemGeometry(1)?.x}`); });",
  },
);
