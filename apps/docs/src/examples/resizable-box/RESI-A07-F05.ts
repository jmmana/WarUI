import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F05',
  'Multi-script fallback font stack (`--war-resi-font-family`)',
  'Provides a cross-platform multi-script default font stack (`--war-resi-font-family`) covering Latin, Arabic, Hebrew, CJK, Cyrillic, and Indic scripts so any labels, badges, or slotted content render c',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Font stack', () =>
        log(
          getComputedStyle(s)
            .getPropertyValue('--war-resi-font-family')
            .trim()
            .slice(0, 60),
        ),
      );
      button('Own font', () =>
        s.style.setProperty('--war-resi-font-family', 'Georgia, serif'),
      );
    },
    code: "button('Font stack', () => log(getComputedStyle(s).getPropertyValue('--war-resi-font-family').trim().slice(0, 60)));\nbutton('Own font', () => s.style.setProperty('--war-resi-font-family', 'Georgia, serif'));",
  },
);
