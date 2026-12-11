import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F05',
  title: 'Development-mode misuse warnings',
  description: 'Misuse prints a coded warning with a fix.',
  expectedBehavior:
    'Each misuse produces a WT-W code once. The handler below receives them instead of the console.',

  code: "configureWarToast({ warnings: (w) => console.log(w.code) });\ntoast('x', { type: 'typo' });",
  run({ toast, button, log }) {
    button('Unknown type', async () => {
      const { configureWarToast } = await import('@warlockcode/warui');
      configureWarToast({
        warnings: (warning) => log(`${warning.code}: ${warning.message}`),
      });
      toast('x', { type: 'typo-' + Date.now() });
    });
    button('Missing sanitiser', () =>
      toast('<b>x</b>', { contentMode: 'html', sanitize: null }),
    );
    button('Unknown template', () =>
      toast('x', { template: 'not-registered-' + Date.now() }),
    );
  },
});
