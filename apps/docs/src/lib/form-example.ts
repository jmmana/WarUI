import type { WarForm } from '@warlockcode/warui';
import type { Example } from './examples.js';

/** The same form for every framework: the fields are plain markup inside `war-form`. */
export function formSources(attributes: string, fields: string, script = ''): Example['sources'] {
  const body = `>\n  <form>\n    ${fields.trim().replace(/\n/g, '\n    ')}\n  </form>\n</`;
  const code = script
    ? `\n<script type="module">\n  const form = document.querySelector('war-form');\n  ${script.replace(/\n/g, '\n  ')}\n</script>`
    : '';
  return {
    html: `<war-form${attributes}${body}war-form>${code}`,
    react: `<WarForm${attributes}${body}WarForm>`,
    angular: `<war-form-angular${attributes}${body}war-form-angular>`,
    vue: `<WarForm${attributes}${body}WarForm>`,
    blazor: `<WarForm${attributes}${body}WarForm>`,
  };
}

export interface FormExample {
  /** The fields, placed inside a `<form>`. */
  fields: string;
  attributes?: Readonly<Record<string, string>>;
  properties?: Partial<WarForm>;
  /** Shows the values or the errors under the form after each change. */
  show?: 'values' | 'errors';
}

/** Puts a war-form with its fields and a line that says what happened in `target`. */
export async function renderForm(target: HTMLElement, options: FormExample): Promise<WarForm> {
  await import('@warlockcode/warui/components/form/war-form');
  const document = target.ownerDocument;
  const element = document.createElement('war-form');
  for (const [name, value] of Object.entries(options.attributes ?? {}))
    element.setAttribute(name, value);
  Object.assign(element, options.properties);
  const form = document.createElement('form');
  form.innerHTML = options.fields;
  element.append(form);
  const output = document.createElement('pre');
  output.setAttribute('aria-label', 'Result');
  output.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;font-size:0.8125rem';
  const print = (value: unknown) => (output.textContent = JSON.stringify(value, null, 2));
  if (options.show === 'values')
    element.addEventListener('war-form-change', (event) =>
      print((event as CustomEvent<{ values: unknown }>).detail.values),
    );
  element.addEventListener('war-form-invalid', (event) =>
    print((event as CustomEvent<{ errors: unknown }>).detail.errors),
  );
  element.addEventListener('war-form-submit', (event) => {
    event.preventDefault();
    print({ submitted: (event as CustomEvent<{ values: unknown }>).detail.values });
  });
  element.addEventListener('war-form-success', (event) =>
    print({ sent: (event as CustomEvent<{ values: unknown }>).detail.values }),
  );
  target.replaceChildren(element, output);
  await element.updateComplete;
  return element;
}

/** Buttons row used by the examples. */
export const ACTIONS = `<div data-war-actions>
  <button type="submit">Save</button>
  <button type="reset">Reset</button>
</div>`;
