import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F09',
  title: 'Strict CSP: no eval or dynamic code',
  description: 'show, dismiss and update never run dynamic code.',
  expectedBehavior: 'The toast works while eval and Function are blocked.',

  code: "// Content-Security-Policy: script-src 'self' (no 'unsafe-eval')",
  run({ toast, button, log }) {
    button('Run with eval blocked', () => {
      const realEval = globalThis.eval;
      const realFunction = globalThis.Function;
      const blocked = () => {
        throw new Error('dynamic code blocked');
      };
      globalThis.eval = blocked as typeof eval;
      globalThis.Function = blocked as unknown as FunctionConstructor;
      try {
        const handle = toast('No eval needed', { duration: 0 });
        handle.update({ message: 'Updated without eval' });
        handle.dismiss();
        log('show, update and dismiss worked');
      } catch (error) {
        log(`failed: ${(error as Error).message}`);
      } finally {
        globalThis.eval = realEval;
        globalThis.Function = realFunction;
      }
    });
  },
});
