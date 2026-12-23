import type { Example } from './examples.js';

export type DatePickerTag =
  'war-date-picker' | 'war-date-range-picker' | 'war-time-picker';

export interface DatePickerDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  tag: DatePickerTag;
  /** Attributes of the element; `true` is a bare attribute. */
  attributes: Readonly<Record<string, string | true>>;
  /** Properties that have no attribute, with the code that sets them. */
  properties?: { code: string; values: () => Record<string, unknown> };
  /** Buttons under the picker that call it. */
  actions?: Readonly<Record<string, (picker: HTMLElement) => void>>;
}

const pascal = (tag: string): string =>
  tag.replace(/(^|-)(\w)/g, (_, _dash: string, letter: string) =>
    letter.toUpperCase(),
  );

/** The same markup for every framework. */
function sources(demo: DatePickerDemo): Example['sources'] {
  const attributes = Object.entries(demo.attributes)
    .map(([name, value]) =>
      value === true ? ` ${name}` : ` ${name}="${value}"`,
    )
    .join('');
  const name = pascal(demo.tag);
  const markup = (element: string): string =>
    `<${element}${attributes}></${element}>`;
  const script = demo.properties
    ? `\n<script type="module">\n  const picker = document.querySelector('${demo.tag}');\n  ${demo.properties.code}\n</script>`
    : '';
  return {
    html: `${markup(demo.tag)}${script}`,
    react: markup(name),
    angular: markup(`${demo.tag}-angular`),
    vue: markup(name),
    blazor: markup(name),
  };
}

/** A live example of one of the three pickers, with the value it holds. */
export function datePickerExample(demo: DatePickerDemo): Example {
  return {
    featureId: demo.featureId,
    title: demo.title,
    description: demo.description,
    expectedBehavior: demo.expectedBehavior,
    element: demo.tag,
    status: 'stable',
    controls: [],
    sources: sources(demo),
    async render(target) {
      await import('@warlockcode/warui/components/date-picker/war-date-picker');
      await import('@warlockcode/warui/components/date-range-picker/war-date-range-picker');
      await import('@warlockcode/warui/components/time-picker/war-time-picker');
      const document = target.ownerDocument;
      const picker = document.createElement(demo.tag);
      for (const [name, value] of Object.entries(demo.attributes))
        picker.setAttribute(name, value === true ? '' : value);
      Object.assign(picker, demo.properties?.values());
      const output = document.createElement('p');
      output.setAttribute('aria-live', 'polite');
      output.textContent = `Value: ${demo.attributes.value ?? ''}`;
      picker.addEventListener('war-change', (event) => {
        output.textContent = `Value: ${(event as CustomEvent<{ value: string }>).detail.value}`;
      });
      const buttons = Object.entries(demo.actions ?? {}).map(([text, run]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', () => run(picker));
        return button;
      });
      target.replaceChildren(picker, ...buttons, output);
      await picker.updateComplete;
    },
  };
}
