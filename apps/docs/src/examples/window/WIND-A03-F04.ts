import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F04',
  title: 'Window switcher',
  description: 'Ctrl+` lists the windows in order of use and selects one.',
  expected: 'Press Ctrl+` repeatedly and release Ctrl, or use the buttons.',
  windows: [
    { heading: 'Mail', x: '10', y: '10' },
    { heading: 'Notes', x: '90', y: '60' },
    { heading: 'Chart', x: '170', y: '110' },
  ],
  setup: ({ stage, button }) => {
    const bar = stage.ownerDocument.createElement('war-window-taskbar');
    bar.switcher = true;
    stage.after(bar);
    button('Next window', () => bar.cycle());
    button('Select', () => bar.choose());
  },
});
