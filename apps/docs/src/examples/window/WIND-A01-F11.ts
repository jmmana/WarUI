import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F11',
  title: 'Lazy content and loading',
  description:
    'Template content mounts on first open, with loading, error retry and optional unloading.',
  expected:
    'Open it: it loads, fails once, and Retry succeeds. Closing unloads the content.',
  windows: [
    {
      open: false,
      unload: true,
      content: '<template><p>Loaded report</p></template>',
    },
  ],
  setup: ({ win, log }) => {
    let attempts = 0;
    win.addEventListener('war-content-load', (event) => {
      const fail = attempts++ === 0;
      log(`loading, attempt ${attempts}`);
      (event as CustomEvent).detail.waitUntil(
        new Promise((resolve, reject) =>
          setTimeout(fail ? reject : resolve, 600),
        ),
      );
    });
  },
});
