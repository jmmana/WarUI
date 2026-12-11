import { check, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F07',
  title: 'Reduced-motion and animation-unavailable degradation',
  description: 'Toasts work when animation is off or missing.',
  expectedBehavior:
    'With animation disabled the toast appears and goes instantly; lifecycle events still fire.',
  controls: [check('disable', 'Disable Web Animations', true)],
  code: '// Web Animations missing: toasts still show, dismiss and emit events.',
  run({ toast, button, log, store, values }) {
    button('Run without animations', () => {
      const proto = HTMLElement.prototype as unknown as { animate?: unknown };
      const original = proto.animate;
      if (values.disable) proto.animate = undefined;
      store.on('removed', () => log('removed event fired'));
      const handle = toast('No animation available', { duration: 0 });
      log(`animate available: ${String(typeof proto.animate === 'function')}`);
      setTimeout(() => {
        handle.dismiss();
        proto.animate = original;
      }, 500);
    });
  },
});
