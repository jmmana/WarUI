import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows, choiceEditor } from './_demo/edit-demo.js';

const source =
  "const people = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Linus Torvalds', 'Margaret Hamilton'];\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, owners: ['Ada Lovelace'] })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'owners',\n      header: 'Owners',\n      width: 280,\n      format: (v) => (v as string[]).join(', '),\n      editor: (context) => {\n        const list = choiceEditor(people, { multiple: true, max: 3 })(context);\n        const search = context.doc.createElement('input');\n        search.setAttribute('aria-label', 'Search people');\n        search.addEventListener('input', () =>\n          list.element.querySelectorAll('label').forEach((l) => (l.hidden = !l.textContent!.toLowerCase().includes(search.value.toLowerCase()))),\n        );\n        const wrap = context.doc.createElement('div');\n        wrap.append(search, list.element);\n        return { element: wrap, read: list.read, focus: () => search.focus() };\n      },\n    },\n  ],\n});\ne.demo.button('Edit first owners', () => e.start('1', 'owners'));";

export default {
  featureId: 'GRID-A14-F52',
  title: 'People picker editor',
  description:
    'A searchable picker assigns one or more people or resources to a row, showing avatar, name and a secondary line such as role or team. The cell stores stable ids and renders chips, while the picker loads people from an array or an async source.',
  expectedBehavior:
    'Typing filters people; picking adds a chip; removing a chip updates the value; async mode shows a loading state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'people'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'peopleSource',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'idField',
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
    const people = [
      'Ada Lovelace',
      'Alan Turing',
      'Grace Hopper',
      'Linus Torvalds',
      'Margaret Hamilton',
    ];
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, owners: ['Ada Lovelace'] })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'owners',
          header: 'Owners',
          width: 280,
          format: (v) => (v as string[]).join(', '),
          editor: (context) => {
            const list = choiceEditor(people, { multiple: true, max: 3 })(
              context,
            );
            const search = context.doc.createElement('input');
            search.setAttribute('aria-label', 'Search people');
            search.addEventListener('input', () =>
              list.element
                .querySelectorAll('label')
                .forEach(
                  (l) =>
                    (l.hidden = !l
                      .textContent!.toLowerCase()
                      .includes(search.value.toLowerCase())),
                ),
            );
            const wrap = context.doc.createElement('div');
            wrap.append(search, list.element);
            return {
              element: wrap,
              read: list.read,
              focus: () => search.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first owners', () => e.start('1', 'owners'));
  },
} satisfies Example;
