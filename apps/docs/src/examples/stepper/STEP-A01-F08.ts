import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F08',
  'Custom Step Payloads',
  'data carries your own object, available to templates and events.',
  {
    setup: ({ s, log, button, el }) => {
      s.updateStep('cart', { data: { total: 84 } });
      s.panelTemplate = ({ step }) =>
        el('p', `${step.label}: payload ${JSON.stringify(step.data ?? {})}`);
      s.on('step-change', (event) => log(event.detail.step));
      button('Next', () => s.next());
    },
    code: "s.updateStep('cart', { data: { total: 84 } });\ns.panelTemplate = ({ step }) => el('p', `${step.label}: payload ${JSON.stringify(step.data ?? {})}`);\ns.on('step-change', (event) => log(event.detail.step));\nbutton('Next', () => s.next());",
  },
);
