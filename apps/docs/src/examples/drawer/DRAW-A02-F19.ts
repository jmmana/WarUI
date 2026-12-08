import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F19',
  title: 'Initially open on mount',
  description: 'No entry animation unless animate-on-mount is set.',
  expected:
    'The drawer is already open; before-open and after-open are logged once with reason initial.',
  attributes: [
    ['open', true],
    ['mode', 'persistent'],
    ['contained', true],
  ],
  controls: [
    {
      name: 'animate-on-mount',
      label: 'Animate on mount',
      type: 'checkbox',
      default: false,
    },
  ],
});
