import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F10',
  title: 'Above the on-screen keyboard',
  description:
    'The dialog follows visualViewport, so a keyboard never covers its field or buttons.',
  expectedBehavior:
    'With the simulated 300px keyboard the whole dialog sits above it.',
  attributes: [['confirm-text', 'DELETE']],
  configure(dialog, status, stage) {
    demoElement(stage, 'button', 'Open with a 300px keyboard', {
      type: 'button',
    }).addEventListener('click', async () => {
      const view = dialog.ownerDocument.defaultView!;
      const viewport = view.visualViewport;
      if (!viewport) return;
      await dialog.updateComplete;
      void dialog.show();
      await new Promise((resolve) =>
        dialog.addEventListener('war-after-open', resolve, { once: true }),
      );
      // Desktop browsers have no virtual keyboard: shrink the viewport here.
      Object.defineProperty(viewport, 'height', {
        configurable: true,
        get: () => view.innerHeight - 300,
      });
      viewport.dispatchEvent(new Event('resize'));
      status.value = 'Keyboard simulated';
      dialog.addEventListener(
        'war-after-close',
        () => {
          delete (viewport as unknown as { height?: number }).height;
          viewport.dispatchEvent(new Event('resize'));
        },
        { once: true },
      );
    });
  },
});
