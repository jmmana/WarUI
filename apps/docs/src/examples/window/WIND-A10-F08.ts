import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F08',
  title: 'Typed API and events',
  description: 'Every property, method and event detail is typed.',
  expected: 'Move the window: the typed detail is logged.',
  setup: ({ win, log }) => {
    win.addEventListener('war-move', (event) => {
      const { x, y, cause } = (
        event as CustomEvent<import('@warlockcode/warui').WarWindowBoundsDetail>
      ).detail;
      log(`x=${x} y=${y} cause=${cause}`);
    });
  },
});
