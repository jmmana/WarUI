import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F02',
  'Keyboard map',
  'showKeymap lists the keys, and keymap overrides the list.',
  {
    attributes: [['show-keymap', true]],
    setup: ({ s, log, button }) => {
      button('Show keys', () => {
        s.showKeymap = true;
      });
      button('Read keys', () =>
        log(
          Object.entries(s.keys)
            .map(([k, v]) => `${k}: ${v}`)
            .join('; '),
        ),
      );
    },
    code: "button('Show keys', () => { s.showKeymap = true; });\nbutton('Read keys', () => log(Object.entries(s.keys).map(([k, v]) => `${k}: ${v}`).join('; ')));",
  },
);
