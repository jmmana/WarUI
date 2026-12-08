import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F03',
  title: 'Minimize to a taskbar',
  description:
    'A bar with icons, titles and a count restores windows on click and can sit anywhere.',
  expected: 'Minimize a window and bring it back from the bar.',
  windows: [
    { heading: 'Mail', icon: '✉', x: '10', y: '10' },
    { heading: 'Notes', icon: '✎', x: '120', y: '60' },
  ],
  setup: ({ stage }) => {
    stage.after(stage.ownerDocument.createElement('war-window-taskbar'));
  },
});
