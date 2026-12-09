import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F12',
  title: 'Per-reason close policy',
  description:
    'Disable Escape or backdrop dismissal; the button and the API always work.',
  expected: 'A disabled path emits nothing and the drawer stays open.',
  controls: [
    {
      name: 'no-escape-close',
      label: 'Ignore Escape',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'no-backdrop-close',
      label: 'Ignore backdrop',
      type: 'checkbox',
      default: false,
    },
  ],
  inside: [['Close with the API', (d) => d.hide()]],
});
