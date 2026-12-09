import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F20',
  title: 'Memory cleanup on destroy',
  description:
    'Removing an open drawer releases listeners and the scroll lock.',
  expected: 'Remove it while open: page overflow returns to normal.',
  attributes: [['scroll-lock', true]],
  inside: [
    [
      'Remove drawer',
      (d, log) => {
        d.remove();
        log(
          `page overflow: "${d.ownerDocument.documentElement.style.overflow}"`,
        );
      },
    ],
  ],
});
