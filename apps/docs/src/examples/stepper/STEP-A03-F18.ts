import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F18',
  'Programmatic validation API and event stream',
  'validate() and validateAll() run on demand and emit war-validate.',
  {
    setup: ({ s, log, button }) => {
      s.validators = { pay: () => 'No payment method' };
      s.on('validate', (event) =>
        log(`${event.detail.step}: ${event.detail.ok}`),
      );
      button('validate("pay")', () => s.validate('pay'));
      button('validateAll()', async () => {
        log(`failed: ${(await s.validateAll()).join()}`);
      });
    },
    code: "s.validators = { pay: () => 'No payment method' };\ns.on('validate', (event) => log(`${event.detail.step}: ${event.detail.ok}`));\nbutton('validate(\"pay\")', () => s.validate('pay'));\nbutton('validateAll()', async () => { log(`failed: ${(await s.validateAll()).join()}`); });",
  },
);
