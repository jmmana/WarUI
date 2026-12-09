import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F01',
  title: 'Title bar buttons',
  description:
    'Minimize, maximize and close buttons with tooltips, in a configurable order; unused ones are hidden.',
  expected: 'Pick a button set and see the title bar follow.',
  controls: [
    {
      name: 'set',
      label: 'Buttons',
      type: 'select',
      default: 'minimize maximize close',
      options: [
        { value: 'minimize maximize close', label: 'All' },
        { value: 'close', label: 'Close only' },
        { value: 'close minimize maximize', label: 'Close first' },
      ],
    },
  ],
  setup: ({ win, values }) => {
    win.buttons = String(values.set);
  },
});
