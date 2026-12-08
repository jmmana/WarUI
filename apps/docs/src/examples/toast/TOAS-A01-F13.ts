import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F13',
  title: 'Pause and resume with the paused state',
  description: 'Hover, focus, a hidden page and code each pause independently.',
  expectedBehavior: 'The remaining time is kept while paused.',

  code: 'toast.pause();\ntoast.resume();',
  run({ toast, button, log }) {
    let id = '';
    button('Show', () => {
      id = toast('Hover me or press Pause', { duration: 6000 }).id;
    });
    button('Pause', () => {
      toast.pause();
      log(`remaining ${toast.getRemaining(id)} ms`);
    });
    button('Resume', () => toast.resume());
  },
});
