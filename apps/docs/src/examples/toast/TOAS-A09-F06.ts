import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F06',
  title: 'Built-in light, dark and high-contrast themes',
  description: 'Three complete token sets, applied with one attribute.',
  expectedBehavior:
    'Switching the theme recolours every open toast instantly; no remount and no lost timer.',

  code: '<war-toaster theme="dark"></war-toaster>\n// or: toaster.setTheme(\'high-contrast\')',
  run({ toast, button, log, region }) {
    button('Show toasts', () => {
      for (const type of ['success', 'error', 'warning', 'info'] as const)
        toast[type](`${type} toast`, { duration: 0 });
    });
    for (const theme of ['light', 'dark', 'high-contrast'])
      button(theme, () => {
        (region as unknown as { setTheme(theme: string): void }).setTheme(
          theme,
        );
        log(`data-war-theme=${region.getAttribute('data-war-theme')}`);
      });
  },
});
