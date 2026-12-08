import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F11',
  title: 'Pseudo-locale',
  description:
    'Built-in strings are lengthened and bracketed to reveal clipping and hard-coded text.',
  expected: 'Toggle the pseudo-locale and compare.',
  controls: [
    { name: 'pseudo', label: 'Pseudo-locale', type: 'checkbox', default: true },
  ],
  windows: [
    {
      keyboardMove: true,
      buttons: 'move minimize close',
      textAlternative: 'visible',
      height: '260',
      width: '320',
    },
  ],
  setup: ({ win, values }) => {
    win.pseudoLocale = values.pseudo !== false;
  },
});
