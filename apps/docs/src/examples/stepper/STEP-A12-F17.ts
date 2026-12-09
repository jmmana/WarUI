import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F17',
  'Keyed Reconciliation for Dynamic Step Lists',
  'Inserting a step keeps the other header nodes.',
  {
    setup: ({ s, log, button }) => {
      button('Insert', async () => {
        const before = s.shadowRoot!.querySelector('[data-header="pay"]');
        s.addStep({ id: `n${s.steps.length}`, label: 'New' }, 1);
        await new Promise((done) => setTimeout(done, 60));
        log(
          `same node: ${before === s.shadowRoot!.querySelector('[data-header="pay"]')}`,
        );
      });
    },
    code: "button('Insert', async () => { const before = s.shadowRoot!.querySelector('[data-header=\"pay\"]'); s.addStep({ id: `n${s.steps.length}`, label: 'New' }, 1); await new Promise((done) => setTimeout(done, 60)); log(`same node: ${before === s.shadowRoot!.querySelector('[data-header=\"pay\"]')}`); });",
  },
);
