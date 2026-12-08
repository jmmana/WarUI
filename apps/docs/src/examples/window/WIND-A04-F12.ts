import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F12',
  title: 'Pinned windows',
  description:
    'A pinned window has no close button, ignores user closing and stays through route changes.',
  expected: 'Press Escape or change the page: the pinned window remains.',
  attributes: [['pinned', true]],
  windows: [
    { heading: 'Timer', pinned: true, closeOnEscape: true, x: '20', y: '20' },
  ],
  setup: ({ win, stage, button }) => {
    const route = stage.ownerDocument.createElement('p');
    route.textContent = 'Page: Home';
    stage.prepend(route);
    button('Change page', () => {
      route.textContent =
        route.textContent === 'Page: Home' ? 'Page: Reports' : 'Page: Home';
    });
    button('Toggle pin', () => {
      win.pinned = !win.pinned;
    });
  },
});
