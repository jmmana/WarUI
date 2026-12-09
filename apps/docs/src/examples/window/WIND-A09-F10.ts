import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F10',
  title: 'Locale sorting and labels',
  description:
    'The taskbar sorts titles by locale rules and abbreviates long ones by whole characters.',
  expected: 'Compare the order and the shortened names.',
  windows: [
    { heading: 'Zeta', x: '10', y: '10', width: '200' },
    { heading: 'Ångström measurements', x: '60', y: '60', width: '200' },
    { heading: 'apple 10', x: '110', y: '110', width: '200' },
    { heading: 'apple 2', x: '160', y: '160', width: '200' },
  ],
  setup: ({ stage }) => {
    const bar = stage.ownerDocument.createElement('war-window-taskbar');
    bar.sort = 'name';
    bar.short = 10;
    stage.after(bar);
  },
});
