import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F12',
  title: 'Test isolation, reset and leak detection',
  description: 'Reset everything between tests and catch leaks.',
  expectedBehavior:
    'resetWarToast reports what was left behind and can throw with assertClean.',

  code: 'const report = resetWarToast({ assertClean: true });',
  run({ toast, button, log }) {
    button('Leave a toast behind', () =>
      toast('Left behind', { duration: 60000 }),
    );
    button('Debug state', async () => {
      const { getToastDebugState } = await import('@warlockcode/warui');
      log(
        JSON.stringify(
          getToastDebugState().map((s) => ({
            id: s.id,
            toasts: s.toasts.length,
            timers: s.timers,
          })),
        ),
      );
    });
    button('Reset with assertClean', async () => {
      const { resetWarToast } = await import('@warlockcode/warui');
      try {
        resetWarToast({ assertClean: true });
        log('clean');
      } catch (error) {
        log((error as Error).message);
      }
    });
  },
});
