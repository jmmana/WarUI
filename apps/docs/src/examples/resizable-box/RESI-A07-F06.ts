import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F06',
  'Bidirectional slotted content safety (`dir="auto"`)',
  'Ensures mixed LTR/RTL slotted content (such as an Arabic heading with an English code snippet or an English panel with RTL text) renders cleanly without distorting resize handle alignment or container',
  {
    setup: async (demo) => {
      const { s, log, button, el, stage } = demo;
      s.replaceChildren(
        el('p', 'English text and نص عربي مختلط 123 and more.'),
        el('p', 'עברית with English', { dir: 'auto' }),
      );
      button('dir=auto on the box', () => {
        s.setAttribute('dir', 'auto');
        log('mixed content keeps its order');
      });
      button('RTL stage', () => stage.setAttribute('dir', 'rtl'));
    },
    code: "s.replaceChildren(el('p', 'English text and \u0646\u0635 \u0639\u0631\u0628\u064a \u0645\u062e\u062a\u0644\u0637 123 and more.'), el('p', '\u05e2\u05d1\u05e8\u05d9\u05ea with English', { dir: 'auto' }));\nbutton('dir=auto on the box', () => { s.setAttribute('dir', 'auto'); log('mixed content keeps its order'); });\nbutton('RTL stage', () => stage.setAttribute('dir', 'rtl'));",
  },
);
