import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F20',
  title: 'Framework and E2E runner adapters',
  description: 'Drive toasts from Playwright, Cypress and framework tests.',
  expectedBehavior:
    'installToastTestHooks puts a virtual clock in the page; the Playwright and Cypress drivers advance it and read toast state.',

  code: 'const page = playwrightToastPage(pwPage);\nawait page.advance(1000);\nawait page.waitForIdle();',
  run({ button, log, toasterId }) {
    button('Install hooks and drive them', async () => {
      const { installToastTestHooks, createToastPage } =
        await import('@warlockcode/warui');
      const installed = installToastTestHooks({ id: toasterId });
      const hooks = (
        globalThis as unknown as Record<
          string,
          Record<string, (...a: unknown[]) => unknown>
        >
      )['__WAR_TOAST_TEST__']!;
      const page = createToastPage((method, args) =>
        Promise.resolve(hooks[method]!(...args)),
      );
      await page.show('Driven from a runner', { duration: 5000 });
      log(`toasts: ${(await page.toasts()).length}`);
      await page.advance(5000);
      log(`after advance(5000): ${(await page.toasts()).length}`);
      installed.uninstall();
    });
  },
});
