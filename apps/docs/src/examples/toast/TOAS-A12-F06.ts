import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F06',
  title: 'Read/unread state and unread badge',
  description: 'Unread entries are bold and counted in a badge.',
  expectedBehavior:
    'The badge shows the unread count and updates as entries are read.',

  code: '<war-toast-badge toaster-id="default" max="99"></war-toast-badge>',
  run({ toast, button, create, toasterId, region }) {
    create({ id: toasterId, history: true });
    const center = region.ownerDocument.createElement('war-toast-center');
    center.setAttribute('toaster-id', toasterId);
    const badge = region.ownerDocument.createElement('war-toast-badge');
    badge.setAttribute('toaster-id', toasterId);
    region.before(badge, center);
    let n = 0;
    button('Add notification', () => toast(`Notification ${++n}`).dismiss());
  },
});
