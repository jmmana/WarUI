import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F21',
  title: 'Timer lifecycle events and injectable clock',
  description:
    'Drive toast timing with a virtual clock and read every timer event.',
  expectedBehavior:
    'The toast only progresses when you advance the clock. The log lists start, pause, resume, reset and timeout in order, and the trace shows each duration step.',

  code: 'const clock = createVirtualClock();\ncreateToaster({ clock, debugTiming: true, onTimer: (e) => console.log(e.type) });',
  run({ toast, button, log, create, store, toasterId, virtualClock }) {
    const clock = virtualClock();
    create({
      id: toasterId,
      bufferBeforeMount: false,
      clock,
      debugTiming: true,
      onTimer: (event) => log(`${event.type} (${event.remaining} ms left)`),
    });
    let id = '';
    button('Show 5 s toast', () => {
      id = toast('Virtual time', { duration: 5000 }).id;
      log(
        store
          .getTimingTrace(id)
          .map((s) => `${s.step}=${s.value}`)
          .join(' '),
      );
    });
    button('+1 s', () => clock.advance(1000));
    button('+100 ms', () => clock.advance(100));
    button('Pause / resume', () => {
      if (store.getPauseReasons(id).length) store.resume(id);
      else store.pause(id);
    });
  },
});
