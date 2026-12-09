import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F20',
  'Layout Transition Animation & Reduced Motion',
  'Connector fill and panels animate, unless motion is reduced.',
  {
    attributes: [['transition', 'slide']],
    setup: ({ s, log, button }) => {
      s.transition = 'slide';
      const read = () =>
        log(
          `${getComputedStyle(s.shadowRoot!.querySelector('.panel:not([hidden])')!).animationName}`,
        );
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        read();
      });
      button('Reduce motion', async () => {
        s.motion = 'reduce';
        await s.updateComplete;
        read();
      });
    },
    code: "s.transition = 'slide';\nconst read = () => log(`${getComputedStyle(s.shadowRoot!.querySelector('.panel:not([hidden])')!).animationName}`);\nbutton('Next', async () => { await s.next(); await s.updateComplete; read(); });\nbutton('Reduce motion', async () => { s.motion = 'reduce'; await s.updateComplete; read(); });",
  },
);
