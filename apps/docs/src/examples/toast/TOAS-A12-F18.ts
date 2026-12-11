import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F18',
  title: 'Opt-in browser Notification API bridge',
  description: 'Also send a native notification for chosen toasts.',
  expectedBehavior:
    'After you grant permission, a toast with native: true also appears as a system notification while the page is in the background.',

  code: "createToaster({ notificationBridge: { enabled: true, when: 'hidden' } });\ntoast('Build done', { native: true });",
  run({ toast, button, log, create, toasterId }) {
    create({
      id: toasterId,
      notificationBridge: {
        enabled: true,
        when: 'always',
        dedupeAcrossTabs: false,
      },
    });
    button('Request permission', async () => {
      const { requestNotificationPermission } =
        await import('@warlockcode/warui');
      log(`permission: ${await requestNotificationPermission()}`);
    });
    button('Show native toast', () => toast('Build done', { native: true }));
  },
});
