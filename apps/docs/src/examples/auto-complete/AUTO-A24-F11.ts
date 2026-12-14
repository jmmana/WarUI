import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F11',
  'Hardened remote data requests',
  'The source gets an AbortSignal and a newer query cancels the older request.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataSource = ({
        query,
        signal,
      }: {
        query: string;
        signal?: AbortSignal;
      }) =>
        new Promise<string[]>((ok, no) => {
          const t = setTimeout(
            () =>
              ok(
                countries.filter((c) =>
                  c.toLowerCase().includes(query.toLowerCase()),
                ),
              ),
            400,
          );
          signal?.addEventListener('abort', () => {
            clearTimeout(t);
            no(new Error('aborted'));
          });
        });
    },
  },
);
