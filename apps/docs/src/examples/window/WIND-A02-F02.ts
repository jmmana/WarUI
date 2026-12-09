import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F02',
  title: 'Resize from edges and corners',
  description:
    'Eight handles with matching cursors, size limits and an optional aspect lock.',
  expected: 'Drag any edge or corner; tick the lock to keep 3:2.',
  attributes: [['resizable', true]],
  controls: [
    { name: 'lock', label: 'Lock 3:2', type: 'checkbox', default: false },
  ],
  windows: [
    {
      resizable: true,
      width: '300',
      height: '200',
      minWidth: 180,
      minHeight: 120,
      maxWidth: 480,
    },
  ],
  setup: ({ win, values }) => {
    win.aspectRatio = values.lock ? 1.5 : 0;
  },
});
