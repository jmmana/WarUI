import {
  createClipboardCopy,
  createClipboardPaste,
  createGrid,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

type Row = { id: number; name: string; role: string };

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    const rows: Row[] = [
      { id: 1, name: '=1+1', role: 'admin' },
      { id: 2, name: 'Grace', role: 'user' },
      { id: 3, name: 'Linus', role: 'user' },
      { id: 4, name: 'Alan', role: 'user' },
    ];
    const api = createGrid<Row>({
      batching: 'sync',
      rows: rows.map((row) => ({ ...row })),
      getRowId: (r) => String(r.id),
      defaultColDef: { sortable: true },
      columns: [
        { id: 'name', field: 'name', header: 'Name' },
        { id: 'role', field: 'role', header: 'Role' },
      ],
    });
    const demo = mountGridDemo<Row>(target, {
      grid: api,
      label: 'People',
      height: 240,
      selection: 'single',
      editable: [],
      hideStatus: true,
    });
    const status = demo.output('Clipboard result', '', 'Clipboard');
    const log = demo.log('Rejected paste log', 'Rejections');
    const out = demo.code('Clipboard output');
    out.setAttribute('aria-label', 'Copied text');
    let format: 'text' | 'html-sanitized' = 'text';
    let max = 20;
    let guard = true;
    let payload = 'safe';

    demo.select(
      'Paste format',
      [
        ['text', 'Plain text'],
        ['html-sanitized', 'HTML, sanitized'],
      ],
      (value) => {
        format = value as typeof format;
      },
      format,
    );
    const maxInput = demo.input(
      'Max paste cells',
      { type: 'number', min: '1', max: '200' },
      (value) => {
        max = Number(value) || 1;
      },
    );
    maxInput.value = String(max);
    demo.toggle('Formula guard on copy', true, (on) => {
      guard = on;
    });
    demo.select(
      'Payload',
      Object.keys(payloads).map((k) => [k, k] as const),
      (value) => {
        payload = value;
      },
      payload,
    );
    demo.button('Paste payload at first cell', () => {
      const paste = createClipboardPaste(
        api,
        {
          pasteFormat: format,
          maxPasteCells: max,
          isCellEditable: () => true,
          setValue(r, c, v) {
            const row = rows[r];
            if (!row) return;
            if (c === 0) row.name = String(v);
            else row.role = String(v);
          },
          onPasteRejected(event) {
            log.add(`${event.code}: ${event.message}`);
          },
        },
        doc,
      );
      const data = payloads[payload] ?? payloads.safe!;
      const result = paste.paste(data, { rowIndex: 0, columnIndex: 0 });
      status.value = result.message;
      api.setRows(rows.map((row) => ({ ...row })));
      demo.refresh();
    });
    demo.button('Copy first column', async () => {
      const copy = createClipboardCopy(api, {
        selection: {
          getSelectedRanges: () => [
            { startRow: 0, endRow: 3, startColumn: 0, endColumn: 1 },
          ],
        },
        clipboard: { formulaGuard: guard ? 'prefix' : 'off' },
        writeClipboard: (d) => {
          out.textContent = d['text/plain'];
        },
      });
      status.value = (await copy.copySelection()).message;
    });
  },
} satisfies Example;
