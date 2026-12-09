import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F03',
  'Message Interpolation and Formatter Hook',
  'Messages take placeholders, and markerFormat formats numbers your way.',
  {
    setup: ({ s, log, button }) => {
      const marks = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.marker')]
            .map((m) => m.textContent!.trim())
            .join(' '),
        );
      s.messages = { stepperAnnounce: '{name} ({index}/{count})' };
      s.on('announce', (event) => log(event.detail.message));
      button('Next', () => s.next());
      button('Formatter', async () => {
        s.markerFormat = (n) => `0${n}`;
        await s.updateComplete;
        marks();
      });
    },
    code: "const marks = () => log([...s.shadowRoot!.querySelectorAll('.marker')].map((m) => m.textContent!.trim()).join(' '));\ns.messages = { stepperAnnounce: '{name} ({index}/{count})' };\ns.on('announce', (event) => log(event.detail.message));\nbutton('Next', () => s.next());\nbutton('Formatter', async () => { s.markerFormat = (n) => `0${n}`; await s.updateComplete; marks(); });",
  },
);
