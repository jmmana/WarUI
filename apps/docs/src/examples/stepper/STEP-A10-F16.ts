import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F16',
  'Cascade Layers for Predictable Overrides',
  'Page rules in any layer beat the component defaults on parts.',
  {
    setup: ({ s, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          `@layer base, brand; @layer brand { .l-${stage.className}::part(indicator) { border-color: crimson; } }`,
        ),
      );
      button('Apply layer', () => {
        s.classList.add(`l-${stage.className}`);
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.marker')!)
            .borderTopColor,
        );
      });
    },
    code: "stage.append(el('style', `@layer base, brand; @layer brand { .l-${stage.className}::part(indicator) { border-color: crimson; } }`));\nbutton('Apply layer', () => { s.classList.add(`l-${stage.className}`); log(getComputedStyle(s.shadowRoot!.querySelector('.marker')!).borderTopColor); });",
  },
);
