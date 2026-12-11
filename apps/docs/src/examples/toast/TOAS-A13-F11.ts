import { check, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F11',
  title: 'Test mode: animation and motion determinism',
  description: 'Tests see final states at once.',
  expectedBehavior:
    'With testMode the toast is visible immediately and removed immediately, with reduced motion forced.',
  controls: [check('on', 'testMode', true)],
  code: "createToaster({ testMode: { animations: 'none', reducedMotion: true } });",
  run({ toast, button, log, create, toasterId, values }) {
    const store = create({
      id: toasterId,
      bufferBeforeMount: false,
      enterDuration: 400,
      exitDuration: 400,
      testMode: values.on ? { animations: 'none', reducedMotion: true } : false,
    });
    button('Show and dismiss', () => {
      const handle = toast('Test mode');
      log(`state right after show: ${store.getState(handle.id)}`);
      handle.dismiss();
      log(
        `state right after dismiss: ${store.getState(handle.id) ?? 'removed'}`,
      );
    });
  },
});
