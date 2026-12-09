import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F07',
  'Race-condition protection (latest-query wins)',
  'The first request is slower than the second, yet the list always shows the answer to the latest text.',
  [['debounce', '0']],
  {
    setup: (f) => {
      let n = 0;
      f.dataSource = ({ query }) =>
        new Promise<string[]>((resolve) => {
          const delay = n++ === 0 ? 1200 : 100;
          setTimeout(
            () =>
              resolve(
                countries.filter((c) =>
                  c.toLowerCase().includes(query.toLowerCase()),
                ),
              ),
            delay,
          );
        });
    },
  },
);
