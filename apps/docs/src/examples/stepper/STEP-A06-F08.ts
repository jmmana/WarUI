import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F08',
  'Collapse Transition for Vertical Steppers',
  'Inline panels unfold under their header.',
  {
    attributes: [
      ['transition', 'collapse'],
      ['orientation', 'vertical'],
      ['inline-content', true],
    ],
    setup: ({ s, log, button }) => {
      const panel = () =>
        s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;
      s.transition = 'collapse';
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
    code: "const panel = () => s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;\ns.transition = 'collapse';\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(`animation ${getComputedStyle(panel()).animationName}`); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; log(`animation ${getComputedStyle(panel()).animationName}`); });",
  },
);
