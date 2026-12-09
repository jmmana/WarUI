import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F18',
  'Status Transition Animations',
  'Markers ease between colours, with the duration set by a token.',
  {
    setup: ({ s, log, button }) => {
      button('Slow', () => {
        s.style.setProperty('--war-stepper-duration', '1s');
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.marker')!)
            .transitionDuration,
        );
      });
      button('Next', () => s.next());
    },
    code: "button('Slow', () => { s.style.setProperty('--war-stepper-duration', '1s'); log(getComputedStyle(s.shadowRoot!.querySelector('.marker')!).transitionDuration); });\nbutton('Next', () => s.next());",
  },
);
