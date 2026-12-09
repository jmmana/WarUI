import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F19',
  'RTL Mirroring for All Layouts',
  'In right-to-left every layout starts at the right.',
  {
    setup: ({ s, log, button }) => {
      button('RTL', async () => {
        s.dir = 'rtl';
        s.requestUpdate();
        await s.updateComplete;
        const [a, b] = [...s.shadowRoot!.querySelectorAll('[data-header]')].map(
          (n) => n.getBoundingClientRect().x,
        );
        log(`step 1 ${a! > b! ? 'right' : 'left'} of step 2`);
      });
      button('Vertical', () => {
        s.orientation = 'vertical';
      });
      button('Next', () => s.next());
    },
    code: "button('RTL', async () => { s.dir = 'rtl'; s.requestUpdate(); await s.updateComplete; const [a, b] = [...s.shadowRoot!.querySelectorAll('[data-header]')].map((n) => n.getBoundingClientRect().x); log(`step 1 ${a! > b! ? 'right' : 'left'} of step 2`); });\nbutton('Vertical', () => { s.orientation = 'vertical'; });\nbutton('Next', () => s.next());",
  },
);
