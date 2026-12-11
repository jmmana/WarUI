import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F09',
  title: 'Advance and flush timer utilities',
  description: 'Move virtual time forward and finish every pending timer.',
  expectedBehavior:
    'advance moves time by a step. flush runs all pending timers, so the toast and its exit animation finish at once.',

  code: 'advanceToastTimers(1000);\nflushToasts();\nawait waitForToastIdle(toaster);',
  run({ toast, button, log, create, toasterId, virtualClock }) {
    const clock = virtualClock();
    create({ id: toasterId, bufferBeforeMount: false, clock });
    button('Show toast', () => toast('Utilities', { duration: 3000 }));
    button('advance 1 s', () => {
      clock.advance(1000);
      log(`toasts: ${toast.getSnapshot().length}`);
    });
    button('flush', () => {
      log(`flushed ${clock.flush()} ms, toasts: ${toast.getSnapshot().length}`);
    });
  },
});
