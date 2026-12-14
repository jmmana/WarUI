import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F02',
  title: 'Auto-generated API reference table',
  description:
    'The table is read from the registered element at runtime, so it cannot drift from the code.',
  expectedBehavior:
    'The log counts the properties and lists the attribute of each.',
  markup: `<war-button>Reference</war-button>`,
  setup(stage, log) {
    const ctor = customElements.get('war-button') as
      | { elementProperties?: Map<string, { attribute?: string | false }> }
      | undefined;
    const rows = [...(ctor?.elementProperties ?? [])]
      .filter(([, o]) => o.attribute !== false)
      .map(([name, o]) => `${name} (${String(o.attribute ?? name)})`);
    const table = stage.ownerDocument.createElement('table');
    for (const row of rows.slice(0, 12)) {
      const tr = table.insertRow();
      tr.insertCell().textContent = row;
    }
    stage.append(table);
    log(`${rows.length} attributes, first 12 shown`);
  },
});
