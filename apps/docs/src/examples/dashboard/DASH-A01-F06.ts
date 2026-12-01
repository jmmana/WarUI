import type { Example } from '../../lib/examples.js';
import {
  normalizeLayout,
  type OverflowStrategy,
  type RawDashboardItem,
} from '../../lib/dashboard-demo.js';

const source = `import { normalizeLayout } from '@warlockcode/warui-core';

const { layout, corrections } = normalizeLayout(savedLayout, {
  columns: 6,
  overflowStrategy: 'shift', // 'shift' | 'shrink' | 'wrap'
  onLayoutNormalized: (event) => console.log(event.corrections),
});`;

const initialJson = JSON.stringify(
  [
    { id: 'a', x: -2, y: 0, w: 2, h: 2 },
    { id: 'b', x: 0, y: 0, w: 20, h: 1 },
    { id: 'c', x: 10.5, y: 2, w: 3, h: 1 },
    { id: 'd', x: 0, y: -1, w: 2, h: 1 },
  ],
  null,
  2,
);

// Keeps the edited JSON when a control change renders the example again.
let rawText = initialJson;

export default {
  featureId: 'DASH-A01-F06',
  title: 'Out-of-bounds normalization',
  description:
    'Corrects negative, fractional, oversized and overflowing item geometry before collision resolution.',
  expectedBehavior:
    'Negative values clamp to 0 and fractions are floored. In shift mode overflowing items move left, in shrink mode w is reduced, in wrap mode items move to the next free row at x=0. The log lists each correction and the layoutNormalized event fires only when something changed.',
  status: 'experimental',
  controls: [
    {
      name: 'overflowStrategy',
      label: 'Overflow strategy',
      type: 'select',
      default: 'shift',
      options: [
        { value: 'shift', label: 'shift' },
        { value: 'shrink', label: 'shrink' },
        { value: 'wrap', label: 'wrap' },
      ],
    },
    { name: 'log', label: 'Show normalization log', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Function',
      name: 'normalizeLayout',
      type: '(layout, options: { columns, overflowStrategy?, onLayoutNormalized?, warn? }) => { layout, corrections }',
      description:
        'Applies the normalization rules in order. Idempotent: normalizing the result changes nothing.',
    },
    {
      kind: 'Option',
      name: "overflowStrategy: 'shift' | 'shrink' | 'wrap'",
      type: 'string',
      description: 'How items extending beyond the right edge are corrected. Default shift.',
    },
    {
      kind: 'Event',
      name: 'layoutNormalized',
      type: '{ layout, corrections }',
      description:
        'Passed to onLayoutNormalized, only when at least one correction occurred.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const strategy = String(values.overflowStrategy) as OverflowStrategy;

    const editor = doc.createElement('textarea');
    editor.rows = 10;
    editor.cols = 48;
    editor.value = rawText;
    editor.setAttribute('aria-label', 'Raw layout JSON');
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const result = doc.createElement('pre');
    result.setAttribute('aria-label', 'Normalized layout');
    const log = doc.createElement('pre');
    log.setAttribute('aria-label', 'Normalization log');

    const update = () => {
      rawText = editor.value;
      result.textContent = '';
      log.textContent = '';
      let parsed: unknown;
      try {
        parsed = JSON.parse(editor.value);
      } catch {
        status.value = 'Invalid JSON';
        return;
      }
      if (
        !Array.isArray(parsed) ||
        !parsed.every(
          (item) =>
            typeof item === 'object' && item !== null && !Array.isArray(item),
        )
      ) {
        status.value = 'Expected an array of item objects';
        return;
      }
      let message = 'Layout is already valid';
      const { layout, corrections } = normalizeLayout(
        parsed as RawDashboardItem[],
        {
          columns: 6,
          overflowStrategy: strategy,
          onLayoutNormalized: (event) => {
            message = `Layout normalized: ${event.corrections.length} corrections`;
          },
          warn: () => undefined,
        },
      );
      status.value = message;
      result.textContent = JSON.stringify(layout, null, 2);
      if (values.log) {
        log.textContent = corrections.length
          ? corrections.map((c) => JSON.stringify(c)).join('\n')
          : 'No corrections';
      }
    };
    editor.addEventListener('input', update);
    target.replaceChildren(editor, status, result, log);
    update();
  },
} satisfies Example;