import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F08',
  title: 'Open request queue',
  expected:
    'Queue three requests: they open in order and a cancelled one never opens.',
  outside: [
    [
      'Queue three',
      async (s, k) => {
        const { createBottomSheetQueue } = await import('@warlockcode/warui');
        const queue = createBottomSheetQueue();
        const entries = ['first', 'second', 'third'].map((name) =>
          queue.open(s, name),
        );
        entries.forEach(
          (entry, i) =>
            void entry.result.then((r) =>
              k.log(`request ${i + 1} ${r.cancelled ? 'cancelled' : 'done'}`),
            ),
        );
        s.addEventListener('war-after-open', () =>
          k.log(`showing ${String(s.sessionData)}`),
        );
        entries[1]?.cancel();
      },
    ],
  ],
});
