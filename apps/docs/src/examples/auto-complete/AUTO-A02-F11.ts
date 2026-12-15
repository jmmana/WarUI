import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F11',
  'Loading, empty and error states with retry',
  'The source fails once; errorTemplate shows the message and a retry button re-runs the request.',
  [['debounce', '0']],
  {
    setup: async (f) => {
      let failed = false;
      f.dataSource = async ({ query }: { query: string }) => {
        await new Promise((r) => setTimeout(r, 200));
        if (!failed) {
          failed = true;
          throw new Error('network down');
        }
        return countries.filter((c) =>
          c.toLowerCase().includes(query.toLowerCase()),
        );
      };
      f.loadingTemplate = () => 'Searching...';
      f.errorTemplate = (error, retry) => {
        const box = document.createElement('span');
        box.textContent = `Failed: ${(error as Error).message} `;
        const button = document.createElement('button');
        button.textContent = 'Retry now';
        button.addEventListener('click', retry);
        box.append(button);
        return box;
      };
      f.emptyTemplate = (q) => `Nothing matches "${q}"`;
    },
  },
);
