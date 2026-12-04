import {
  createDateColumn,
  createNumberColumn,
  createTextColumn,
  escapeHtml,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Comments';
    const head = table.createTHead().insertRow();
    for (const label of ['Comment', 'Score', 'Posted']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    let nodes = 0;
    let elements = 0;
    for (const payload of payloads) {
      const row = body.insertRow();
      const a = row.insertCell();
      const b = row.insertCell();
      const c = row.insertCell();
      text.renderCell(a, payload);
      number.renderCell(b, payload);
      date.renderCell(c, payload);
      for (const cell of [a, b, c]) {
        elements += cell.querySelectorAll('*').length;
        nodes += cell.childNodes.length;
      }
    }
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = values.trusted
      ? 'Trusted Types simulated: no HTML sink used'
      : 'Rendered as text';
    target.append(table, status);
    if (values.inspector) {
      const pre = doc.createElement('pre');
      pre.setAttribute('aria-label', 'DOM inspector');
      pre.textContent = `elements in cells: ${elements}\ntext nodes: ${nodes}\nescaped sample: ${escapeHtml(payloads[0] ?? '')}`;
      target.append(pre);
    }
  },
} satisfies Example;
