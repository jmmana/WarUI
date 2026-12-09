import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F20',
  'Localisable accessibility strings',
  'All spoken texts can be translated or replaced.',
  {
    setup: ({ s, log, button }) => {
      s.on('announce', (event) => log(event.detail.message));
      button('Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 200));
        await s.next();
      });
      button('Override', async () => {
        s.messages = { stepperAnnounce: 'Now on {name}' };
        await s.next();
      });
    },
    code: "s.on('announce', (event) => log(event.detail.message));\nbutton('Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 200)); await s.next(); });\nbutton('Override', async () => { s.messages = { stepperAnnounce: 'Now on {name}' }; await s.next(); });",
  },
);
