import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F20',
  title: 'Scoped toaster instances and pre-mount buffering',
  description: 'Separate regions; toasts wait until their region mounts.',
  expectedBehavior:
    'Show before mounting stays queued, then appears when you mount.',

  code: "const side = createToaster({ id: 'side' });\nside.show('Buffered');\n// later: <war-toaster toaster-id=\"side\"></war-toaster>",
  run({ create, button, log, region, toasterId }) {
    const side = `${toasterId}-side`;
    create({ id: side }).destroy();
    const scoped = create({ id: side });
    button('Show before mount', () => {
      const handle = scoped.show('Buffered toast', { duration: 0 });
      log(`state: ${handle.state}`);
    });
    button('Mount side region', () => {
      const element = region.ownerDocument.createElement('war-toaster');
      element.setAttribute('toaster-id', side);
      element.setAttribute('position', 'top-end');
      element.setAttribute('aria-label', 'Side notifications');
      region.after(element);
    });
  },
});
