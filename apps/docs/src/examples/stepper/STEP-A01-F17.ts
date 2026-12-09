import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F17',
  'Stable Keys for Dynamic Lists',
  'Headers are keyed by id, so reordering keeps the same DOM nodes.',
  {
    setup: ({ s, log, button }) => {
      const header = () => s.shadowRoot!.querySelector('[data-header="pay"]')!;
      button('Reorder and compare', async () => {
        const before = header();
        s.moveStep('pay', 0);
        await new Promise((done) => setTimeout(done, 60));
        log(`same node: ${before === header()}`);
      });
    },
    code: "const header = () => s.shadowRoot!.querySelector('[data-header=\"pay\"]')!;\nbutton('Reorder and compare', async () => { const before = header(); s.moveStep('pay', 0); await new Promise((done) => setTimeout(done, 60)); log(`same node: ${before === header()}`); });",
  },
);
