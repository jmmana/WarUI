import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F03',
  'Programmatic goTo by Index or Id',
  'goTo takes a number or an id.',
  {
    setup: ({ s, log, button }) => {
      button('goTo(2)', async () => {
        await s.goTo(2);
        log(s.getState().id);
      });
      button('goTo("cart")', async () => {
        await s.goTo('cart');
        log(s.getState().id);
      });
    },
    code: "button('goTo(2)', async () => { await s.goTo(2); log(s.getState().id); });\nbutton('goTo(\"cart\")', async () => { await s.goTo('cart'); log(s.getState().id); });",
  },
);
