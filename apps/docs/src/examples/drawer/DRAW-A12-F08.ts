import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F08',
  title: 'requestAnimationFrame-throttled drag',
  description: 'Drag paints at most once per frame.',
  expected: 'Dragging logs pointer moves; the panel updates once per frame.',
  attributes: [['swipe-to-close', true]],
  setup: (drawer, log) => {
    let moves = 0;
    drawer.addEventListener('war-swipe-move', () => {
      moves += 1;
    });
    drawer.addEventListener('war-swipe-end', () =>
      log(`pointer moves: ${moves}`),
    );
  },
});
