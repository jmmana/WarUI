import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F10',
  title: 'Portal vs inline rendering',
  description: 'Modal drawers use the top layer; contained ones render inline.',
  expected:
    'Unchecked it covers the window; checked it stays in the example box.',
  controls: [
    {
      name: 'contained',
      label: 'Inline (contained)',
      type: 'checkbox',
      default: false,
    },
  ],
});
