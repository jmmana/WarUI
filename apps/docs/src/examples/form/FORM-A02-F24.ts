import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<div><label for="a02f24-code">TypeScript</label>
<textarea id="a02f24-code" name="code" rows="3" style="inline-size:100%;font-family:monospace" spellcheck="false"></textarea></div>
<ul data-errors aria-live="polite" aria-label="Type errors"></ul>`;

const SNIPPETS: Record<string, string> = {
  'valid path': "setValue('address.city', 'Cali');",
  typo: "setValue('adress.city', 'Cali');",
  'wrong value type': "setValue('address.city', 42);",
  'array index path': "setValue('items[0].qty', 2);",
};

const example: Example = {
  featureId: 'FORM-A02-F24',
  title: 'Type-safe paths',
  description:
    'WarForm<TValues> types setValue: FieldPath<T> lists the paths (five keys deep) and FieldPathValue<T, P> the type of each. The check below runs TypeScript in your browser.',
  expectedBehavior:
    'The typo and the wrong type are listed as errors; the valid snippets pass.',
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
      label: 'Strict array indices',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "const form = document.querySelector('war-form') as WarForm<Values>;\nform.setValue('adress.city', 'Cali'); // compile error",
  ),
  async render(target, values) {
    const { checkSnippet } = await import('../../lib/form-path-check.js');
    const code = SNIPPETS[String(values['preset'] ?? 'typo')]!;
    await renderFormDemo(target, {
      fields,
      properties: { initialValues: { code } },
      actions: {
        'Check types': () => check(),
      },
      panel: () => ({ snippet: code }),
      setup: () => check(),
    });
    function check(): void {
      const written = target.querySelector('textarea')!.value || code;
      const list = target.querySelector('[data-errors]')!;
      const found = checkSnippet(written, values['strict'] === true);
      list.replaceChildren(
        ...(found.length ? found : ['No type errors.']).map((message) => {
          const item = target.ownerDocument.createElement('li');
          item.textContent = message;
          return item;
        }),
      );
    }
  },
};

export default example;
