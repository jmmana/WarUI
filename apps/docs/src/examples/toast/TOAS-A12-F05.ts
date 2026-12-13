import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F05',
  title: 'Notification centre panel',
  description: 'A panel that lists dismissed toasts.',
  expectedBehavior:
    'The centre shows the history newest first, with an empty message when there is none.',
  controls: [
    choice('placement', 'placement', 'inline', ['inline', 'popover', 'drawer']),
  ],
  code: '<war-toast-center toaster-id="default" placement="inline"></war-toast-center>',
  run({ toast, button, create, toasterId, region, values }) {
    create({ id: toasterId, history: true });
    const center = region.ownerDocument.createElement('war-toast-center');
    center.setAttribute('toaster-id', toasterId);
    center.setAttribute('placement', String(values.placement));
    region.before(center);
    let n = 0;
    button('Add notification', () => toast(`Notification ${++n}`).dismiss());
  },
});
