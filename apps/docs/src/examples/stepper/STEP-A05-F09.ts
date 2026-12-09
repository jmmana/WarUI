import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F09',
  'Per-Step Percentage Progress Ring',
  'progress draws a ring around the marker.',
  {
    setup: ({ s, log, button }) => {
      for (const value of [25, 60, 100])
        button(`${value}%`, async () => {
          s.updateStep('cart', { progress: value });
          await new Promise((done) => setTimeout(done, 60));
          log(
            `ring at ${s.shadowRoot!.querySelector<HTMLElement>('.ring')!.style.getPropertyValue('--_p')}%`,
          );
        });
    },
    code: "for (const value of [25, 60, 100]) button(`${value}%`, async () => { s.updateStep('cart', { progress: value }); await new Promise((done) => setTimeout(done, 60)); log(`ring at ${s.shadowRoot!.querySelector<HTMLElement>('.ring')!.style.getPropertyValue('--_p')}%`); });",
  },
);
