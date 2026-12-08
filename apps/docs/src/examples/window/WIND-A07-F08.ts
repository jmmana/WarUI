import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F08',
  title: 'Tooltips on focus',
  description:
    'Icon buttons show their name on keyboard focus as well as on hover.',
  expected: 'Tab to the title bar buttons.',
  windows: [{ buttons: 'minimize maximize close' }],
  setup: ({ win, button }) => {
    button('Focus the first title button', async () => {
      await win.updateComplete;
      win.shadowRoot
        ?.querySelector<HTMLButtonElement>('header button')
        ?.focus();
    });
  },
});
