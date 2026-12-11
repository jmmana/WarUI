import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F16',
  title: 'Developer-mode security warnings',
  description: 'Risky options warn while you develop.',
  expectedBehavior:
    'With dev warnings on, an inline style, a custom sanitizer and an http link each print a coded warning.',

  code: 'setToastDevMode(true);\ncreateToaster({ devWarnings: true });',
  run({ toast, button, log, create, toasterId }) {
    button('Trigger warnings', async () => {
      const { configureWarToast } = await import('@warlockcode/warui');
      configureWarToast({ warnings: (w) => log(`${w.code}: ${w.message}`) });
      create({ id: toasterId, devWarnings: true });
      toast('Risky', {
        style: '--war-toast-accent: var(--war-color-danger)',
        contentMode: 'html',
        sanitize: (html) => html,
        actions: [{ id: 'a', label: 'Open', href: 'http://example.com' }],
      });
    });
  },
});
