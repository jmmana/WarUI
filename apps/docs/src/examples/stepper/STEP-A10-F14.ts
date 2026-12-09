import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F14',
  'Motion Tokens and Reduced Motion',
  'Duration and easing are tokens, off when motion is reduced.',
  {
    setup: ({ s, log, button }) => {
      button('1s', () => {
        s.style.setProperty('--war-stepper-duration', '1s');
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.marker')!)
            .transitionDuration,
        );
      });
      button('Reduce', async () => {
        s.motion = 'reduce';
        await s.updateComplete;
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.marker')!)
            .transitionDuration,
        );
      });
    },
    code: "button('1s', () => { s.style.setProperty('--war-stepper-duration', '1s'); log(getComputedStyle(s.shadowRoot!.querySelector('.marker')!).transitionDuration); });\nbutton('Reduce', async () => { s.motion = 'reduce'; await s.updateComplete; log(getComputedStyle(s.shadowRoot!.querySelector('.marker')!).transitionDuration); });",
  },
);
