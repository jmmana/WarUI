import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F04',
  title: 'Memory and cleanup',
  expectedBehavior: 'Removing releases timers; adding again resumes.',
  controls: [],
  attributes: () => [['expires-in', '60']],
  setup: (el, { target, say, button }) => {
    button('Remove', () => {
      el.remove();
      say(`timer: ${el.diagnostics().timer}`);
    });
    button('Add again', () => target.prepend(el));
  },
});
