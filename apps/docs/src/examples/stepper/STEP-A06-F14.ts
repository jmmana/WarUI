import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F14',
  'Detached Content Rendering',
  'Content can live outside the stepper and follow war-step-change.',
  {
    setup: ({ s, stage, log, button, el }) => {
      const outside = el('section', 'Cart help', {
        'aria-label': 'Step help',
        style: 'border:1px dashed;padding:.5rem',
      });
      stage.append(outside);
      s.on('step-change', (event) => {
        outside.textContent = `Help for ${event.detail.step}`;
      });
      button('Next', async () => {
        await s.next();
        log(outside.textContent);
      });
    },
    code: "const outside = el('section', 'Cart help', { 'aria-label': 'Step help', style: 'border:1px dashed;padding:.5rem' });\nstage.append(outside);\ns.on('step-change', (event) => { outside.textContent = `Help for ${event.detail.step}`; });\nbutton('Next', async () => { await s.next(); log(outside.textContent); });",
  },
);
