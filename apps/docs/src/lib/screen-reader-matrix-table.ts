import {
  matrixColumns,
  selectMatrixRows,
  type MatrixColumn,
  type MatrixProcedure,
  type MatrixRow,
} from './screen-reader-matrix.js';
import { createNode } from './screen-reader-matrix-dom.js';

const FILTERS = ['screenReader', 'browser', 'feature', 'status'] as const;
const COLUMNS = Object.keys(matrixColumns) as MatrixColumn[];

const getRowKey = (row: MatrixRow) =>
  `${row.combination.id}/${row.procedure.id}`;

function createDetails(
  doc: Document,
  row: MatrixRow,
  onRun: (procedure: MatrixProcedure) => void,
): HTMLTableRowElement {
  const { result, procedure } = row;
  const run = createNode(
    doc,
    'button',
    { type: 'button' },
    'Run guided script',
  );
  run.addEventListener('click', () => onRun(procedure));
  const facts = result
    ? `Last verified ${result.date}. Versions: viewer ${result.viewerVersion}, screen reader ${result.assistiveTechnologyVersion}, browser ${result.browserVersion}, system ${result.osVersion}. ${result.notes}`
    : 'Last verified: never. Version tested: none.';
  const steps = procedure.steps.map((step) =>
    createNode(doc, 'li', {}, `${step.action} Expected: ${step.expected}`),
  );
  return createNode(
    doc,
    'tr',
    { 'data-details': getRowKey(row) },
    createNode(
      doc,
      'td',
      { colspan: String(COLUMNS.length + 1) },
      createNode(doc, 'ol', {}, ...steps),
      createNode(doc, 'p', {}, facts),
      run,
    ),
  );
}

/** The filters and the sortable table of the matrix rows. */
export function createMatrixTable(
  doc: Document,
  rows: readonly MatrixRow[],
  onRun: (procedure: MatrixProcedure) => void,
): HTMLElement {
  const filters: Partial<Record<MatrixColumn, string>> = {};
  let sort: { column: MatrixColumn; descending: boolean } = {
    column: 'screenReader',
    descending: false,
  };
  let open = '';
  const body = createNode(doc, 'tbody');
  const count = createNode(doc, 'p', { role: 'status', 'data-role': 'count' });
  const headers = COLUMNS.map((column) => {
    const button = createNode(
      doc,
      'button',
      { type: 'button' },
      matrixColumns[column].label,
    );
    button.addEventListener('click', () => {
      const descending = sort.column === column && !sort.descending;
      sort = { column, descending };
      draw();
    });
    return createNode(doc, 'th', { scope: 'col' }, button);
  });
  const createRow = (row: MatrixRow) => {
    const key = getRowKey(row);
    const toggle = createNode(
      doc,
      'button',
      { type: 'button', 'aria-expanded': String(open === key) },
      row.procedure.title,
    );
    toggle.addEventListener('click', () => {
      open = open === key ? '' : key;
      draw();
      body.querySelector<HTMLElement>(`[data-key="${key}"] button`)?.focus();
    });
    const cells = COLUMNS.map((column) =>
      createNode(doc, 'td', {}, matrixColumns[column].read(row)),
    );
    return createNode(
      doc,
      'tr',
      { 'data-key': key },
      createNode(doc, 'th', { scope: 'row' }, toggle),
      ...cells,
    );
  };
  function draw(): void {
    const shown = selectMatrixRows(rows, filters, sort);
    headers.forEach((header, at) => {
      if (COLUMNS[at] !== sort.column) header.removeAttribute('aria-sort');
      else
        header.setAttribute(
          'aria-sort',
          sort.descending ? 'descending' : 'ascending',
        );
    });
    body.replaceChildren(
      ...shown.flatMap((row) =>
        open === getRowKey(row)
          ? [createRow(row), createDetails(doc, row, onRun)]
          : [createRow(row)],
      ),
    );
    count.textContent = `${shown.length} of ${rows.length} rows`;
  }
  const controls = FILTERS.map((column) => {
    const values = [...new Set(rows.map(matrixColumns[column].read))];
    if (column === 'status')
      values.splice(0, values.length, 'pass', 'partial', 'fail', 'untested');
    const select = createNode(
      doc,
      'select',
      { name: column, style: 'max-inline-size:100%' },
      createNode(doc, 'option', { value: '' }, 'All'),
      ...values.map((value) => createNode(doc, 'option', { value }, value)),
    );
    select.addEventListener('change', () => {
      filters[column] = select.value;
      draw();
    });
    const label = `Filter by ${matrixColumns[column].label.toLowerCase()} `;
    return createNode(
      doc,
      'label',
      { style: 'min-inline-size:0;max-inline-size:100%' },
      label,
      select,
    );
  });
  const table = createNode(
    doc,
    'table',
    {},
    createNode(
      doc,
      'caption',
      {},
      'Screen reader and environment results of the document viewer',
    ),
    createNode(
      doc,
      'thead',
      {},
      createNode(
        doc,
        'tr',
        {},
        createNode(doc, 'th', { scope: 'col' }, 'Test script'),
        ...headers,
      ),
    ),
    body,
  );
  const scroller = createNode(
    doc,
    'div',
    {
      role: 'region',
      tabindex: '0',
      'aria-label': 'Matrix table',
      style: 'overflow:auto;max-block-size:32rem',
    },
    table,
  );
  draw();
  return createNode(
    doc,
    'div',
    {},
    createNode(
      doc,
      'div',
      { style: 'display:flex;flex-wrap:wrap;gap:0.75rem' },
      ...controls,
    ),
    count,
    scroller,
  );
}
