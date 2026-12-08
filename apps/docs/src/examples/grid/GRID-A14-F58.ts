import type { Example } from '../../lib/examples.js';
import { editOptionsFromValues } from '@warlockcode/warui-core';
import { mountEditDemo, choiceEditor } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'company', header: 'Company', width: 220, editor: (context) => choiceEditor(editOptionsFromValues(e.store.rows(), 'company').map((o) => o.value))(context) },\n  ],\n});\ne.demo.button('Add a new company', () => e.store.update('2', { company: `Newco ${e.log.size + 1}` }));\ne.demo.button('Edit first company', () => e.start('1', 'company'));";

export default {
  featureId: 'GRID-A14-F58',
  title: 'Editor options from existing column values',
  description:
    'A list editor can fill its options from the unique values already in this column or another column, optionally from all data or only filtered rows, sorted and with counts.',
  expectedBehavior:
    'The editor lists existing values; new values added elsewhere appear next time.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].editorOptions.valuesFrom',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'field',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'scope',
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
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'company',
          header: 'Company',
          width: 220,
          editor: (context) =>
            choiceEditor(
              editOptionsFromValues(e.store.rows(), 'company').map(
                (o) => o.value,
              ),
            )(context),
        },
      ],
    });
    e.demo.button('Add a new company', () =>
      e.store.update('2', { company: `Newco ${e.log.size + 1}` }),
    );
    e.demo.button('Edit first company', () => e.start('1', 'company'));
  },
} satisfies Example;
