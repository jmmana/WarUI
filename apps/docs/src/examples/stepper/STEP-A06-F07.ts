import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F07',
  'Direction-Aware Slide Transition',
  'Panels slide from the side matching the direction.',
  {
    attributes: [['transition', 'slide']],
    setup: ({ s, log, button }) => {
      const panel = () =>
        s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;
      s.transition = 'slide';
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
    code: "const panel = () => s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!;\ns.transition = 'slide';\nbutton('Next', async () => { await s.next(); await s.updateComplete; log(`animation ${getComputedStyle(panel()).animationName}`); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; log(`animation ${getComputedStyle(panel()).animationName}`); });",
  },
);
