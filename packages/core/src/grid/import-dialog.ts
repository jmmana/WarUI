import {
  importCsv,
  mapCsvColumns,
  parseCsv,
  type CsvImportColumn,
  type CsvImportOptions,
} from './csv-import.js';

export function openImportDialog(
  host: HTMLElement,
  columns: readonly CsvImportColumn[],
  options: CsvImportOptions,
  onImport: (result: ReturnType<typeof importCsv>) => void,
): HTMLDialogElement {
  const doc = host.ownerDocument;
  const dialog = doc.createElement('dialog');
  dialog.setAttribute('aria-label', 'Import CSV');
  const error = doc.createElement('p');
  error.setAttribute('role', 'alert');
  const confirm = doc.createElement('button');
  confirm.textContent = 'Confirm import';
  const cancel = doc.createElement('button');
  cancel.textContent = 'Cancel';
  cancel.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });

  try {
    const parsed = parseCsv(options.file, options);
    const suggested = mapCsvColumns(parsed.headers, columns, options);
    const table = doc.createElement('table');
    table.createCaption().textContent = 'CSV preview';
    const heading = table.createTHead().insertRow();
    const body = table.createTBody();
    const fields = parsed.headers.map((header, index) => {
      const cell = doc.createElement('th');
      cell.scope = 'col';
      cell.textContent = header;
      heading.append(cell);
      const label = doc.createElement('label');
      label.textContent = `Map ${header} (${index + 1}) `;
      const select = doc.createElement('select');
      const ignored = doc.createElement('option');
      ignored.value = '';
      ignored.textContent = 'Ignore';
      select.append(ignored);
      for (const column of columns) {
        const option = doc.createElement('option');
        option.value = column.id;
        option.textContent = column.header ?? column.id;
        select.append(option);
      }
      select.value = suggested[index] ?? '';
      label.append(select);
      dialog.append(label);
      return select;
    });
    for (const row of parsed.rows.slice(0, 20)) {
      const rendered = body.insertRow();
      for (let index = 0; index < parsed.headers.length; index++) {
        rendered.insertCell().textContent = row[index] ?? '';
      }
    }
    if (parsed.raggedRows.length) {
      const warning = doc.createElement('p');
      warning.textContent = `Records with a different field count: ${parsed.raggedRows.join(', ')}.`;
      dialog.append(warning);
    }
    dialog.append(table);
    confirm.addEventListener('click', () => {
      try {
        onImport(
          importCsv(columns, {
            ...options,
            autoMap: false,
            mapping: Object.fromEntries(
              fields.map((field, index) => [index, field.value || null]),
            ),
          }),
        );
        dialog.close();
      } catch (cause) {
        error.textContent =
          cause instanceof Error ? cause.message : 'CSV import failed.';
      }
    });
  } catch (cause) {
    error.textContent =
      cause instanceof Error ? cause.message : 'CSV preview failed.';
    confirm.disabled = true;
  }

  dialog.append(error, confirm, cancel);
  host.append(dialog);
  dialog.showModal();
  return dialog;
}
