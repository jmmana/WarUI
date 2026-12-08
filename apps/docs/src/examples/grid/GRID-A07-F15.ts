import type { Example } from '../../lib/examples.js';
import {
  createValueParsing,
  currencyParser,
  dateParser,
  numberParser,
} from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createValueParsing,
  currencyParser,
  dateParser,
  defineWarGrid,
  numberParser,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
let rows = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  units: 1234.5 + i,
  price: 99.9 + i,
  due: '2026-03-15',
}));
const german = new Intl.NumberFormat('de-DE');
const money = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
});
const columns = [
  {
    id: 'units',
    field: 'units' as const,
    header: 'Units',
    valueFormatter: (v: unknown) => german.format(v as number),
  },
  {
    id: 'price',
    field: 'price' as const,
    header: 'Price',
    valueFormatter: (v: unknown) => money.format(v as number),
  },
  { id: 'due', field: 'due' as const, header: 'Due' },
];
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Order lines';
warGrid.rowData = rows;
warGrid.columns = columns;
warGrid.selectionMode = 'multiple';
target.append(warGrid, panel);
const errors = addLog('onParseError');
const parsing = createValueParsing<(typeof rows)[number]>({
  columns: [
    { id: 'units', parser: numberParser('de-DE') },
    { id: 'price', parser: currencyParser('de-DE', 'EUR') },
    { id: 'due', parser: dateParser('de-DE') },
  ],
  onParseError: (e) =>
    errors.add(\`Row \${e.rowId}, \${e.columnId}: \${e.message}\`),
});
const commit = (columnId: string, text: string) => {
  const result = parsing.apply(rows[0]!, '0', columnId, text);
  if (!result.ok) return;
  rows = [result.row, ...rows.slice(1)];
  warGrid.api?.setRows(rows);
};
for (const [label, id] of [
  ['Units text', 'units'],
  ['Price text', 'price'],
  ['Due text', 'due'],
] as const) {
  const input = document.createElement('input');
  input.setAttribute('aria-label', label);
  input.placeholder = label;
  input.addEventListener('change', () => commit(id, input.value));
  toolbar.append(input);
}
addButton('Paste two rows', () => {
  const result = parsing.paste(
    rows,
    rows.map((r) => String(r.id)),
    { rowIndex: 1, columnId: 'units' },
    '2.500,25\\t10,50 €\\nabc\\t12,00 €',
  );
  rows = result.rows;
  warGrid.api?.setRows(rows);
});
`;

export default {
  featureId: 'GRID-A07-F15',
  title: 'Value parsers for edit and paste',
  description:
    "`parser` converts user input text from editing or clipboard paste into the typed stored value. It can reject invalid input with a message. Built-in types ship locale-aware parsers, for example '1.234,5' in de-DE.",
  expectedBehavior:
    'Type German style numbers, money and dates into the inputs below. Valid text updates the first row; invalid text is reported and leaves the row unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'parser',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'ParseResult',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'valueSetter',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'onCellValueChange',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let rows = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      units: 1234.5 + i,
      price: 99.9 + i,
      due: '2026-03-15',
    }));
    const german = new Intl.NumberFormat('de-DE');
    const money = new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    });
    const columns = [
      {
        id: 'units',
        field: 'units' as const,
        header: 'Units',
        valueFormatter: (v: unknown) => german.format(v as number),
      },
      {
        id: 'price',
        field: 'price' as const,
        header: 'Price',
        valueFormatter: (v: unknown) => money.format(v as number),
      },
      { id: 'due', field: 'due' as const, header: 'Due' },
    ];
    const demo = mountGridDemo(target, {
      label: 'Order lines',
      data: rows,
      columns,
    });
    const errors = demo.log('onParseError');
    const parsing = createValueParsing<(typeof rows)[number]>({
      columns: [
        { id: 'units', parser: numberParser('de-DE') },
        { id: 'price', parser: currencyParser('de-DE', 'EUR') },
        { id: 'due', parser: dateParser('de-DE') },
      ],
      onParseError: (e) =>
        errors.add(`Row ${e.rowId}, ${e.columnId}: ${e.message}`),
    });
    const commit = (columnId: string, text: string) => {
      const result = parsing.apply(rows[0]!, '0', columnId, text);
      if (!result.ok) return;
      rows = [result.row, ...rows.slice(1)];
      demo.grid.setRows(rows);
    };
    for (const [label, id] of [
      ['Units text', 'units'],
      ['Price text', 'price'],
      ['Due text', 'due'],
    ] as const) {
      const input = document.createElement('input');
      input.setAttribute('aria-label', label);
      input.placeholder = label;
      input.addEventListener('change', () => commit(id, input.value));
      demo.toolbar.append(input);
    }
    demo.button('Paste two rows', () => {
      const result = parsing.paste(
        rows,
        rows.map((r) => String(r.id)),
        { rowIndex: 1, columnId: 'units' },
        '2.500,25\t10,50 €\nabc\t12,00 €',
      );
      rows = result.rows;
      demo.grid.setRows(rows);
    });
  },
} satisfies Example;
