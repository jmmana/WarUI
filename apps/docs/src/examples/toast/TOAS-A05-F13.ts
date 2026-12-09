import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F13',
  title: 'Duplicate Resolution Strategies',
  description: 'Decide what a duplicate does.',
  expectedBehavior:
    'replace swaps the text in place, ignore drops the new one, stack adds another.',
  code: "toast(message, { dedupeKey: 'status', dedupeStrategy: 'replace' });",
  run({ toast, button }) {
    let n = 0;
    for (const strategy of ['replace', 'ignore'] as const)
      button(strategy, () =>
        toast(`Status ${++n}`, {
          dedupeKey: strategy,
          dedupeStrategy: strategy,
          duration: 6000,
        }),
      );
    button('stack', () => toast(`Status ${++n}`, { duration: 6000 }));
  },
});
