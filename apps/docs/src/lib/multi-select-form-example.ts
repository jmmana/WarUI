import { readScript } from './source-files.js';
import type { WarMultiSelect } from '@warlockcode/warui';
import { choice, defineElementExample } from './element-example.js';
import type { Example } from './examples.js';
import { countries } from './listbox-example.js';

const { source, example } = defineElementExample({
  tag: 'war-multi-select',
  names: {
    html: 'war-multi-select',
    react: 'WarMultiSelect',
    angular: 'war-multi-select-angular',
    vue: 'WarMultiSelect',
    blazor: 'WarMultiSelect',
  },
});

/** The page parts an example of the Forms category is built from. */
export interface FormDemo {
  doc: Document;
  /** Row of controls above the form. */
  bar: HTMLElement;
  form: HTMLFormElement;
  /** A field with its label and options, not yet placed. */
  field(label: string, options?: readonly unknown[]): WarMultiSelect;
  /** Shows the value as JSON in the panel below the form. */
  show(value: unknown): void;
  button(label: string, run: () => void, type?: 'button' | 'submit' | 'reset'): HTMLButtonElement;
  select(label: string, values: readonly string[], run: (value: string) => void): HTMLSelectElement;
  checkbox(label: string, checked: boolean, run: (on: boolean) => void): HTMLInputElement;
  input(label: string, value: string, run: (value: string) => void, type?: string): HTMLInputElement;
  /** The form's entries, as a server would receive them. */
  entries(): [string, string][];
}

interface FormExample {
  id: string;
  title: string;
  expected: string;
  /** What the HTML tab shows. */
  markup: readonly (readonly [string, string | true])[];
  setup(demo: FormDemo): void | Promise<void>;
  /** Framework source that replaces the generated tag. */
  sources?: Partial<Example['sources']>;
}

function createDemo(target: HTMLElement): { demo: FormDemo; parts: HTMLElement[] } {
  const doc = target.ownerDocument;
  const bar = doc.createElement('div');
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;margin-block-end:1rem';
  const form = doc.createElement('form');
  form.style.cssText = 'display:grid;gap:0.75rem;max-inline-size:32rem';
  const panel = doc.createElement('output');
  panel.setAttribute('data-log', '');
  panel.style.cssText =
    'display:block;white-space:pre-wrap;overflow-wrap:anywhere;min-block-size:6rem;margin-block-start:1rem';
  const labelled = <T extends HTMLElement>(text: string, control: T, first = true): T => {
    const label = doc.createElement('label');
    label.append(...(first ? [`${text} `, control] : [control, ` ${text}`]));
    bar.append(label);
    return control;
  };
  const demo: FormDemo = {
    doc,
    bar,
    form,
    field(label, options = countries) {
      const element = doc.createElement('war-multi-select') as WarMultiSelect;
      element.label = label;
      element.options = options;
      return element;
    },
    show: (value) => {
      panel.textContent = typeof value === 'string' ? value : JSON.stringify(value, null, 1);
    },
    button(label, run, type = 'button') {
      const element = doc.createElement('button');
      element.type = type;
      element.textContent = label;
      element.addEventListener('click', run);
      bar.append(element);
      return element;
    },
    select(label, values, run) {
      const element = doc.createElement('select');
      for (const value of values) {
        const option = doc.createElement('option');
        option.textContent = value;
        element.append(option);
      }
      element.addEventListener('change', () => run(element.value));
      return labelled(label, element);
    },
    checkbox(label, checked, run) {
      const element = doc.createElement('input');
      element.type = 'checkbox';
      element.checked = checked;
      element.addEventListener('change', () => run(element.checked));
      return labelled(label, element, false);
    },
    input(label, value, run, type = 'text') {
      const element = doc.createElement('input');
      element.type = type;
      element.value = value;
      element.size = 12;
      if (type === 'number') element.style.inlineSize = '5rem';
      element.addEventListener('input', () => run(element.value));
      return labelled(label, element);
    },
    entries: () => [...new FormData(form)].map(([key, value]) => [key, String(value)]),
  };
  return { demo, parts: [bar, form, panel] };
}

/** A live example with its own controls, form and result panel. */
export function formExample(config: FormExample): Example {
  return example(
    {
      featureId: config.id,
      title: config.title,
      description: config.expected,
      expectedBehavior: config.expected,
      controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
      async render(target, values) {
        if (values.theme === 'light' || values.theme === 'dark')
          target.setAttribute('data-war-theme', values.theme);
        else target.removeAttribute('data-war-theme');
        const { demo, parts } = createDemo(target);
        target.replaceChildren(...parts);
        await config.setup(demo);
      },
    },
    (frame) => readScript(config.sources?.[frame] ?? source(frame, '', config.markup)),
  );
}
