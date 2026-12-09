import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F16',
  title: 'Timer Pause on Interaction',
  description: 'The countdown stops while the toast is being used.',
  expectedBehavior:
    'Hover or focus freezes the bar; leaving resumes it. The log shows each pause and resume.',
  code: "toaster.progress = 'bar';",
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'bar');
    store.on('paused', () => log('paused'));
    store.on('resumed', () => log('resumed'));
    button('Show toast', () => toast('Hover me', { duration: 6000 }));
  },
});
