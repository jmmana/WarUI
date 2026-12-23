import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { checkSnippet, FORM_TYPES } from '../../lib/form-type-check.js';

/** The values of the form: its paths are what `WarForm<Values>` accepts. */
interface Values {
  address: { city: string };
  items: { qty: number }[];
}

const fields = `${field('a02f24-city', 'City', 'address.city')}
${field('a02f24-qty', 'Quantity', 'items[0].qty', 'type="number"')}`;

/** What the editor starts with, by preset. */
const SNIPPETS: Record<string, string> = {
  'valid path': "form.setValue('address.city', 'Cali');",
  typo: "form.setValue('adress.city', 'Cali');",
  'wrong value type': "form.setValue('address.city', 42);",
  'array index path': "form.setValue('items[0].qty', values.items[0].qty);",
};

/** An editor whose text is type-checked, with the errors as a list. */
async function renderEditor(
  target: HTMLElement,
  code: string,
  isStrict: boolean,
): Promise<void> {
  const label = createElement(target, 'label', {
    for: 'a02f24-code',
  });
  label.textContent = 'TypeScript';
  const editor = createElement(target, 'textarea', {
    id: 'a02f24-code',
    rows: '4',
    spellcheck: 'false',
    'aria-describedby': 'a02f24-types',
  });
  editor.value = code;
  editor.style.cssText =
    'display:block;box-sizing:border-box;inline-size:100%;font-family:monospace';
  const types = createElement(target, 'details', { id: 'a02f24-types' });
  types.innerHTML = '<summary>The types the code is checked against</summary>';
  const declared = createElement(target, 'pre', {});
  declared.textContent = FORM_TYPES;
  declared.style.cssText = 'overflow:auto;font-size:0.8125rem';
  types.append(declared);
  const status = createElement(target, 'p', {
    'data-result': '',
    role: 'status',
    'aria-live': 'polite',
  });
  const errors = createElement(target, 'ul', { 'aria-label': 'Type errors' });
  target.append(label, editor, status, errors, types);
  let run = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const check = async () => {
    const own = ++run;
    status.textContent = 'Checking types…';
    const found = await checkSnippet(editor.value, isStrict);
    if (own !== run) return;
    status.textContent = found.length
      ? `Type errors: ${found.length}`
      : 'No type errors.';
    errors.replaceChildren(
      ...found.map(({ line, message }) => {
        const item = createElement(target, 'li', {});
        item.textContent = `Line ${line}: ${message}`;
        return item;
      }),
    );
  };
  editor.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => void check(), 300);
  });
  void check();
}

const example: Example = {
  featureId: 'FORM-A02-F24',
  title: 'Type-safe paths',
  description:
    'WarForm<TValues> types register, setValue and watch: WarFormFieldPath<T> lists the paths, six keys deep, and WarFormFieldPathValue<T, P> the type of each. A 200-field type checks in under 2 seconds. Edit the code: the TypeScript compiler checks it in this page.',
  expectedBehavior:
    'The typo and the wrong type report an error; the valid snippets pass. In strict mode an array item may be missing, so the array index snippet reports an error.',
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
    {
      name: 'strict',
      label: 'Strict mode for array indices',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "const form = document.querySelector('war-form') as WarForm<Values>;\nform.setValue('adress.city', 'Cali'); // compile error",
  ),
  async render(target, values) {
    const code = SNIPPETS[String(values['preset'] ?? 'typo')]!;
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
      panel: (form) => ({ values: form.getValues() }),
    });
    await renderEditor(target, code, values['strict'] === true);
  },
};

export default example;
