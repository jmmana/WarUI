import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F19',
  'Localized Accessible Names and Live Announcements',
  'Names and announcements follow the locale.',
  {
    setup: ({ s, log, button }) => {
      s.removeAttribute('label');
      s.label = '';
      s.on('announce', (event) => log(event.detail.message));
      button('Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 300));
        log(s.shadowRoot!.querySelector('ol')!.getAttribute('aria-label'));
        await s.next();
      });
    },
    code: "s.removeAttribute('label');\ns.label = '';\ns.on('announce', (event) => log(event.detail.message));\nbutton('Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 300)); log(s.shadowRoot!.querySelector('ol')!.getAttribute('aria-label')); await s.next(); });",
  },
);
