import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${[0, 1, 2]
  .map(
    (row) =>
      `${field(`a02f14-qty-${row}`, `Quantity ${row + 1}`, `items[${row}].qty`, 'type="number"')}
${field(`a02f14-price-${row}`, `Price ${row + 1}`, `items[${row}].price`, 'type="number"')}`,
  )
  .join('\n')}
${field('a02f14-notes', 'Notes', 'notes')}
<p>Total: <output role="status" data-total>0</output></p>`;

const START = {
  items: [0, 1, 2].map(() => ({ qty: 1, price: 10 })),
  notes: '',
};

const PATTERNS = {
  wildcard: ['items.*.qty', 'items.*.price'],
  subtree: ['items'],
  'exact path': ['items[0].qty'],
};

const example: Example = {
  featureId: 'FORM-A02-F14',
  title: 'Path watchers',
  description:
    'watch(paths, listener, { exact, compute, equality }) follows a path, several, a subtree or items.*.qty, and calls once per change or batch. * is one key; ** is refused. React reads the result with its own state.',
  expectedBehavior:
    'Quantities and prices change the total; the notes do not call the watcher.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'pattern',
      label: 'Pattern',
      type: 'select',
      default: 'wildcard',
      options: Object.keys(PATTERNS).map((value) => ({ value, label: value })),
    },
    { name: 'exact', label: 'exact', type: 'checkbox', default: false },
    {
      name: 'equality',
      label: 'equality',
      type: 'select',
      default: 'shallow',
      options: ['reference', 'shallow', 'deep'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: demoSources(
    fields,
    "form.watch(['items.*.qty', 'items.*.price'], (total) => draw(total), {\n  compute: (values) => sum(values),\n});",
  ),
  async render(target, values) {
    const pattern = String(values['pattern'] ?? 'wildcard') as 'wildcard';
    let calls = 0;
    let total = 0;
    await renderFormDemo(target, {
      fields,
      properties: { initialValues: START },
      actions: {
        'Same quantity again': (form) =>
          form.setValue('items[0].qty', form.getValue('items[0].qty')),
      },
      panel: () => ({ calls, total }),
      setup: (form) => {
        const output = form.querySelector('[data-total]')!;
        form.watch(
          PATTERNS[pattern],
          (result) => {
            calls++;
            total = result as number;
            output.textContent = String(total);
            // The panel was drawn before the watchers heard of the change.
            const panel = target.querySelector('pre');
            if (panel)
              panel.textContent = JSON.stringify({ calls, total }, null, 2);
          },
          {
            exact: values['exact'] === true,
            equality: String(values['equality'] ?? 'shallow') as 'shallow',
            compute: () =>
              (form.getValues()['items'] as { qty: number; price: number }[])
                .map(({ qty, price }) => Number(qty) * Number(price))
                .reduce((sum, value) => sum + value, 0),
          },
        );
      },
    });
  },
};

export default example;
