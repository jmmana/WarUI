import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F06',
  'Fade Transition',
  'Panels fade in.',
  {
    attributes: [['transition', 'fade']],
    setup: ({ s, log, button }) => {
      const panel = () =>
        s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;
      s.transition = 'fade';
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        log(`animation ${getComputedStyle(panel()).animationName}`);
      });
      button('Back', async () => {
        await s.back();
        await s.updateComplete;
        log(`animation ${getComputedStyle(panel()).animationName}`);
      });
    },
    code: "const panel = () => s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;\ns.transition = 'fade';\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(`animation ${getComputedStyle(panel()).animationName}`); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; log(`animation ${getComputedStyle(panel()).animationName}`); });",
  },
);
