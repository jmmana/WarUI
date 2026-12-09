import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F06',
  'Step Icons',
  'icon replaces the number of a pending or current step.',
  {
    setup: ({ s, button }) => {
      for (const [id, icon] of [
        ['cart', '🛒'],
        ['address', '🏠'],
        ['pay', '💳'],
        ['review', '👀'],
      ] as const)
        s.updateStep(id, { icon });
      button('Next', () => s.next());
    },
    code: "for (const [id, icon] of [['cart', '🛒'], ['address', '🏠'], ['pay', '💳'], ['review', '👀']] as const) s.updateStep(id, { icon });\nbutton('Next', () => s.next());",
  },
);
