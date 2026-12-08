import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F12',
  title: 'Testing and debugging',
  description:
    'State is readable and user moves can be simulated; a debug view lists the stacking tree.',
  expected: 'Simulate keys, then print state and order.',
  windows: [
    { id: 'dbg-a', heading: 'A', keyboardMove: true, x: '20', y: '20' },
    { id: 'dbg-b', heading: 'B', x: '240', y: '90' },
  ],
  setup: ({ win, button, log }) => {
    button('Simulate keyboard move', () => {
      for (const [key, ctrlKey] of [
        ['m', true],
        ['ArrowRight', false],
        ['Enter', false],
      ] as const)
        win.dispatchEvent(
          new KeyboardEvent('keydown', { key, ctrlKey, bubbles: true }),
        );
    });
    button('getState()', () => log(JSON.stringify(win.getState())));
    button('Debug stacking', async () => {
      const { windows } = await import('@warlockcode/warui');
      log(
        windows
          .order()
          .map((w) => `${w.id} z=${w.style.zIndex}`)
          .join(' > '),
      );
    });
  },
});
