import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F08',
  'Whole step header template override',
  'headerTemplate replaces the marker and text of a header.',
  {
    setup: ({ s, log, button, el }) => {
      const heads = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('[data-header]')]
            .map((n) => n.textContent!.replace(/\s+/g, ' ').trim().slice(0, 24))
            .join(' | '),
        );
      button('Override', async () => {
        s.headerTemplate = ({ step, status }) =>
          el('span', `${step.label} [${status}]`);
        await s.updateComplete;
        heads();
      });
    },
    code: "const heads = () => log([...s.shadowRoot!.querySelectorAll('[data-header]')].map((n) => n.textContent!.replace(/\\s+/g, ' ').trim().slice(0, 24)).join(' | '));\nbutton('Override', async () => { s.headerTemplate = ({ step, status }) => el('span', `${step.label} [${status}]`); await s.updateComplete; heads(); });",
  },
);
