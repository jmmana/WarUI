import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, full: r.name })),\n  fields: [\n    { field: 'full', header: 'Full name', width: 200 },\n    { field: 'first', header: 'First' },\n    { field: 'last', header: 'Last' },\n  ],\n  commit: (id, field, value) => {\n    const parsed = String(value).trim().replace(/\\s+/g, ' ');\n    if (!parsed) return 'A name is required';\n    const [first = '', ...rest] = parsed.split(' ');\n    const patch = field === 'full' ? { full: parsed, first, last: rest.join(' ') } : { [field]: parsed };\n    e.log.add(`raw \"${String(value)}\" parsed \"${parsed}\" stored ${JSON.stringify(patch)}`);\n    return e.store.update(id, patch).error;\n  },\n});\ne.demo.button('Edit first name', () => e.start('1', 'full'));";

export default {
  featureId: 'GRID-A14-F16',
  title: 'Value Parsing, Setting and Formatting',
  description:
    'Separates the editor value, the stored value and the displayed value using parser, setter and formatter hooks. This allows nested fields, computed writes and converting a value into a different type before it is stored.',
  expectedBehavior:
    'Editing Full Name writes firstName and lastName through the setter. The parser changes the value before validation. The formatter controls how the value is displayed. The event log shows the raw, parsed and stored values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].valueGetter',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].valueSetter',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].valueParser',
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
      rows: editRows().map((r) => ({ ...r, full: r.name })),
      fields: [
        { field: 'full', header: 'Full name', width: 200 },
        { field: 'first', header: 'First' },
        { field: 'last', header: 'Last' },
      ],
      commit: (id, field, value) => {
        const parsed = String(value).trim().replace(/\s+/g, ' ');
        if (!parsed) return 'A name is required';
        const [first = '', ...rest] = parsed.split(' ');
        const patch =
          field === 'full'
            ? { full: parsed, first, last: rest.join(' ') }
            : { [field]: parsed };
        e.log.add(
          `raw "${String(value)}" parsed "${parsed}" stored ${JSON.stringify(patch)}`,
        );
        return e.store.update(id, patch).error;
      },
    });
    e.demo.button('Edit first name', () => e.start('1', 'full'));
  },
} satisfies Example;
