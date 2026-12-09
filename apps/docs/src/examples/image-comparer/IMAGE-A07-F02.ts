import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F02',
  'Keyboard map',
  'show-keymap lists every key; keymap renames or removes entries.',
  {
    attributes: [['show-keymap', true]],
    setup: async ({ s, log, button }) => {
      button('Read keys', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.keys));
      });
      button('Hide the list', () => {
        s.showKeymap = !s.showKeymap;
      });
    },
    code: "button('Read keys', async () => { await s.updateComplete; log(JSON.stringify(s.keys)); });\nbutton('Hide the list', () => { s.showKeymap = !s.showKeymap; });",
  },
);
