import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F05',
  title: 'Data as text',
  description:
    "The window's state, position and size as a sentence, visible or for assistive technology only.",
  expected: 'Move the window: the text follows.',
  controls: [
    { name: 'show', label: 'Show the text', type: 'checkbox', default: true },
  ],
  windows: [{ resizable: true, height: '240' }],
  setup: ({ win, values, button, log }) => {
    win.textAlternative = values.show === false ? 'hidden' : 'visible';
    win.addEventListener('war-move', () => win.requestUpdate());
    button('describe()', () => log(win.describe()));
  },
});
