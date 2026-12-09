import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F14',
  'Batched Imperative Updates',
  'Many calls in a row render once.',
  {
    setup: ({ s, log, button }) => {
      button('20 updates', async () => {
        await s.updateComplete;
        const before = s.getDiagnostics().renders;
        for (let i = 0; i < 20; i++) s.updateStep('cart', { badge: i });
        await s.updateComplete;
        log(`${s.getDiagnostics().renders - before} render`);
      });
    },
    code: "button('20 updates', async () => { await s.updateComplete; const before = s.getDiagnostics().renders; for (let i = 0; i < 20; i++) s.updateStep('cart', { badge: i }); await s.updateComplete; log(`${s.getDiagnostics().renders - before} render`); });",
  },
);
