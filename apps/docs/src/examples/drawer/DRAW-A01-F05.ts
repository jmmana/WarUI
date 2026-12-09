import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F05',
  title: 'Backdrop configuration',
  description:
    'Dimmed, transparent or no scrim, with a click event that fires even when it does not close.',
  expected:
    'war-backdrop-click is logged on each click; with the close disabled the drawer stays open.',
  controls: [
    {
      name: 'backdrop',
      label: 'Backdrop',
      type: 'select',
      default: 'dimmed',
      options: [
        { value: 'dimmed', label: 'dimmed' },
        { value: 'transparent', label: 'transparent' },
        { value: 'none', label: 'none' },
      ],
    },
    {
      name: 'no-backdrop-close',
      label: 'Do not close on backdrop click',
      type: 'checkbox',
      default: false,
    },
  ],
});
