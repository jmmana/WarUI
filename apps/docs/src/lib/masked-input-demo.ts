import type { WarMaskedInput } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Control, Example, Framework } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-masked-input',
  names: {
    html: 'war-masked-input',
    react: 'WarMaskedInput',
    angular: 'war-masked-input-angular',
    vue: 'WarMaskedInput',
    blazor: 'WarMaskedInput',
  },
});

export type MaskedValues = Readonly<Record<string, string | boolean | number>>;
export type MaskedLibrary = typeof import('@warlockcode/warui');
type Fields = WarMaskedInput[];

export interface MaskedDemo {
  /** One entry per field: attribute pairs; the label defaults to the title. */
  fields?: readonly (readonly Attribute[])[];
  /** JavaScript properties of every field, which attributes cannot carry. */
  props?: (
    values: MaskedValues,
    index: number,
    library: MaskedLibrary,
  ) => Partial<WarMaskedInput>;
  controls?: readonly Control[];
  buttons?: readonly [
    string,
    (fields: Fields, library: MaskedLibrary) => unknown,
  ][];
  /** Line shown under the fields, refreshed on every event. */
  readout?: (fields: Fields, library: MaskedLibrary) => string;
  setup?: (
    fields: Fields,
    target: HTMLElement,
    context: {
      values: MaskedValues;
      library: MaskedLibrary;
      report: (text: string) => void;
    },
  ) => void;
  /** Attributes of the element around the fields, such as `dir`. */
  wrapper?: readonly Attribute[];
  form?: boolean;
  sources?: Partial<Record<Framework, string>>;
  /** What the automated test does and the text it expects to read. */
  check: {
    type?: string;
    run?: (fields: Fields, library: MaskedLibrary) => unknown;
    expect: string | RegExp;
  };
}

export type MaskedExample = Example & { demo: MaskedDemo };

const events = [
  'war-input',
  'war-change',
  'war-complete',
  'war-reject',
  'war-paste',
  'war-mode-change',
  'war-validation-change',
  'war-error',
  'focusin',
  'focusout',
];

export function maskedDemo(
  featureId: string,
  title: string,
  expectedBehavior: string,
  demo: MaskedDemo,
): MaskedExample {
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
          const field = doc.createElement('war-masked-input');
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

/** Value, raw characters and completion of the first field. */
export const state = ([field]: Fields): string =>
  `value=${field!.value} raw=${field!.rawValue} ${field!.completion}`;

export const root = (field: WarMaskedInput): ShadowRoot => field.shadowRoot!;

export const part = (field: WarMaskedInput, name: string): string =>
  root(field).querySelector(`[part~="${name}"]`)?.textContent?.trim() ?? '';
