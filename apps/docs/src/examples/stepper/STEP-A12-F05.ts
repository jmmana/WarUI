import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F05',
  'Collapsed Header Mode with Overflow Summary',
  'Hundreds of steps collapse to a few headers.',
  {
    attributes: [['max-visible', '7']],
    setup: ({ s, log, button }) => {
      s.steps = Array.from({ length: 200 }, (_, i) => ({
        id: `s${i + 1}`,
        label: `Step ${i + 1}`,
        content: `Content ${i + 1}`,
      }));
      button('Count', async () => {
        await s.goTo(99);
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelectorAll('[data-header]').length} headers for ${s.getState().count} steps`,
        );
      });
    },
    code: "s.steps = Array.from({ length: 200 }, (_, i) => ({ id: `s${i + 1}`, label: `Step ${i + 1}`, content: `Content ${i + 1}` }));\nbutton('Count', async () => { await s.goTo(99); await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('[data-header]').length} headers for ${s.getState().count} steps`); });",
  },
);
