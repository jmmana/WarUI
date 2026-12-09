import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F02',
  title: 'Many windows',
  description: 'The taskbar windows its entries and says how many are hidden.',
  expected: 'Add fifty windows: only a few entries are drawn.',
  windows: [{ heading: 'Window 1', x: '10', y: '10' }],
  setup: ({ stage, add, button }) => {
    const bar = stage.ownerDocument.createElement('war-window-taskbar');
    bar.maxEntries = 5;
    stage.after(bar);
    let count = 1;
    button('Add 50', () => {
      for (let i = 0; i < 50; i++) {
        count += 1;
        add({
          heading: `Window ${count}`,
          x: String(count % 200),
          y: String(count % 100),
        });
      }
    });
  },
});
