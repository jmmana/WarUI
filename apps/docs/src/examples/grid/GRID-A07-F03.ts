import { createTextColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const overflow = doc.createElement('select');
    overflow.add(new Option('ellipsis', 'ellipsis'));
    overflow.add(new Option('clip', 'clip'));
    const overflowLabel = doc.createElement('label');
    overflowLabel.append('Text overflow ', overflow);
    const toggle = (label: string) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      const wrap = doc.createElement('label');
      wrap.append(input, ` ${label}`);
      return { input, wrap };
    };
    const wrapText = toggle('Wrap text');
    const autoRow = toggle('Auto row height');
    const placeholder = doc.createElement('input');
    placeholder.value = '\u2014';
    const placeholderLabel = doc.createElement('label');
    placeholderLabel.append('Empty placeholder ', placeholder);
    const locale = doc.createElement('select');
    for (const l of ['en', 'de', 'sv']) locale.add(new Option(l, l));
    const localeLabel = doc.createElement('label');
    localeLabel.append('Collation locale ', locale);
    const sortButton = doc.createElement('button');
    sortButton.type = 'button';
    sortButton.textContent = 'Sort by subject';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Subject order');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Tickets');
    table.style.cssText = 'table-layout:fixed;width:28em';
    let sorted = false;

    const update = () => {
      const column = createTextColumn({
        textOverflow: overflow.value as 'ellipsis' | 'clip',
        wrapText: wrapText.input.checked,
        autoRowHeight: autoRow.input.checked,
        collator: locale.value,
        emptyPlaceholder: placeholder.value,
      });
      const rows = sorted ? column.sort(tickets, (t) => t.subject) : tickets;
      const head = doc.createElement('tr');
      for (const name of ['Id', 'Subject']) {
        const th = doc.createElement('th');
        th.scope = 'col';
        th.textContent = name;
        head.append(th);
      }
      const cells: HTMLElement[] = [];
      const body = rows.map((ticket) => {
        const tr = doc.createElement('tr');
        const id = doc.createElement('td');
        id.textContent = ticket.id;
        const td = doc.createElement('td');
        const content = doc.createElement('div');
        column.renderCell(content, ticket.subject);
        if (column.getRowHeightMode() === 'fixed')
          content.style.cssText += ';height:1.5em;overflow:hidden';
        td.append(content);
        cells.push(content);
        tr.append(id, td);
        return tr;
      });
      table.replaceChildren(head, ...body);
      for (const cell of cells) column.syncTitle(cell);
      status.textContent = rows
        .map((t) => t.subject)
        .filter((s): s is string => !!s)
        .join(' | ');
    };
    sortButton.addEventListener('click', () => {
      sorted = true;
      update();
    });
    for (const el of [overflow, locale, wrapText.input, autoRow.input])
      el.addEventListener('change', update);
    placeholder.addEventListener('input', update);
    target.append(
      overflowLabel,
      wrapText.wrap,
      autoRow.wrap,
      placeholderLabel,
      localeLabel,
      sortButton,
      status,
      table,
    );
    update();
  },
} satisfies Example;
