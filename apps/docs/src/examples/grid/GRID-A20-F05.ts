import { createGrid, type GridExportValueMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const rows = [
  {
    amount: 1234.5,
    rate: 0.15,
    date: new Date('2026-01-01T00:00:00Z'),
    status: 'P',
  },
];
const source = `grid.exportData({ format: 'csv', valueMode: 'formatted' });`;

export default {
  featureId: 'GRID-A20-F05',
  title: 'Raw and formatted export values',
  description: 'Export the source values or the labels shown to users.',
  expectedBehavior:
    'Formatted amounts include a currency symbol. The status override retains the source code.',
  controls: [],
  api: [
    { kind: 'Property', name: 'valueMode', type: "'raw' | 'formatted'" },
    {
      kind: 'Property',
      name: 'exportValueGetter',
      type: '(context: GridExportValueContext) => unknown',
    },
    {
      kind: 'Property',
      name: 'exportFormatter',
      type: '(value: unknown) => string',
    },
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
    const overrideLabel = doc.createElement('label');
    const override = doc.createElement('input');
    override.type = 'checkbox';
    overrideLabel.append(override, ' Export status code');
    const group = doc.createElement('fieldset');
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Value mode');
    let valueMode: GridExportValueMode = 'raw';
    for (const option of ['raw', 'formatted'] as const) {
      const label = doc.createElement('label');
      const radio = doc.createElement('input');
      radio.type = 'radio';
      radio.name = 'export-value-mode';
      radio.checked = option === valueMode;
      radio.addEventListener('change', () => {
        valueMode = option;
      });
      label.append(radio, option);
      group.append(label);
    }
    const preview = doc.createElement('pre');
    preview.setAttribute('aria-live', 'polite');
    const grid = createGrid({
      rows,
      getRowId: () => 1,
      columns: [
        {
          id: 'amount',
          field: 'amount',
          exportFormatter: (value) =>
            new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(Number(value)),
        },
        {
          id: 'rate',
          field: 'rate',
          exportFormatter: (value) =>
            new Intl.NumberFormat('en-US', { style: 'percent' }).format(
              Number(value),
            ),
        },
        {
          id: 'date',
          field: 'date',
          exportFormatter: (value) =>
            (value as Date).toLocaleDateString('en-US', { timeZone: 'UTC' }),
        },
        {
          id: 'status',
          field: 'status',
          exportValueGetter: ({ value }) =>
            valueMode === 'formatted' && !override.checked ? 'Paid' : value,
        },
      ],
    });
    target.append(
      group,
      overrideLabel,
      action(doc, 'Export CSV', () => {
        preview.textContent = grid.exportData({
          format: 'csv',
          valueMode,
        }).text;
      }),
      preview,
    );
  },
} satisfies Example;
