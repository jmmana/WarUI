import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F09',
  'Transition Duration, Easing and CSS Variables',
  'Tokens set duration and easing.',
  {
    attributes: [['transition', 'fade']],
    setup: ({ s, log, button }) => {
      s.transition = 'fade';
      button('Slow ease-in', () => {
        s.style.setProperty('--war-stepper-duration', '1.2s');
        s.style.setProperty('--war-stepper-easing', 'ease-in');
      });
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        const style = getComputedStyle(
          s.shadowRoot!.querySelector('.panel:not([hidden])')!,
        );
        log(`${style.animationDuration} ${style.animationTimingFunction}`);
      });
    },
    code: "s.transition = 'fade';\nbutton('Slow ease-in', () => { s.style.setProperty('--war-stepper-duration', '1.2s'); s.style.setProperty('--war-stepper-easing', 'ease-in'); });\nbutton('Next', async () => { await s.next(); await s.updateComplete; const style = getComputedStyle(s.shadowRoot!.querySelector('.panel:not([hidden])')!); log(`${style.animationDuration} ${style.animationTimingFunction}`); });",
  },
);
