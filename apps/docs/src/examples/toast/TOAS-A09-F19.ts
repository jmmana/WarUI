import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F19',
  title: 'Runtime theme switching with smooth transition',
  description: 'Change the theme while toasts are open.',
  expectedBehavior:
    'Colours crossfade when theme-transition is on; timers and focus are not touched.',

  code: "toaster.themeTransition = true;\ntoaster.setTheme('dark');",
  run({ toast, button, log, region }) {
    const element = region as unknown as {
      setTheme(theme: string): void;
      theme: string;
    };
    region.setAttribute('theme-transition', '');
    region.setAttribute('progress', 'bar');
    button('Show toasts', () => {
      toast.info('Long running', { duration: 20000 });
      toast.success('Another one', {
        duration: 20000,
        actions: [{ id: 'ok', label: 'Keep focus' }],
      });
    });
    button('Toggle theme', () => {
      element.setTheme(element.theme === 'dark' ? 'light' : 'dark');
      log(`theme: ${element.theme}`);
    });
    button('Toggle transition', () =>
      region.toggleAttribute('theme-transition'),
    );
  },
});
