import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F09',
  title: 'Window limits and cleanup',
  description: 'A maximum number of open windows with close-oldest cleanup.',
  expected: 'With a limit of 3, opening more closes the oldest and removes it.',
  windows: [{ heading: 'Tab 1', x: '10', y: '10' }],
  setup: ({ add, button, log }) => {
    let count = 1;
    button('New window', async () => {
      const { windows } = await import('@warlockcode/warui');
      windows.maxWindows = 3;
      count += 1;
      const win = add({
        heading: `Tab ${count}`,
        x: String((count % 6) * 40),
        y: String((count % 5) * 30),
      });
      win.addEventListener('war-close', () => {
        log(`${win.heading} closed and removed`);
        win.remove();
      });
    });
  },
});
