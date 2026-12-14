import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F08',
  title: 'Deterministic clock injection',
  description: 'Replace real timers with a virtual clock in tests.',
  expectedBehavior:
    'Nothing expires until the clock is advanced: 4999 ms keeps the toast, 1 ms more removes it.',

  code: 'const clock = createVirtualClock();\nconst toaster = createToaster({ clock });\nclock.advance(4999);',
  run({ toast, button, log, create, toasterId, virtualClock }) {
    const clock = virtualClock();
    create({ id: toasterId, bufferBeforeMount: false, clock });
    button('Show toast', () => {
      const handle = toast('Deterministic', { duration: 5000 });
      log(`pending timers: ${clock.pending}`);
      clock.advance(4999);
      log(`after 4999 ms active: ${handle.isActive()}`);
      clock.advance(1);
      log(`after 5000 ms active: ${handle.isActive()}`);
    });
  },
});
