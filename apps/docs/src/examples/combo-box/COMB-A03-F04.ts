import { RestAdapter } from '@warlockcode/warui-core';
import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F04',
  'Declarative Remote Endpoint',
  'A REST endpoint is described by options; here fetch is served locally and the requested URL is shown.',
  [],
  {
    options: [],
    setup: (box) => {
      const calls = box.ownerDocument.createElement('p');
      let count = 0;
      const load = (label: string) => {
        calls.textContent = `${++count} request(s): ${label}`;
      };
      queueMicrotask(() => box.after(calls));
      const adapter = new RestAdapter<string>({
        url: 'https://api.example.test/countries',
        queryParam: 'search',
        itemsPath: 'data',
        fetch: (url) => {
          load(String(url));
          const query = new URL(String(url)).searchParams.get('search') ?? '';
          return Promise.resolve({
            ok: true,
            status: 200,
            json: () =>
              Promise.resolve({
                data: countries.filter((n) =>
                  n.toLowerCase().includes(query.toLowerCase()),
                ),
              }),
          });
        },
      });
      box.dataSource = ({ query, signal, offset }) =>
        adapter.fetch({ query, signal, offset });
    },
  },
);
