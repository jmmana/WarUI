import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F04',
  'Minimal Re-render Budget on State Change',
  'One change causes one render.',
  {
    setup: ({ s, log, button }) => {
      button('Move', async () => {
        await s.updateComplete;
        const before = s.getDiagnostics().renders;
        s.setCompleted('cart', true);
        s.updateStep('pay', { badge: 1 });
        await s.updateComplete;
        log(`two changes, ${s.getDiagnostics().renders - before} render`);
      });
    },
    code: "button('Move', async () => { await s.updateComplete; const before = s.getDiagnostics().renders; s.setCompleted('cart', true); s.updateStep('pay', { badge: 1 }); await s.updateComplete; log(`two changes, ${s.getDiagnostics().renders - before} render`); });",
  },
);
