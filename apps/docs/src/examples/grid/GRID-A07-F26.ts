import {
  createDateColumn,
  createGrid,
  createNumberColumn,
  createTextColumn,
  escapeHtml,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const column = createTextColumn();
column.renderCell(cell, '<img src=x onerror=alert(1)>'); // literal text`;

const samples: Record<string, readonly string[]> = {
  script: ['<script>alert(1)</script>', '"><script>alert(2)</script>'],
  handlers: ['<img src=x onerror=alert(1)>', '<body onload=alert(1)>'],
  svg: ['<svg onload=alert(1)>', '<svg><script>alert(1)</script></svg>'],
  bidi: ['\u202E<b>reversed</b>\u202C'],
};

export default {
  featureId: 'GRID-A07-F26',
  title: 'Safe rendering: content escaped by default',
  description:
    'A comments grid seeded with script-injection payloads that render as text.',
  expectedBehavior:
    'Every payload renders as literal text. The DOM inspector shows text nodes only. No dialogs or network requests occur.',
  controls: [
    {
      name: 'sample',
      label: 'Payload sample',
      type: 'select',
      default: 'script',
      options: [
        { value: 'script', label: 'Script tags' },
        { value: 'handlers', label: 'Event handlers' },
        { value: 'svg', label: 'SVG payloads' },
        { value: 'bidi', label: 'Bidi override' },
      ],
    },
    {
      name: 'inspector',
      label: 'Show DOM inspector',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'trusted',
      label: 'Simulate Trusted Types enforcement',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'escapeHtml',
      description: 'Escapes text for HTML.',
    },
    {
      kind: 'Method',
      name: 'renderCell',
      description: 'Writes with textContent.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const text = createTextColumn();
    const number = createNumberColumn();
    const date = createDateColumn();
    const payloads = samples[String(values.sample)] ?? samples.script ?? [];
    type Row = { id: string; payload: string };
    const rows: Row[] = [
      ...payloads.map((payload, i) => ({ id: `p${i}`, payload })),
      ...Array.from({ length: 500 - payloads.length }, (_, i) => ({
        id: `c${i}`,
        payload: `Comment ${i + 1}: looks good`,
      })),
    ];
    const grid = createGrid<Row>({
      batching: 'sync',
      rows,
      columns: [
        { id: 'comment', field: 'payload', header: 'Comment', width: 300 },
        { id: 'score', field: 'payload', header: 'Score', width: 160 },
        { id: 'posted', field: 'payload', header: 'Posted', width: 160 },
      ],
      getRowId: (row) => row.id,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Comments',
      selection: 'none',
      renderCell: (cell, _row, columnId, value) => {
        const column =
          columnId === 'score' ? number : columnId === 'posted' ? date : text;
        column.renderCell(cell, value as string);
      },
    });
    let nodes = 0;
    let elements = 0;
    for (const payload of payloads) {
      for (const column of [text, number, date]) {
        const probe = doc.createElement('div');
        column.renderCell(probe, payload);
        elements += probe.querySelectorAll('*').length;
        nodes += probe.childNodes.length;
      }
    }
    demo.output(
      'Rendering mode',
      values.trusted
        ? 'Trusted Types simulated: no HTML sink used'
        : 'Rendered as text',
      'Rendering',
    );
    if (values.inspector) {
      const pre = demo.code('DOM inspector');
      pre.setAttribute('aria-label', 'DOM inspector');
      pre.textContent = `elements in cells: ${elements}\ntext nodes: ${nodes}\nescaped sample: ${escapeHtml(payloads[0] ?? '')}`;
    }
  },
} satisfies Example;
