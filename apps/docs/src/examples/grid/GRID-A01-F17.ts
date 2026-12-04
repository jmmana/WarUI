import { createValidationEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const validation = createValidationEngine({
  validators: { qty: [(v) => (v >= 0 ? undefined : 'Must be >= 0')],
                sku: [async (v, { signal }) => checkUnique(v, signal)] },
  policy: 'block',
});
const result = await validation.validateCell('1', 'qty', -1, row);
result.commit; // false under 'block'
await validation.validate(rows); // chunked, resolves with a summary`;

interface Item {
  id: string;
  qty: number;
  sku: string;
}

export default {
  featureId: 'GRID-A01-F17',
  title: 'Validation engine boundary',
  description:
    'A renderer-independent validation engine with cell and row validators, commit policies and async cancellation.',
  expectedBehavior:
    'Negative quantities follow the selected policy. The SKU check takes the chosen latency and shows a pending state; a newer edit cancels the older check.',
  controls: [
    {
      name: 'policy',
      label: 'Policy',
      type: 'select',
      default: 'block',
      options: [
        { value: 'block', label: 'Block commit' },
        { value: 'commit-with-error', label: 'Commit with error' },
        { value: 'warn', label: 'Warn only' },
      ],
    },
    {
      name: 'latency',
      label: 'Async latency (ms)',
      type: 'number',
      default: 500,
      min: 0,
      max: 2000,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createValidationEngine',
      description: 'Creates the validation engine.',
    },
    {
      kind: 'Method',
      name: 'validateCell',
      description: 'Validates one proposed value.',
    },
    {
      kind: 'Method',
      name: 'validate',
      description: 'Validates all rows in chunks and resolves with a summary.',
    },
    {
      kind: 'Method',
      name: 'getValidationErrors',
      description: 'Returns stored errors keyed by row and column id.',
    },
    {
      kind: 'Event',
      name: 'validation:changed',
      description: 'Fires when stored errors change.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const latency = Number(values.latency ?? 500);
    const taken = new Set(['A-1', 'B-2']);
    const engine = createValidationEngine<Item>({
      policy: String(values.policy ?? 'block') as 'block',
      validators: {
        qty: [(v) => (Number(v) >= 0 ? undefined : 'Quantity must be >= 0')],
        sku: [
          (v, { signal }) =>
            new Promise((resolve) => {
              const timer = setTimeout(
                () =>
                  resolve(
                    taken.has(String(v)) ? 'SKU already exists' : undefined,
                  ),
                latency,
              );
              signal.addEventListener('abort', () => clearTimeout(timer));
            }),
        ],
      },
    });
    const items: Item[] = [{ id: '1', qty: 5, sku: 'C-3' }];
    const make = (columnId: 'qty' | 'sku') => {
      const input = doc.createElement('input');
      input.setAttribute('aria-label', columnId);
      input.value = String(items[0]?.[columnId] ?? '');
      const error = doc.createElement('span');
      error.id = `err-${columnId}`;
      const apply = async () => {
        const row = items[0];
        if (!row) return;
        error.textContent = 'checking...';
        const value = columnId === 'qty' ? Number(input.value) : input.value;
        const result = await engine.validateCell('1', columnId, value, row);
        if (result.superseded) return;
        error.textContent = result.errors[0]?.message ?? '';
        for (const [name, v] of Object.entries(
          engine.getCellAria('1', columnId, error.id),
        ))
          input.setAttribute(name, v);
        if (result.valid) input.removeAttribute('aria-invalid');
        if (result.commit) row[columnId] = value as never;
        status.textContent = `${engine.getValidationErrors().length} error(s)`;
      };
      input.addEventListener('change', () => void apply());
      return [input, error];
    };
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    target.append(
      ...make('qty'),
      ...make('sku'),
      action(doc, 'Validate all', () => {
        void engine
          .validate(items.map((row) => ({ id: row.id, row })))
          .then((summary) => {
            status.textContent = summary.message;
          });
      }),
      status,
    );
  },
} satisfies Example;
