import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F08',
  title: 'Reduced-motion support',
  description: 'Transitions stop when the system asks for reduced motion.',
  expected: 'With reduced motion on, the drawer appears instantly.',
  setup: (drawer, log) => {
    const query = drawer.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    );
    log(`reduced motion preferred: ${query?.matches ?? false}`);
  },
});
