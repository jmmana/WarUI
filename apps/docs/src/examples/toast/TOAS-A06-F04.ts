import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F04',
  title: 'Independent Enter and Exit Transitions',
  description: 'Use one transition to enter and another to leave.',
  expectedBehavior: 'It slides in and shrinks out.',
  code: '<war-toaster transition="slide" exit-transition="scale"></war-toaster>',
  run({ toast, region, button }) {
    region.setAttribute('exit-transition', 'scale');
    region.setAttribute('exit-duration', '500');
    button('Show toast', () =>
      toast('Slide in, scale out', { duration: 1500 }),
    );
  },
});
