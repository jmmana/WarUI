import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F08',
  title: 'Resize grips and edge hints',
  description:
    'Visible corner grips and resize cursors, with hit areas larger than the marks.',
  expected: 'Hover the edges and drag a corner grip.',
  attributes: [
    ['grips', true],
    ['resizable', true],
  ],
  controls: [
    { name: 'grips', label: 'Show grips', type: 'checkbox', default: true },
  ],
  windows: [{ resizable: true, x: '40', y: '40' }],
  setup: ({ win, values }) => {
    win.grips = values.grips !== false;
  },
});
