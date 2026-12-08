import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F09',
  title: 'Normal, minimized and maximized',
  description:
    'Three states with buttons and title double click, restoring the earlier bounds.',
  expected:
    'Double click the title to maximize and again to restore; minimize and bring it back.',
  events: ['war-window-state-change'],
  setup: ({ win, button }) => {
    button('Restore', () => win.restore());
  },
});
