import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F03',
  title: 'Close button configuration',
  description: 'Rename or remove the close button.',
  expected:
    'The close button is named Dismiss panel; the other button removes it.',
  attributes: [['close-label', 'Dismiss panel']],
  inside: [
    [
      'Toggle close button',
      (drawer) => (drawer.noCloseButton = !drawer.noCloseButton),
    ],
  ],
});
