import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F13',
  'Screen reader announcement transcript',
  'Every announcement the live region would speak is captured into a transcript.',
  {
    setup: ({ s, log, button }) => {
      let last = '';
      s.on('announce', (event) => {
        const { message } = event.detail;
        // Identical consecutive announcements are spoken once.
        if (message !== last) log(`announce: ${message}`);
        last = message;
      });
      button('Next', () => s.next());
      button('Back', () => s.back());
      button('Spanish', () => {
        s.locale = 'es';
      });
      button('Custom template', () => {
        s.messages = { stepperAnnounce: 'Now on {name}' };
      });
    },
    code: "s.on('announce', (event) => log('announce: ' + event.detail.message));\nbutton('Next', () => s.next());\nbutton('Custom template', () => { s.messages = { stepperAnnounce: 'Now on {name}' }; });",
  },
);
