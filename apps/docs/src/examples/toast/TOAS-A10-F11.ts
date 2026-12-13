import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F11',
  title: 'Server-originated flash toasts',
  description: 'Show post-redirect messages after hydration.',
  expectedBehavior:
    'The flash payload is read once from the chosen source and shown; reading it again finds nothing.',
  controls: [
    choice('source', 'flashSource', 'script', ['script', 'cookie', 'header']),
  ],
  code: "hydrateToasts({ source: 'cookie' });",
  run({ button, log, region, values, toasterId }) {
    button('Consume flash', async () => {
      const { serializeToasts, hydrateToasts, FLASH_COOKIE } =
        await import('@warlockcode/warui');
      const payload = serializeToasts([
        { message: 'Profile saved', type: 'success' },
        { message: 'Check your email', type: 'info' },
      ]);
      const source = String(values.source);
      const doc = region.ownerDocument;
      if (source === 'script') {
        const node = doc.createElement('script');
        node.type = 'application/json';
        node.dataset['warFlash'] = '';
        node.textContent = payload;
        doc.body.append(node);
      } else if (source === 'cookie')
        doc.cookie = `${FLASH_COOKIE}=${encodeURIComponent(payload)}; Path=/`;
      const shown = hydrateToasts({
        source: source as 'script',
        toasterId,
        header: source === 'header' ? payload : undefined,
      });
      log(`first read: ${shown} shown`);
      log(
        `second read: ${hydrateToasts({ source: source as 'script', toasterId })} shown`,
      );
    });
  },
});
