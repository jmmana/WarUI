import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F03',
  'Loading state with async promise auto-resolution',
  'A returned promise shows a spinner and the loading label until it settles.',
  {
    setup: ({ split, log, button }) => {
      split.loadingLabel = 'Saving…';
      split.primaryAction = () => new Promise((done) => setTimeout(done, 1500));
      button(
        'runPrimary()',
        () => void split.runPrimary().then(() => log('settled')),
      );
      button(
        'Toggle menuLoading',
        () => (split.menuLoading = !split.menuLoading),
      );
    },
    code: "split.loadingLabel = 'Saving\u2026';\nsplit.primaryAction = () => new Promise((done) => setTimeout(done, 1500));\nbutton('runPrimary()', () => void split.runPrimary().then(() => log('settled')));\nbutton('Toggle menuLoading', () => (split.menuLoading = !split.menuLoading));",
  },
);
