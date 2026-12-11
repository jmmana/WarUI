import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F13',
  'Typed async source with AbortSignal',
  'The source gets (query, signal); a newer query aborts the older request.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.options = countries;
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
            300,
          );
          signal?.addEventListener('abort', () => {
            clearTimeout(t);
            no(new Error('aborted'));
          });
        });
    },
  },
);
