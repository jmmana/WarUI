import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F17',
  title: 'Cross-tab conflict resolution and deduplication',
  description: 'Decide which copy wins when two tabs disagree.',
  expectedBehavior:
    'When both tabs record the same id, the conflict handler runs and the winner is kept in both.',

  code: "history: { sync: { enabled: true, conflictStrategy: 'lww', onSyncConflict } }",
  run({ button, log, create, toasterId }) {
    const sync = {
      enabled: true,
      channelName: 'war-toast-demo-conflict',
      conflictStrategy: 'lww' as const,
      onSyncConflict: () => log('conflict: last write wins'),
    };
    const a = create({ id: toasterId, history: { sync } });
    const b = create({ id: `${toasterId}-b`, history: { sync } });
    button('Same id in both tabs', () => {
      a.show('From A', { id: 'same' }).dismiss();
      b.show('From B', { id: 'same' }).dismiss();
      log(
        `A keeps "${a.getEntry('same')?.message}", B keeps "${b.getEntry('same')?.message}"`,
      );
    });
  },
});
