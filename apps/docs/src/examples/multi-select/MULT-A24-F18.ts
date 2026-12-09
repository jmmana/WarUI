import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A24-F18',
  'Remote Search Race Condition Protection',
  'Only the answer to the latest query is shown, even when an older request finishes later.',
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
