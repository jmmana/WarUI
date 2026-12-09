import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F20',
  'Accessible validation announcements and focus strategy',
  'Failures are announced and focus moves to the error summary.',
  {
    attributes: [['focus-target', 'panel']],
    setup: ({ s, log, button }) => {
      s.validators = { cart: () => 'Cart is empty' };
      s.on('announce', (event) => log(`announced: ${event.detail.message}`));
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        await new Promise((done) => setTimeout(done, 40));
        log(`focus on: ${s.shadowRoot!.activeElement?.className}`);
      });
    },
    code: "s.validators = { cart: () => 'Cart is empty' };\ns.on('announce', (event) => log(`announced: ${event.detail.message}`));\nbutton('Next', async () => { await s.next(); await s.updateComplete; await new Promise((done) => setTimeout(done, 40)); log(`focus on: ${s.shadowRoot!.activeElement?.className}`); });",
  },
);
