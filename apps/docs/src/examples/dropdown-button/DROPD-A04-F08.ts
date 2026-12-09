import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F08',
  'Item selection events',
  'war-select reports the entry, its value and its path.',
  {
    setup: ({ d, log }) => {
      d.addEventListener('war-select', (event) => {
        const { id, value, path } = (
          event as CustomEvent<{ id: string; value: string; path: string[] }>
        ).detail;
        log(`id=${id} value=${value} path=${path.join('/')}`);
      });
    },
    code: "d.addEventListener('war-select', (event) => {\n  const { id, value, path } = (event as CustomEvent<{ id: string; value: string; path: string[] }>).detail;\n  log(`id=${id} value=${value} path=${path.join('/')}`);\n});",
  },
);
