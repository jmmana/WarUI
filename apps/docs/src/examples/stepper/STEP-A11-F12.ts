import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F12',
  'Selective Serialisation & Redaction',
  'redact leaves named keys out of the snapshot.',
  {
    setup: ({ s, log, button }) => {
      s.redact = ['password', 'pay'];
      button('Fill', () => {
        s.setValue('cart', { user: 'ada', password: 'secret' });
        s.setValue('pay', { card: '4111' });
        log(s.getSnapshot().values);
      });
    },
    code: "s.redact = ['password', 'pay'];\nbutton('Fill', () => { s.setValue('cart', { user: 'ada', password: 'secret' }); s.setValue('pay', { card: '4111' }); log(s.getSnapshot().values); });",
  },
);
