import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F19',
  'Reduced motion support',
  'Reduced motion removes transitions.',
  {
    attributes: [['transition', 'slide']],
    setup: ({ s, log, button }) => {
      button('Reduce', async () => {
        s.motion = 'reduce';
        await s.updateComplete;
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.marker')!)
            .transitionDuration,
        );
      });
      button('Next', () => s.next());
    },
    code: "button('Reduce', async () => { s.motion = 'reduce'; await s.updateComplete; log(getComputedStyle(s.shadowRoot!.querySelector('.marker')!).transitionDuration); });\nbutton('Next', () => s.next());",
  },
);
