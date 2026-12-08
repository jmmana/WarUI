import type { Example } from '../../lib/examples.js';
import {
  createValueParsing,
  currencyParser,
  dateParser,
  numberParser,
} from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { createValueParsing, currencyParser, dateParser, numberParser } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    let rows = Array.from({ length: 20 }, (_, i) => ({\n      id: i,\n      units: 1234.5 + i,\n      price: 99.9 + i,\n      due: '2026-03-15',\n    }));\n    const german = new Intl.NumberFormat('de-DE');\n    const money = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });\n    const columns = [\n      { id: 'units', field: 'units' as const, header: 'Units', valueFormatter: (v: unknown) => german.format(v as number) },\n      { id: 'price', field: 'price' as const, header: 'Price', valueFormatter: (v: unknown) => money.format(v as number) },\n      { id: 'due', field: 'due' as const, header: 'Due' },\n    ];\n    const demo = mountGridDemo(target, { label: 'Order lines', data: rows, columns });\n    const errors = demo.log('onParseError');\n    const parsing = createValueParsing<(typeof rows)[number]>({\n      columns: [\n        { id: 'units', parser: numberParser('de-DE') },\n        { id: 'price', parser: currencyParser('de-DE', 'EUR') },\n        { id: 'due', parser: dateParser('de-DE') },\n      ],\n      onParseError: (e) => errors.add(`Row ${e.rowId}, ${e.columnId}: ${e.message}`),\n    });\n    const commit = (columnId: string, text: string) => {\n      const result = parsing.apply(rows[0]!, '0', columnId, text);\n      if (!result.ok) return;\n      rows = [result.row, ...rows.slice(1)];\n      demo.grid.setRows(rows);\n    };\n    for (const [label, id] of [['Units text', 'units'], ['Price text', 'price'], ['Due text', 'due']] as const) {\n      const input = document.createElement('input');\n      input.setAttribute('aria-label', label);\n      input.placeholder = label;\n      input.addEventListener('change', () => commit(id, input.value));\n      demo.toolbar.append(input);\n    }\n    demo.button('Paste two rows', () => {\n      const result = parsing.paste(rows, rows.map((r) => String(r.id)), { rowIndex: 1, columnId: 'units' }, '2.500,25\\t10,50 \u20ac\\nabc\\t12,00 \u20ac');\n      rows = result.rows;\n      demo.grid.setRows(rows);\n    });";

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
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'ParseResult',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'valueSetter',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onCellValueChange',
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
