import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F18',
  title: 'Reduced motion and transition-safe focus timing',
  description: 'Focus does not wait for animation.',
  expected: 'Focus is logged at after-open, with or without motion.',
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () =>
      log(`focused: ${drawer.ownerDocument.activeElement?.localName}`),
    );
  },
});
