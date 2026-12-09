import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F17',
  title: 'Minimum target size for drawer controls',
  description: 'Controls offer at least 24px to hit.',
  expected: 'The close button size is logged.',
  attributes: [['resizable', true]],
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () => {
      const box = drawer.shadowRoot
        ?.querySelector('.close')
        ?.getBoundingClientRect();
      log(`close button ${box?.width}x${box?.height}`);
    });
  },
});
