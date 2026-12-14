import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F19',
  title: 'Native bridge routing, visibility rules and fallback',
  description:
    'Choose when native notifications are used and what happens without permission.',
  expectedBehavior:
    'With fallback history-only and no permission, the toast is not shown but is kept in the history.',
  controls: [
    choice('fallback', 'fallback', 'toast', ['toast', 'history-only']),
  ],
  code: "notificationBridge: { when: 'hidden', fallback: 'history-only', dedupeAcrossTabs: true }",
  run({ toast, button, log, create, toasterId, values }) {
    create({
      id: toasterId,
      history: true,
      notificationBridge: {
        enabled: true,
        when: 'always',
        fallback: String(values.fallback) as 'toast' | 'history-only',
        dedupeAcrossTabs: true,
      },
    });
    button('Show native toast', async () => {
      const { getBridgeCapabilities } = await import('@warlockcode/warui');
      const caps = getBridgeCapabilities();
      toast('Report ready', { native: true });
      log(
        `permission: ${caps.permission}; toasts: ${toast.getSnapshot().length}; history: ${toast.getHistory().length}`,
      );
    });
  },
});
