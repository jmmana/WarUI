import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F10',
  'Cross-step error aggregation panel',
  'getErrors() gathers the errors of all steps for a summary of your own.',
  {
    setup: ({ s, log, button, el }) => {
      const panel = el('ul', '', { slot: 'summary' });
      s.append(panel);
      s.validators = {
        cart: () => 'Cart is empty',
        pay: () => 'No payment method',
      };
      button('Validate all', async () => {
        await s.validateAll();
        panel.replaceChildren(
          ...s.getErrors().map((e) => el('li', `${e.step}: ${e.message}`)),
        );
        log(`${panel.children.length} errors`);
      });
    },
    code: "const panel = el('ul', '', { slot: 'summary' });\ns.append(panel);\ns.validators = { cart: () => 'Cart is empty', pay: () => 'No payment method' };\nbutton('Validate all', async () => { await s.validateAll(); panel.replaceChildren(...s.getErrors().map((e) => el('li', `${e.step}: ${e.message}`))); log(`${panel.children.length} errors`); });",
  },
);
