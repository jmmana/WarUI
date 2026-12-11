import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F12',
  title: 'Router integration: persisting toasts across navigation',
  description: 'Each toast chooses whether it survives a route change.',
  expectedBehavior:
    'Navigate: the default toast stays, persist none closes, and a route-scoped toast closes when you leave its route.',
  controls: [
    choice('path', 'Navigate to', '/home', ['/home', '/cart/checkout']),
  ],
  code: "connectRouter(routerAdapters.history());\ntoast('Saved', { persist: 'navigation' });",
  run({ toast, button, log, values, toasterId }) {
    button('Show three toasts and navigate', async () => {
      const { connectRouter, routerAdapters } =
        await import('@warlockcode/warui');
      const listeners = new Set<(path: string) => void>();
      const off = connectRouter(
        {
          subscribe: (listener) => (
            listeners.add(listener),
            () => listeners.delete(listener)
          ),
        },
        { toasterId },
      );
      toast('Saved (default: stays)', { duration: 0 });
      toast('Gone on navigation', { duration: 0, persist: 'none' });
      toast('Cart only', { duration: 0, routeScope: '/cart' });
      log(`adapter kinds: ${Object.keys(routerAdapters).join(', ')}`);
      setTimeout(() => {
        listeners.forEach((listener) => listener(String(values.path)));
        log(`navigated to ${String(values.path)}`);
        off();
      }, 500);
    });
  },
});
