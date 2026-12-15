import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F16',
  'Debug overlay: request timeline',
  'With debug on, getDebugTimeline lists request start, end and error events with their times.',
  [
    ['debugEvents', true],
    ['debounce', 0],
  ],
  {
    actions: [['Timeline', async (f) => await f.getDebugTimeline()]],
    setup: (f) => {
      f.dataSource = () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({ items: ['Alpha', 'Beta'], total: 2, nextCursor: null }),
            300,
          ),
        );
    },
  },
);
