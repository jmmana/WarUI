import { createGrid, createTextColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const subject = createTextColumn({
  type: 'text',
  textOverflow: 'ellipsis',
  wrapText: false,
  autoRowHeight: false,
  collator: 'sv',
  emptyPlaceholder: '\u2014',
});
subject.renderCell(cellElement, ticket.subject); // textContent only
const sorted = subject.sort(tickets, (t) => t.subject);`;

interface Ticket {
  id: string;
  subject: string | null;
}

const tickets: Ticket[] = [
  {
    id: 'T-1',
    subject:
      '(Long) The printer on the third floor jams every time somebody prints a double-sided document',
  },
  { id: 'T-2', subject: '<b>Bold</b> printer jam' },
  { id: 'T-3', subject: 'Zebra crossing' },
  { id: 'T-4', subject: 'Ärger beim Login' },
  { id: 'T-5', subject: null },
  { id: 'T-6', subject: '' },
  { id: 'T-7', subject: 'Apfel bestellen' },
];

export default {
  featureId: 'GRID-A07-F03',
  title: 'Built-in text column type',
  description:
    'The text column type renders escaped text with truncation or wrapping, an empty placeholder and locale collation sorting.',
  expectedBehavior:
    'Ellipsis truncates long subjects. Enabling wrapText with autoRowHeight grows rows to fit. Empty values show the placeholder. Sorting follows the selected locale, so ä sorts differently in sv and de.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'type',
      description: "'text' is the default column type.",
    },
    {
      kind: 'Option',
      name: 'textOverflow',
      description: "'ellipsis' or 'clip'.",
    },
    {
      kind: 'Option',
      name: 'wrapText',
      description: 'Wraps long text instead of truncating.',
    },
    {
      kind: 'Option',
      name: 'autoRowHeight',
      description: 'Rows grow to fit wrapped text.',
    },
    {
      kind: 'Option',
      name: 'collator',
      description: 'Locale or Intl.Collator used for sorting.',
    },
    {
      kind: 'Option',
      name: 'emptyPlaceholder',
      description: 'Shown for null, undefined and empty string.',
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
    const rows = (sorted: Ticket[]): Ticket[] => [
      ...sorted,
      ...Array.from({ length: 493 }, (_, i) => ({
        id: `T-${i + 8}`,
        subject: `Ticket ${i + 8}: reset password`,
      })),
    ];
    const grid = createGrid<Ticket>({
      batching: 'sync',
      rows: rows(tickets),
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 90 },
        { id: 'subject', field: 'subject', header: 'Subject', width: 420 },
      ],
      getRowId: (row) => row.id,
    });
    let column = createTextColumn();
    const demo = mountGridDemo(target, {
      grid,
      label: 'Tickets',
      selection: 'none',
      renderCell: (cell, _row, columnId, value) => {
        if (columnId !== 'subject') return false;
        column.renderCell(cell, value as string | null);
        column.syncTitle(cell);
      },
    });
    const status = demo.output(
      'Subject order',
      tickets
        .map((t) => t.subject)
        .filter((s): s is string => !!s)
        .join(' | '),
      'Subject order',
    );
    let overflow: 'ellipsis' | 'clip' = 'ellipsis';
    let wrapText = false;
    let autoRow = false;
    let placeholder = '—';
    let locale = 'en';
    let sorted = false;
    const update = () => {
      column = createTextColumn({
        textOverflow: overflow,
        wrapText,
        autoRowHeight: autoRow,
        collator: locale,
        emptyPlaceholder: placeholder,
      });
      const ordered = sorted ? column.sort(tickets, (t) => t.subject) : tickets;
      grid.setRows(rows(ordered));
      demo.refresh();
      status.value = ordered
        .map((t) => t.subject)
        .filter((s): s is string => !!s)
        .join(' | ');
    };
    demo.select(
      'Text overflow',
      [
        ['ellipsis', 'ellipsis'],
        ['clip', 'clip'],
      ],
      (value) => {
        overflow = value === 'clip' ? 'clip' : 'ellipsis';
        update();
      },
    );
    demo.toggle('Wrap text', false, (on) => {
      wrapText = on;
      update();
    });
    demo.toggle('Auto row height', false, (on) => {
      autoRow = on;
      update();
    });
    const input = demo.input('Empty placeholder', { type: 'text' }, (text) => {
      placeholder = text;
      update();
    });
    input.value = placeholder;
    demo.select(
      'Collation locale',
      ['en', 'de', 'sv'].map((l) => [l, l] as const),
      (value) => {
        locale = value;
        update();
      },
    );
    demo.button('Sort by subject', () => {
      sorted = true;
      update();
    });
    update();
  },
} satisfies Example;
