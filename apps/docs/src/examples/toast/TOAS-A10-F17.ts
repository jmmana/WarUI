import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F17',
  title: 'Iframe isolation and cross-frame toast bridge',
  description:
    'Forward toasts from an embed to the parent, with an origin allowlist.',
  expectedBehavior:
    'Messages from allowed origins become toasts; others are rejected and reported.',
  controls: [
    choice('origin', 'Sender origin', 'allowed', ['allowed', 'other']),
  ],
  code: "createFrameBridge({ win: window, allowOrigins: ['https://app.example'] });",
  run({ button, log, region, values, toasterId }) {
    button('Simulate frame messages', async () => {
      const { createFrameBridge } = await import('@warlockcode/warui');
      const win = region.ownerDocument.defaultView!;
      const listeners: Array<
        (event: { data: unknown; origin: string }) => void
      > = [];
      const fake = {
        addEventListener: (
          _t: 'message',
          h: (event: { data: unknown; origin: string }) => void,
        ) => listeners.push(h),
        removeEventListener: () => undefined,
        postMessage: () => undefined,
        dispatchEvent: (event: Event) => {
          log(
            `rejected origin: ${(event as CustomEvent<{ origin: string }>).detail.origin}`,
          );
          return true;
        },
      };
      const bridge = createFrameBridge({
        win: fake,
        allowOrigins: [win.location.origin],
        toasterId,
      });
      const message = {
        type: 'war-toast-frame',
        message: 'Hello from the iframe',
      };
      listeners[0]!({
        data: message,
        origin:
          String(values.origin) === 'allowed'
            ? win.location.origin
            : 'https://evil.example',
      });
      setTimeout(() => bridge.stop(), 3000);
    });
  },
});
