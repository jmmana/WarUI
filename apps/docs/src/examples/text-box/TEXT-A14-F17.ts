import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F17',
  'Generated API reference',
  'The table is read from the registered element at runtime.',
  {
    setup: (field) => {
      const ctor = customElements.get('war-text-box') as
        | { elementProperties?: Map<string, { attribute?: string | false }> }
        | undefined;
      const rows = [...(ctor?.elementProperties ?? [])].filter(
        ([, o]) => o.attribute !== false,
      );
      const table = field.ownerDocument.createElement('table');
      for (const [name, o] of rows.slice(0, 12)) {
        const tr = table.insertRow();
        tr.insertCell().textContent = name;
        tr.insertCell().textContent = String(o.attribute ?? name);
      }
      field.after(table);
    },
  },
);
