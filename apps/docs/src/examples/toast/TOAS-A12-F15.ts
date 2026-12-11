import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F15',
  title: 'Cross-tab history and read-state sync via BroadcastChannel',
  description: 'History and read state follow you between tabs.',
  expectedBehavior:
    'Two toasters on one channel stand in for two tabs: an entry added in one appears in the other, and reading it syncs back.',

  code: "createToaster({ history: { sync: { enabled: true, channelName: 'my-app' } } });",
  run({ button, log, create, toasterId }) {
    const sync = { enabled: true, channelName: 'war-toast-demo-sync' };
    const a = create({ id: toasterId, history: { sync } });
    const b = create({ id: `${toasterId}-b`, history: { sync } });
    button('Dismiss in tab A', () => {
      a.show('From tab A').dismiss();
      log(`tab B has ${b.getHistory().length} entries`);
    });
    button('Mark read in tab B', () => {
      const [entry] = b.getHistory();
      if (entry) b.markRead(entry.id);
      log(`tab A unread: ${a.getUnreadCount()}`);
    });
  },
});
