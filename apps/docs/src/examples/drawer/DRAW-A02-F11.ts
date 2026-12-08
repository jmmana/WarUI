import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F11',
  title: 'Close reason reporting',
  description:
    'Every close carries one reason: escape, backdrop, button, programmatic or your own.',
  expected:
    'The same reason appears in before-close, open-change and after-close.',
  inside: [['Close as "saved"', (d) => d.hide('saved')]],
});
