import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F04',
  'Memory and cleanup',
  'Removing the field stops its timers and listeners.',
  {
    attributes: [['revealable', true]],
    sample: 'demo-only-value',
    setup: ({ field, button, log }) => {
      field.retryAfter = 60;
      button('Remove field', () => {
        field.show();
        field.remove();
        log(`Removed. visible=${field.visible}`);
      });
    },
  },
);
