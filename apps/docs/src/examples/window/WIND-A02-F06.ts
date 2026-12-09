import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F06',
  title: 'Boundary and containment',
  description:
    'The viewport, a container or a custom rectangle; hidden windows are rescued.',
  expected:
    'Drag against the limits; shrink the area to see the window rescued.',
  windows: [{ x: '20', y: '20' }],
  setup: ({ win, button }) => {
    button('Custom area', () => {
      win.limitArea = { x: 0, y: 0, width: 300, height: 220 };
      win.refit();
    });
    button('Whole stage', () => {
      win.limitArea = null;
      win.keepVisible = Number.POSITIVE_INFINITY;
      win.refit();
    });
    button('Allow partly hidden', () => {
      win.keepVisible = 60;
    });
  },
});
