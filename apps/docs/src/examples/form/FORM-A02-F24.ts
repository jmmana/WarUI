import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

/** The values of the form: its paths are what `WarForm<Values>` accepts. */
interface Values {
  address: { city: string };
  items: { qty: number }[];
}

const fields = `${field('a02f24-city', 'City', 'address.city')}
${field('a02f24-qty', 'Quantity', 'items[0].qty', 'type="number"')}
<p>TypeScript: <code data-code></code></p>
<p data-result role="status" aria-live="polite"></p>`;

/** Each snippet and what `tsc` says of it, as the type test of war-form proves. */
const SNIPPETS: Record<string, readonly [string, string]> = {
  'valid path': ["setValue('address.city', 'Cali');", 'No type errors.'],
  typo: [
    "setValue('adress.city', 'Cali');",
    `Argument of type '"adress.city"' is not assignable to a path of the form.`,
  ],
  'wrong value type': [
    "setValue('address.city', 42);",
    "Argument of type 'number' is not assignable to parameter of type 'string'.",
  ],
  'array index path': ["setValue('items[0].qty', 2);", 'No type errors.'],
};

const example: Example = {
  featureId: 'FORM-A02-F24',
  title: 'Type-safe paths',
  description:
    'WarForm<TValues> types register, setValue and watch: WarFormFieldPath<T> lists the paths, five keys deep, and WarFormFieldPathValue<T, P> the type of each. The snippets show what the compiler reports.',
  expectedBehavior:
    'The typo and the wrong type report an error; the valid snippets pass.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'preset',
      label: 'Snippet',
      type: 'select',
      default: 'typo',
      options: Object.keys(SNIPPETS).map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    "const form = document.querySelector('war-form') as WarForm<Values>;\nform.setValue('adress.city', 'Cali'); // compile error",
  ),
  async render(target, values) {
    const [code, result] = SNIPPETS[String(values['preset'] ?? 'typo')]!;
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { address: { city: 'Cali' }, items: [{ qty: 1 }] },
      },
      actions: {
        'Write with typed paths': async (form) => {
          const typed = form as WarForm<Values>;
          await typed.setValue('address.city', 'Medellin');
          await typed.setValue('items[0].qty', 2);
        },
      },
      panel: (form) => ({ snippet: code, values: form.getValues() }),
      setup: (form) => {
        form.querySelector('[data-code]')!.textContent = code;
        form.querySelector('[data-result]')!.textContent = result;
      },
    });
  },
};

export default example;
