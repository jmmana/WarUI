import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F09',
  title: 'Typography',
  description: 'Font, size and title weight are tokens and digits are tabular.',
  expected: 'Apply a serif theme.',
  windows: [{ content: '<p>1111.11<br>8888.88</p>' }],
  setup: ({ win, button }) => {
    button('Serif', () => {
      win.style.setProperty('--war-window-font-family', 'serif');
      win.style.setProperty('--war-window-font-size', '1.15rem');
      win.style.setProperty('--war-window-title-weight', '900');
    });
  },
});
