import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F10',
  'Connector Fill from Step Progress',
  'The connector fills as the step progresses.',
  {
    setup: ({ s, log, button }) => {
      for (const value of [30, 70, 100])
        button(`${value}%`, async () => {
          s.updateStep('cart', { progress: value });
          await new Promise((done) => setTimeout(done, 60));
          log(
            `connector at ${s.shadowRoot!.querySelector<HTMLElement>('.connector')!.style.getPropertyValue('--_c')}%`,
          );
        });
    },
    code: "for (const value of [30, 70, 100]) button(`${value}%`, async () => { s.updateStep('cart', { progress: value }); await new Promise((done) => setTimeout(done, 60)); log(`connector at ${s.shadowRoot!.querySelector<HTMLElement>('.connector')!.style.getPropertyValue('--_c')}%`); });",
  },
);
