import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F07',
  title: 'Automatic system theme following',
  description: 'theme=auto follows prefers-color-scheme and prefers-contrast.',
  expectedBehavior:
    'The resolved theme follows the operating system; an app override pins it. The event fires when it changes.',

  code: '<war-toaster theme="auto"></war-toaster>\nregion.addEventListener(\'war-toast-theme-resolved\', (e) => e.detail.theme);',
  run({ toast, button, log, region }) {
    const element = region as unknown as {
      resolvedTheme: string;
      setTheme(theme: string): void;
    };
    region.addEventListener('war-toast-theme-resolved', (event) =>
      log(
        `resolved: ${(event as CustomEvent<{ theme: string }>).detail.theme}`,
      ),
    );
    button('Show toast', () => {
      toast.info('Follows the system', { duration: 0 });
      log(`resolved now: ${element.resolvedTheme}`);
    });
    for (const choice of ['auto', 'light', 'dark', 'high-contrast'])
      button(choice, () => element.setTheme(choice));
  },
});
