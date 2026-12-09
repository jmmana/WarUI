import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F10',
  'Reduced-Motion Preference Handling',
  'Reduced motion removes panel animations.',
  {
    attributes: [['transition', 'slide']],
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.panel:not([hidden])')!)
            .animationName,
        );
      button('Next with motion', async () => {
        s.motion = 'full';
        await s.next();
        await s.updateComplete;
        read();
      });
      button('Next reduced', async () => {
        s.motion = 'reduce';
        await s.next();
        await s.updateComplete;
        read();
      });
    },
    code: "const read = () => log(getComputedStyle(s.shadowRoot!.querySelector('.panel:not([hidden])')!).animationName);\nbutton('Next with motion', async () => { s.motion = 'full'; await s.next(); await s.updateComplete; read(); });\nbutton('Next reduced', async () => { s.motion = 'reduce'; await s.next(); await s.updateComplete; read(); });",
  },
);
