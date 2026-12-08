import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F02',
  'Keyboard map',
  'Built-in keys move and choose; keymap adds your own.',
  {
    setup: ({ d, log, button }) => {
      d.keymap = {
        '?': () => log('help: arrows move, Enter chooses, Escape closes'),
      };
      button('Focus, open with ArrowDown, then press ?', () => d.focus());
    },
    code: "d.keymap = { '?': () => log('help: arrows move, Enter chooses, Escape closes') };\nbutton('Focus, open with ArrowDown, then press ?', () => d.focus());",
  },
);
