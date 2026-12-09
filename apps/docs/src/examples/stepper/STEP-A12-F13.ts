import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F13',
  'Reduced-Motion and Zero-Cost Transition Bypass',
  'With reduced motion there is no animation at all.',
  {
    attributes: [
      ['transition', 'slide'],
      ['motion', 'reduce'],
    ],
    setup: ({ s, log, button }) => {
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelector('.panel:not([hidden])')!.getAnimations().length} animations`,
        );
      });
    },
    code: "button('Next', async () => { await s.next(); await s.updateComplete; log(`${s.shadowRoot!.querySelector('.panel:not([hidden])')!.getAnimations().length} animations`); });",
  },
);
