import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F10',
  title: 'SSR safety and pre-hydration call queue',
  description: 'Calls made before a region exists are kept.',
  expectedBehavior: 'Toasts called early appear once the region mounts.',
  code: 'createToaster({ id, bufferBeforeMount: true });',
  run({ toast, region, button, log, create }) {
    button('Call before mount', () => {
      const early = create({ id: 'ssr-early', bufferBeforeMount: true });
      early.show('Sent before mount', { duration: 60000 });
      log(`before mount, waiting: ${early.getSnapshot().length}`);
      const late = region.ownerDocument.createElement('war-toaster');
      late.setAttribute('toaster-id', 'ssr-early');
      region.after(late);
      setTimeout(() => {
        log(
          `after mount, visible: ${late.shadowRoot!.querySelectorAll('[data-toast-id]').length}`,
        );
        late.remove();
        early.destroy();
      }, 200);
    });
  },
});
