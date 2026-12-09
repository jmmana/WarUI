import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F03',
  title: 'Backdrop blur',
  description: 'Blur the page behind.',
  expected: 'The page behind the drawer is blurred.',
  attributes: [
    [
      'style',
      '--war-drawer-backdrop-blur: 6px; --war-drawer-backdrop: transparent',
    ],
  ],
});
