import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F02',
  'Advancement gating modes',
  'validation-mode blocks, warns or ignores.',
  {
    setup: ({ s, log, button }) => {
      s.validators = { cart: () => 'Cart is empty' };
      for (const mode of ['block', 'warn', 'none'] as const)
        button(mode, async () => {
          s.reset();
          s.validationMode = mode;
          await s.updateComplete;
          const moved = await s.next();
          log(`${mode}: moved ${moved}, cart is ${s.statusOf('cart')}`);
        });
    },
    code: "s.validators = { cart: () => 'Cart is empty' };\nfor (const mode of ['block', 'warn', 'none'] as const) button(mode, async () => { s.reset(); s.validationMode = mode; await s.updateComplete; const moved = await s.next(); log(`${mode}: moved ${moved}, cart is ${s.statusOf('cart')}`); });",
  },
);
