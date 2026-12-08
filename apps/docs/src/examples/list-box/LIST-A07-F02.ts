import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F02',
  'Keyboard map',
  'Every key is listed and logs the action it ran.',
  {
    attributes: [
      ['label', 'Keys'],
      ['multiple', true],
      ['show-keymap', true],
    ],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-keymap', (event) =>
        log((event as CustomEvent).detail),
      );
      button('Focus', () => s.focus());
    },
    code: "s.addEventListener('war-keymap', (event) => log((event as CustomEvent).detail));\nbutton('Focus', () => s.focus());",
  },
);
