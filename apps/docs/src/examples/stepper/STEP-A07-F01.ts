import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F01',
  'Custom step label template',
  'labelTemplate draws the label from the context.',
  {
    setup: ({ s, log, button }) => {
      const heads = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('[data-header]')]
            .map((n) => n.textContent!.replace(/\s+/g, ' ').trim().slice(0, 24))
            .join(' | '),
        );
      button('Template', async () => {
        s.labelTemplate = ({ index, step }) => `${index + 1}) ${step.label}!`;
        await s.updateComplete;
        heads();
      });
    },
    code: "const heads = () => log([...s.shadowRoot!.querySelectorAll('[data-header]')].map((n) => n.textContent!.replace(/\\s+/g, ' ').trim().slice(0, 24)).join(' | '));\nbutton('Template', async () => { s.labelTemplate = ({ index, step }) => `${index + 1}) ${step.label}!`; await s.updateComplete; heads(); });",
  },
);
