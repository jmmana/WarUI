import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F08',
  title: 'Deduplication keys and strategies',
  description: 'Collapse repeated notifications.',
  expectedBehavior:
    'ignore keeps the first, replace changes its text, count adds a counter.',
  controls: [
    choice('strategy', 'Strategy', 'count', ['ignore', 'replace', 'count']),
  ],
  code: "toast('Offline', { dedupeKey: 'net', dedupeStrategy: 'count' });",
  run({ toast, button, log, values }) {
    let attempt = 0;
    button('Lose connection', () => {
      const handle = toast(`Offline (event ${++attempt})`, {
        dedupeKey: 'net',
        dedupeStrategy: values.strategy as 'ignore' | 'replace' | 'count',
      });
      log(`count ${handle.count}`);
    });
  },
});
