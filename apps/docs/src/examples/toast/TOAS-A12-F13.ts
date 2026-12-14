import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F13',
  title: 'History time-to-live expiry',
  description: 'Old entries remove themselves.',
  expectedBehavior:
    'Entries older than the time-to-live disappear; onEvict reports reason ttl.',
  controls: [text('ttl', 'ttlMs', '4000')],
  code: 'createToaster({ history: { ttlMs: 5000, pruneIntervalMs: 1000 } });',
  run({ toast, button, log, create, toasterId, values }) {
    create({
      id: toasterId,
      history: {
        ttlMs: Number(values.ttl),
        pruneIntervalMs: 500,
        onEvict: (entry, why) => log(`evicted "${entry.message}" (${why})`),
      },
    });
    button('Add entry', () => {
      toast('Expires soon').dismiss();
      log(`entries: ${toast.getHistory().length}`);
    });
    button('Count', () => log(`entries: ${toast.getHistory().length}`));
  },
});
