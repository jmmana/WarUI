import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F20',
  title: 'Virtualised notification centre for large histories',
  description: 'Only visible rows are in the DOM.',
  expectedBehavior:
    'With 2000 entries only a few dozen rows exist at a time; scrolling swaps them.',

  code: '<war-toast-center virtualize="auto" estimated-row-height="48" overscan="5"></war-toast-center>',
  run({ toast, button, log, create, toasterId, region }) {
    create({ id: toasterId, history: true });
    const center = region.ownerDocument.createElement('war-toast-center');
    center.setAttribute('toaster-id', toasterId);
    center.setAttribute('virtualize', 'true');
    region.before(center);
    button('Add 2000 entries', () => {
      for (let i = 1; i <= 2000; i++)
        toast(`Entry ${i}`, { history: true }).dismiss();
      log(`history: ${toast.getHistory().length}`);
    });
    button('Count rendered rows', () =>
      log(
        `rendered rows: ${center.shadowRoot?.querySelectorAll('[part="entry"]').length ?? 0}`,
      ),
    );
  },
});
