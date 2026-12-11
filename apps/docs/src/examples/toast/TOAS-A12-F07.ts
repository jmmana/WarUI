import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F07',
  title: 'Mark read/unread actions with keyboard support',
  description: 'Mark entries from buttons or the keyboard.',
  expectedBehavior:
    'Focus an entry, then R toggles read, Delete removes it and Shift+A marks all read.',

  code: 'toast.markRead(id);\ntoast.markUnread(id);\ntoast.markAllRead();',
  run({ toast, button, log, create, toasterId, region }) {
    create({ id: toasterId, history: true });
    const center = region.ownerDocument.createElement('war-toast-center');
    center.setAttribute('toaster-id', toasterId);
    region.before(center);
    toast.subscribeHistory(() => log(`unread: ${toast.getUnreadCount()}`));
    let n = 0;
    button('Add notification', () => toast(`Notification ${++n}`).dismiss());
    button('Mark all read', () => toast.markAllRead());
  },
});
