import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F06',
  title: 'Lazy features',
  description:
    'Rare content loads when first needed, with a placeholder and an error fallback.',
  expected: 'Open it: the placeholder shows while the module loads.',
  windows: [{ open: false, content: '<p></p>' }],
  setup: ({ win }) => {
    win.addEventListener('war-content-load', (event) => {
      (event as CustomEvent).detail.waitUntil(
        (async () => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          const { windowReferenceStates } = await import('@warlockcode/warui');
          win.querySelector('p')!.textContent =
            `Loaded ${windowReferenceStates.length} reference states on demand.`;
        })(),
      );
    });
  },
});
