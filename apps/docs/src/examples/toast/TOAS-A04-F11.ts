import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F11',
  title: 'Programmatic Pause, Resume & Remaining Time',
  description: 'Pause and resume timers from code.',
  expectedBehavior:
    'A toast paused by code stays paused after hovering and leaving it, until resume().',
  code: 'toast.pause();\ntoast.resume();',
  run({ toast, region, button }) {
    region.setAttribute('progress', 'text');
    button('Show toast', () =>
      toast('Controlled by code', { duration: 10000 }),
    );
    button('Pause all', () => toast.pause());
    button('Resume all', () => toast.resume());
  },
});
