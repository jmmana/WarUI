import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F07',
  'Mirrored icons and directional glyphs',
  'logicalIcons mirrors icons marked data-icon-dir when the layout runs right to left.',
  {
    attributes: [['logical-icons', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.querySelector('article')?.append(
        demo.el('span', '→', { 'data-icon-dir': '' }),
      );
      button('Right to left', () => {
        s.dir = 'rtl';
        s.layout();
        log(`rtl=${s.hasAttribute('data-rtl')}`);
      });
      button('Left to right', () => {
        s.dir = 'ltr';
        s.layout();
        log(`rtl=${s.hasAttribute('data-rtl')}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\ns.querySelector('article')?.append(demo.el('span', '\u2192', { 'data-icon-dir': '' }));\nbutton('Right to left', () => { s.dir = 'rtl'; s.layout(); log(`rtl=${s.hasAttribute('data-rtl')}`); });\nbutton('Left to right', () => { s.dir = 'ltr'; s.layout(); log(`rtl=${s.hasAttribute('data-rtl')}`); });",
  },
);
