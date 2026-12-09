import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F02',
  'Generic Step Data and Typed Events',
  'data holds any value, read back with your type.',
  {
    setup: ({ s, button, el }) => {
      s.updateStep('cart', { data: { total: 12 } });
      s.panelTemplate = ({ step }) =>
        el(
          'p',
          `total ${(step.data as { total: number } | undefined)?.total ?? 0}`,
        );
      button('Next', () => s.next());
    },
    code: "s.updateStep('cart', { data: { total: 12 } });\ns.panelTemplate = ({ step }) => el('p', `total ${(step.data as { total: number } | undefined)?.total ?? 0}`);\nbutton('Next', () => s.next());",
  },
);
