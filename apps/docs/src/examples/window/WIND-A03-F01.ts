import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F01',
  title: 'Focus and bring to front',
  description:
    'Clicking or focusing a window raises it and marks it active; others keep their order.',
  expected: 'Click the windows or use the buttons with the keyboard.',
  events: ['war-activate'],
  windows: [
    { heading: 'One', x: '10', y: '10' },
    { heading: 'Two', x: '90', y: '60' },
    { heading: 'Three', x: '170', y: '110' },
  ],
  setup: ({ wins, button }) => {
    for (const win of wins) button(`Focus ${win.heading}`, () => win.focus());
  },
});
