import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F17',
  title: 'Docs event inspector and debug overlay',
  description: 'See every toast, its state and why it is paused.',
  expectedBehavior:
    'The overlay lists each toast with time left and pause reasons: hover, focus, visibility or manual.',

  code: "const overlay = enableDevOverlay(document, 'default');",
  run({ toast, button, log, region, toasterId }) {
    const {} = {};
    button('Show overlay', async () => {
      const { enableDevOverlay } = await import('@warlockcode/warui');
      const overlay = enableDevOverlay(region.ownerDocument, toasterId);
      overlay.element.setAttribute('aria-live', 'off');
      region.after(overlay.element);
      log('overlay on');
    });
    button('Show toast', () => toast('Inspect me', { duration: 20000 }));
    button('Pause (manual)', () => toast.pause());
    button('Resume', () => toast.resume());
  },
});
