import { triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A02-F10',
    title: 'Table row header',
    description:
      'Select table rows individually or use the header to select or clear all selectable rows.',
    expectedBehavior:
      'The header reflects the selectable rows. The locked row stays out of the count and bulk action.',
    controls: [],
    api: [
      {
        kind: 'function',
        name: 'deriveTableHeaderState',
        description:
          'Computes the header state from the selected and selectable row counts.',
      },
    ],
  },
  async (header, target, _values, refresh) => {
    const { deriveTableHeaderState } = await import('@warlockcode/warui');
    const doc = target.ownerDocument;
    const table = doc.createElement('table');
    const caption = table.createCaption();
    caption.textContent = 'Export permissions';
    const headerRow = table.createTHead().insertRow();
    const selectionColumn = doc.createElement('th');
    const nameColumn = doc.createElement('th');
    selectionColumn.scope = 'col';
    nameColumn.scope = 'col';
    nameColumn.textContent = 'Document';
    selectionColumn.append(header);
    headerRow.append(selectionColumn, nameColumn);
    header.label = 'Select all rows';
    header.state = 'indeterminate';
    const body = table.createTBody();
    const choices = [
      'Weekly report',
      'Quarterly report',
      'Archived report',
    ].map((title, index) => {
      const row = body.insertRow();
      const checkbox = doc.createElement('war-tri-state-checkbox');
      checkbox.label = 'Select ' + title;
      checkbox.disabled = index === 2;
      checkbox.cycleOrder = ['unchecked', 'checked'];
      checkbox.defaultState = index === 0 ? 'checked' : 'unchecked';
      row.insertCell().append(checkbox);
      row.insertCell().textContent = title;
      return checkbox;
    });
    const selectable = choices.filter((choice) => !choice.disabled);
    let syncing = false;
    const update = () => {
      const selected = selectable.filter((choice) => choice.isChecked()).length;
      syncing = true;
      header.state = deriveTableHeaderState(selected, selectable.length);
      syncing = false;
      refresh();
    };
    for (const choice of selectable)
      choice.addEventListener('war-change', () => queueMicrotask(update));
    header.addEventListener('war-change', () => {
      if (syncing) return;
      const next = header.isChecked() ? 'unchecked' : 'checked';
      for (const choice of selectable) choice.setState(next);
      update();
    });
    target.append(table);
    update();
  },
);
