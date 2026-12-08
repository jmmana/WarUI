import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F08',
  title: 'Console window',
  description: 'A log view with follow mode, a filter and copy.',
  expected: 'Write lines and filter them.',
  windows: [{ open: false }],
  setup: ({ stage, button }) => {
    let log: { write(line: string): void } | undefined;
    let count = 0;
    button('Open console', async () => {
      const { consoleWindow } = await import('@warlockcode/warui');
      log = consoleWindow({
        container: stage,
        heading: 'Build',
        boundary: 'parent',
        height: '320',
      });
    });
    button('Write line', () => {
      count += 1;
      log?.write(`${count % 3 === 0 ? 'warn' : 'info'} step ${count}`);
    });
  },
});
