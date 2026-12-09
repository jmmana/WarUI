import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F05',
  'Keyboard navigation',
  'Arrows, Home, End and Page keys move; wrap loops around; keys can be remapped.',
  {
    attributes: [
      ['label', 'Keys'],
      ['show-keymap', true],
    ],
    setup: ({ s, log, button }) => {
      s.keymap = { j: 'next', k: 'previous' };
      button('Wrap', () => {
        s.wrap = !s.wrap;
        log(`wrap: ${s.wrap}`);
      });
      button('Focus (j and k also move)', () => s.focus());
    },
    code: "s.keymap = { j: 'next', k: 'previous' };\nbutton('Wrap', () => { s.wrap = !s.wrap; log(`wrap: ${s.wrap}`); });\nbutton('Focus (j and k also move)', () => s.focus());",
  },
);
