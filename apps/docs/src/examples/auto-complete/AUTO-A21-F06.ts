import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F06',
  'Error event and retry',
  'A failed request fires error and shows a retry button; retryAttempts retries by itself.',
  [
    ['debounce', 0],
    ['retryAttempts', 2],
    ['retryText', 'Try again'],
  ],
  {
    setup: (f) => {
      let calls = 0;
      f.dataSource = () =>
        new Promise((resolve, reject) =>
          setTimeout(
            () =>
              ++calls < 3
                ? reject(new Error('offline'))
                : resolve({
                    items: ['Alpha', 'Beta'],
                    total: 2,
                    nextCursor: null,
                  }),
            200,
          ),
        );
    },
  },
);
