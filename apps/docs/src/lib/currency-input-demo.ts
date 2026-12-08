import type { WarCurrencyInput } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Control, Example, Framework } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-currency-input',
  names: {
    html: 'war-currency-input',
    react: 'WarCurrencyInput',
    angular: 'war-currency-input-angular',
    vue: 'WarCurrencyInput',
    blazor: 'WarCurrencyInput',
  },
});

export type CurrencyValues = Readonly<
  Record<string, string | boolean | number>
>;
export type CurrencyLibrary = typeof import('@warlockcode/warui');
type Fields = WarCurrencyInput[];

export interface CurrencyDemo {
  /** One entry per field: attribute pairs; the label defaults to the title. */
  fields?: readonly (readonly Attribute[])[];
  /** JavaScript properties of every field, which attributes cannot carry. */
  props?: (
    values: CurrencyValues,
    index: number,
    library: CurrencyLibrary,
  ) => Partial<WarCurrencyInput>;
  controls?: readonly Control[];
  buttons?: readonly [
    string,
    (fields: Fields, library: CurrencyLibrary) => unknown,
  ][];
  /** Line shown under the fields, refreshed on every event. */
  readout?: (fields: Fields, library: CurrencyLibrary) => string;
  setup?: (
    fields: Fields,
    target: HTMLElement,
    context: {
      values: CurrencyValues;
      library: CurrencyLibrary;
      report: (text: string) => void;
    },
  ) => void;
  /** Attributes of the element around the fields, such as `dir`. */
  wrapper?: readonly Attribute[];
  form?: boolean;
  sources?: Partial<Record<Framework, string>>;
  /** What the automated test does and the text it expects to read. */
  check: {
    /** Typed into the first field and committed. */
    type?: string;
    run?: (fields: Fields, library: CurrencyLibrary) => unknown;
    expect: string | RegExp;
  };
}

export type CurrencyExample = Example & { demo: CurrencyDemo };

const events = [
  'war-change',
  'war-commit',
  'war-currency-change',
  'input',
  'focusin',
  'focusout',
];

export function currencyDemo(
  featureId: string,
  title: string,
  expectedBehavior: string,
  demo: CurrencyDemo,
): CurrencyExample {
  const fields = demo.fields ?? [[]];
  const attributes = (index: number): Attribute[] => {
    const own = fields[index] ?? [];
    return own.some(([name]) => name === 'label')
      ? [...own]
      : [['label', title], ...own];
  };
  const built = example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls: demo.controls ?? [],
      async render(target, values) {
        const library = await import('@warlockcode/warui');
        const doc = target.ownerDocument;
        const box = doc.createElement(demo.form ? 'form' : 'div');
        box.style.display = 'grid';
        box.style.gap = '12px';
        box.style.maxWidth = '32rem';
        for (const [name, value] of demo.wrapper ?? [])
          box.setAttribute(name, value === true ? '' : value);
        const list = fields.map((_, index) => {
          const field = doc.createElement('war-currency-input');
          for (const [name, value] of attributes(index))
            field.setAttribute(name, value === true ? '' : value);
          Object.assign(field, demo.props?.(values, index, library));
          box.append(field);
          return field;
        });
        const output = doc.createElement('output');
        output.style.display = 'block';
        output.style.whiteSpace = 'pre-wrap';
        const report = (text: string) => {
          output.textContent = text;
        };
        const refresh = () => {
          if (demo.readout) report(demo.readout(list, library));
        };
        for (const [text, action] of demo.buttons ?? []) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.style.justifySelf = 'start';
          button.addEventListener('click', async () => {
            const result = await action(list, library);
            await Promise.all(list.map((field) => field.updateComplete));
            if (typeof result === 'string') report(result);
            else refresh();
          });
          box.append(button);
        }
        if (demo.form) {
          const submit = doc.createElement('button');
          submit.textContent = 'Submit';
          const reset = doc.createElement('button');
          reset.type = 'reset';
          reset.textContent = 'Reset';
          box.append(submit, reset);
          box.addEventListener('submit', (event) => {
            event.preventDefault();
            report(JSON.stringify([...new FormData(box as HTMLFormElement)]));
          });
        }
        for (const name of events)
          box.addEventListener(name, () => setTimeout(refresh));
        target.replaceChildren(box, output);
        demo.setup?.(list, box, { values, library, report });
        await Promise.all(list.map((field) => field.updateComplete));
        refresh();
      },
    },
    (frame) =>
      fields.map((_, i) => source(frame, '', attributes(i))).join('\n'),
  );
  return { ...built, sources: { ...built.sources, ...demo.sources }, demo };
}

/** Amount and currency of the first field. */
export const state = ([field]: Fields): string =>
  `value=${field!.value} shown=${field!.display(field!.value)} ${field!.validationText}`;

/** Types into a field and leaves it, as a person would. */
export async function enter(
  field: WarCurrencyInput,
  text: string,
): Promise<void> {
  const input = field.shadowRoot!.querySelector('input')!;
  input.focus();
  await field.updateComplete;
  input.value = text;
  input.dispatchEvent(new Event('input'));
  input.blur();
  await field.updateComplete;
}

export const part = (field: WarCurrencyInput, name: string): string =>
  field.shadowRoot!.querySelector(`[part~="${name}"]`)?.textContent?.trim() ??
  '';
