import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F01',
  title: 'Right-to-left',
  description:
    'Header, buttons, position, handles, snapping and arrow keys mirror.',
  expected: 'Switch direction: x now counts from the right.',
  controls: [
    {
      name: 'dir',
      label: 'Direction',
      type: 'select',
      default: 'rtl',
      options: [
        { value: 'rtl', label: 'Right to left' },
        { value: 'ltr', label: 'Left to right' },
      ],
    },
  ],
  windows: [
    {
      heading: 'نافذة',
      resizable: true,
      keyboardMove: true,
      x: '20',
      y: '20',
      buttons: 'move minimize maximize close',
      width: '320',
    },
  ],
  setup: ({ stage, values }) => {
    stage.dir = String(values.dir);
  },
});
