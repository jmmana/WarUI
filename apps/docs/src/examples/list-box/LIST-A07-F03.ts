import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F03',
  'Focus management',
  'Focus stays on the list; the active option is tracked, also after removals.',
  {
    attributes: [
      ['label', 'Focus'],
      ['editable', true],
    ],
    setup: ({ s, doc, log, button }) => {
      const track = () =>
        void s.updateComplete.then(() =>
          log(
            `focused: ${doc.activeElement === s}, active index ${s.activeIndex}`,
          ),
        );
      s.addEventListener('war-keymap', track);
      button('focus()', () => {
        s.focus();
        track();
      });
    },
    code: "const track = () => void s.updateComplete.then(() => log(`focused: ${doc.activeElement === s}, active index ${s.activeIndex}`));\ns.addEventListener('war-keymap', track);\nbutton('focus()', () => { s.focus(); track(); });",
  },
);
