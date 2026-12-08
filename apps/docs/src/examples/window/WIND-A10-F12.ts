import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F12',
  title: 'Testing utilities',
  description:
    'Helpers set data, drag, resize, press keys and read state without internal selectors.',
  expected: 'Run the scripted test and read the result.',
  windows: [{ keyboardMove: true, x: '10', y: '10' }],
  setup: ({ win, button, log }) => {
    button('Run script', async () => {
      const { windowTestUtils: t } = await import('@warlockcode/warui');
      await t.ready(win);
      t.setData(win, { x: 20, y: 20 });
      t.drag(win, 40, 10);
      t.resize(win, 30, 0);
      t.press(win, 'Enter', { altKey: true });
      log(JSON.stringify(t.read(win)));
    });
  },
});
