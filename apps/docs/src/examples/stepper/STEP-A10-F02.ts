import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F02',
  'Scoped Token Overrides',
  'Tokens on a container reach only steppers inside it.',
  {
    setup: ({ s, stage, log, button, el, make }) => {
      const box = el('div', '', { style: '--war-stepper-marker-radius:0' });
      stage.append(box);
      const inside = make();
      box.append(inside);
      button('Compare', async () => {
        await inside.updateComplete;
        log(
          `${getComputedStyle(s.shadowRoot!.querySelector('.marker')!).borderRadius} vs ${getComputedStyle(inside.shadowRoot!.querySelector('.marker')!).borderRadius}`,
        );
      });
    },
    code: "const box = el('div', '', { style: '--war-stepper-marker-radius:0' });\nstage.append(box);\nconst inside = make();\nbox.append(inside);\nbutton('Compare', async () => { await inside.updateComplete; log(`${getComputedStyle(s.shadowRoot!.querySelector('.marker')!).borderRadius} vs ${getComputedStyle(inside.shadowRoot!.querySelector('.marker')!).borderRadius}`); });",
  },
);
