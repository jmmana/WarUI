import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F06',
  'Density Modes',
  'density sizes the controls.',
  {
    setup: ({ s, log, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, async () => {
          s.density = density;
          await s.updateComplete;
          log(
            `${density}: ${Math.round(s.shadowRoot!.querySelector('.actions button')!.getBoundingClientRect().height)}px buttons`,
          );
        });
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const) button(density, async () => { s.density = density; await s.updateComplete; log(`${density}: ${Math.round(s.shadowRoot!.querySelector('.actions button')!.getBoundingClientRect().height)}px buttons`); });",
  },
);
