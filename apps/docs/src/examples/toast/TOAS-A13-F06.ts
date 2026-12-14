import { check, choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F06',
  title: 'Warning handler and production stripping',
  description: 'Choose what a warning does; production builds stay silent.',
  expectedBehavior:
    'The mode decides: console prints, error throws, silent hides, a function receives the warning. ignoreWarnings skips codes.',
  controls: [
    choice('mode', 'warnings', 'handler', [
      'console',
      'error',
      'silent',
      'handler',
    ]),
    check('ignore', 'ignoreWarnings: WT-W001', false),
  ],
  code: "configureWarToast({ warnings: 'error', ignoreWarnings: ['WT-W002'] });",
  run({ toast, button, log, values }) {
    button('Apply and trigger', async () => {
      const { configureWarToast } = await import('@warlockcode/warui');
      const mode = String(values.mode);
      configureWarToast({
        warnings:
          mode === 'handler'
            ? (w) => log(`handler got ${w.code}`)
            : (mode as 'console' | 'error' | 'silent'),
        ignoreWarnings: values.ignore ? ['WT-W001'] : [],
      });
      try {
        toast('x', { type: 'unknown-' + Date.now() });
        log(`mode ${mode}: no error thrown`);
      } catch (error) {
        log(`mode ${mode}: threw ${(error as Error).message}`);
      }
    });
  },
});
