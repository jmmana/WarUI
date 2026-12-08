import type { Example } from '../../lib/examples.js';
import { createSuggestionLoader } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "const cities = ['Bogota', 'Boston', 'Berlin', 'Lima', 'London', 'Lisbon', 'Madrid', 'Mexico City'];\nlet status: { textContent: string | null } | undefined;\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, city: 'Lima' })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'city',\n      header: 'City',\n      editor: (context) => {\n        const handle = inputEditor({ autocomplete: 'off' })(context);\n        const list = context.doc.createElement('datalist');\n        list.id = `cities-${context.row.id}`;\n        const input = handle.element as HTMLInputElement;\n        input.setAttribute('list', list.id);\n        const wrap = context.doc.createElement('div');\n        wrap.append(input, list);\n        const loader = createSuggestionLoader(\n          async (q) => cities.filter((c) => c.toLowerCase().includes(q.toLowerCase())),\n          {\n            onState: ({ status: state, items }) => {\n              if (status) status.textContent = state === 'done' && !items.length ? 'No matches' : `${state}: ${items.join(', ')}`;\n              list.replaceChildren(...items.map((i) => new Option(i, i)));\n            },\n          },\n        );\n        input.addEventListener('input', () => loader.query(input.value));\n        return { ...handle, element: wrap };\n      },\n    },\n  ],\n});\nstatus = e.demo.output('Lookup status', 'Type two characters', 'Autocomplete');\ne.demo.button('Edit first city', () => e.start('1', 'city'));";

export default {
  featureId: 'GRID-A14-F11',
  title: 'Async Autocomplete Editor',
  description:
    'Fetches suggestions from a remote source as the user types, with debouncing, request cancellation, and loading and empty states. Large lookup tables such as customers or SKUs cannot be loaded up front.',
  expectedBehavior:
    'No request is sent until the minimum number of characters is typed. Requests are debounced. Earlier requests are cancelled when a newer query starts. A loading indicator shows while waiting, followed by results, an empty state or an error message.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'autocomplete'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.fetchSuggestions(query, signal)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.debounceMs',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const cities = [
      'Bogota',
      'Boston',
      'Berlin',
      'Lima',
      'London',
      'Lisbon',
      'Madrid',
      'Mexico City',
    ];
    let status: { textContent: string | null } | undefined;
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, city: 'Lima' })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'city',
          header: 'City',
          editor: (context) => {
            const handle = inputEditor({ autocomplete: 'off' })(context);
            const list = context.doc.createElement('datalist');
            list.id = `cities-${context.row.id}`;
            const input = handle.element as HTMLInputElement;
            input.setAttribute('list', list.id);
            const wrap = context.doc.createElement('div');
            wrap.append(input, list);
            const loader = createSuggestionLoader(
              async (q) =>
                cities.filter((c) => c.toLowerCase().includes(q.toLowerCase())),
              {
                onState: ({ status: state, items }) => {
                  if (status)
                    status.textContent =
                      state === 'done' && !items.length
                        ? 'No matches'
                        : `${state}: ${items.join(', ')}`;
                  list.replaceChildren(...items.map((i) => new Option(i, i)));
                },
              },
            );
            input.addEventListener('input', () => loader.query(input.value));
            return { ...handle, element: wrap };
          },
        },
      ],
    });
    status = e.demo.output(
      'Lookup status',
      'Type two characters',
      'Autocomplete',
    );
    e.demo.button('Edit first city', () => e.start('1', 'city'));
  },
} satisfies Example;
