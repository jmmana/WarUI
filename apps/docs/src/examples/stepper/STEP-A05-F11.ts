import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F11',
  'Step Badges',
  'badge adds a small count to a marker.',
  {
    setup: ({ s, button }) => {
      button('Add badges', () => {
        s.updateStep('cart', { badge: 3 });
        s.updateStep('pay', { badge: 'new' });
      });
      button('Clear', () => {
        s.updateStep('cart', { badge: undefined });
        s.updateStep('pay', { badge: undefined });
      });
    },
    code: "button('Add badges', () => { s.updateStep('cart', { badge: 3 }); s.updateStep('pay', { badge: 'new' }); });\nbutton('Clear', () => { s.updateStep('cart', { badge: undefined }); s.updateStep('pay', { badge: undefined }); });",
  },
);
