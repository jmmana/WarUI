import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F11',
  title: 'Minimal re-renders',
  description: 'Dragging moves the panel without re-rendering.',
  expected: 'The render count does not grow while you drag.',
  attributes: [['swipe-to-close', true]],
  setup: (drawer, log) => {
    let renders = 0;
    drawer.addEventListener('war-after-open', () => {
      const target = drawer as unknown as { update: (c: unknown) => void };
      const update = target.update.bind(drawer);
      target.update = (changed) => {
        renders += 1;
        update(changed);
      };
    });
    drawer.addEventListener('war-swipe-end', () =>
      log(`renders during drag: ${renders}`),
    );
  },
});
