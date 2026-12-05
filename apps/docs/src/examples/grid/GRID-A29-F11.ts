import {
  createClipboardCopy,
  createClipboardPaste,
  createGrid,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `createClipboardPaste(api, { pasteFormat: 'text', maxPasteCells: 20, setValue, onPasteRejected });`;
const payloads: Record<string, { text: string; html: string }> = {
  safe: { text: 'Ada\tadmin\nGrace\tuser', html: '' },
  formula: { text: '=HYPERLINK("http://evil","x")\t+1', html: '' },
  markup: {
    text: 'x',
    html: '<table><tr><td><b>Bold</b><script>alert(1)</script></td><td><img src=x onerror=alert(1)>cell</td></tr></table>',
  },
  huge: {
    text: Array.from({ length: 60 }, (_, i) => `row ${i}\tx`).join('\n'),
    html: '',
  },
};

export default {
  featureId: 'GRID-A29-F11',
  title: 'Clipboard copy and paste sanitization',
  description:
    'Copy applies the formula guard; paste reads plain text, enforces limits and validates atomically.',
  expectedBehavior:
    'Pasting stores plain text. Oversized or invalid pastes are rejected with an announced message and no change. Copied formulas carry a quote prefix.',
  controls: [
    {
      name: 'format',
      label: 'Paste format',
      type: 'select',
      default: 'text',
      options: [
        { label: 'Plain text', value: 'text' },
        { label: 'HTML, sanitized', value: 'html-sanitized' },
      ],
    },
    {
      name: 'max',
      label: 'Max paste cells',
      type: 'number',
      default: 20,
      min: 1,
      max: 200,
    },
    {
      name: 'guard',
      label: 'Formula guard on copy',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'payload',
      label: 'Payload',
      type: 'select',
      default: 'safe',
      options: Object.keys(payloads).map((k) => ({ label: k, value: k })),
    },
  ],
  api: [
    { kind: 'Method', name: 'createClipboardPaste' },
    { kind: 'Property', name: 'pasteFormat' },
    { kind: 'Property', name: 'maxPasteCells' },
    { kind: 'Property', name: 'maxPasteBytes' },
    { kind: 'Property', name: 'onBeforePaste' },
    { kind: 'Property', name: 'onPasteRejected' },
    { kind: 'Property', name: 'clipboard.formulaGuard' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    type Row = { id: number; name: string; role: string };
    const rows: Row[] = [
      { id: 1, name: '=1+1', role: 'admin' },
      { id: 2, name: 'Grace', role: 'user' },
      { id: 3, name: 'Linus', role: 'user' },
      { id: 4, name: 'Alan', role: 'user' },
    ];
    const api = createGrid<Row>({
      rows,
      getRowId: (r) => r.id,
      columns: [
        { id: 'name', field: 'name' },
        { id: 'role', field: 'role' },
      ],
    });
    const table = doc.createElement('table');
    table.createCaption().textContent = 'People';
    const body = table.createTBody();
    const cells: HTMLTableCellElement[][] = [];
    const draw = () => {
      body.replaceChildren();
      cells.length = 0;
      for (const row of rows) {
        const tr = body.insertRow();
        cells.push([tr.insertCell(), tr.insertCell()]);
        cells.at(-1)![0]!.textContent = row.name;
        cells.at(-1)![1]!.textContent = row.role;
      }
    };
    draw();
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Rejected paste log');
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Copied text');
    const paste = createClipboardPaste(
      api,
      {
        pasteFormat: values.format as 'text' | 'html-sanitized',
        maxPasteCells: Number(values.max),
        isCellEditable: () => true,
        setValue(r, c, v) {
          const row = rows[r];
          if (!row) return;
          if (c === 0) row.name = String(v);
          else row.role = String(v);
        },
        onPasteRejected(event) {
          const item = doc.createElement('li');
          item.textContent = `${event.code}: ${event.message}`;
          log.append(item);
        },
      },
      doc,
    );
    host.append(
      action(doc, 'Paste payload at first cell', () => {
        const data = payloads[String(values.payload)] ?? payloads.safe!;
        const result = paste.paste(data, { rowIndex: 0, columnIndex: 0 });
        status.textContent = result.message;
        draw();
      }),
      action(doc, 'Copy first column', async () => {
        const copy = createClipboardCopy(api, {
          selection: {
            getSelectedRanges: () => [
              { startRow: 0, endRow: 3, startColumn: 0, endColumn: 1 },
            ],
          },
          clipboard: { formulaGuard: values.guard ? 'prefix' : 'off' },
          writeClipboard: (d) => {
            out.textContent = d['text/plain'];
          },
        });
        status.textContent = (await copy.copySelection()).message;
      }),
      table,
      status,
      out,
      log,
    );
  },
} satisfies Example;
