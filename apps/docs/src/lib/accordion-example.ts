import type { WarAccordion } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { defineElementExample, type Attribute } from './element-example.js';

const { source, example } = defineElementExample({
  tag: 'war-accordion-list',
  names: {
    html: 'war-accordion-list',
    react: 'WarAccordionList',
    angular: 'war-accordion-list-angular',
    vue: 'WarAccordionList',
    blazor: 'WarAccordionList',
  },
});

export type AccordionValues = Readonly<
  Record<string, string | number | boolean>
>;

/** One item of markup; `extra` is placed next to the panel slot content. */
export function item(
  value: string,
  header: string,
  attributes = '',
  extra = '',
): string {
  return `<war-accordion-item value="${value}" header="${header}"${attributes}><p slot="panel">${header} details.</p>${extra}</war-accordion-item>`;
}

export const faq = (attributes: Record<string, string> = {}): string =>
  ['Shipping', 'Returns', 'Warranty']
    .map((name) => {
      const value = name.toLowerCase();
      return item(value, name, attributes[value] ?? '');
    })
    .join('');

export interface AccordionDemo {
  id: string;
  title: string;
  expected: string;
  controls: readonly Control[];
  attributes?: (values: AccordionValues) => readonly Attribute[];
  markup?: (values: AccordionValues) => string;
  /** Script setup; `log` writes to the readout under the accordion. */
  setup?: (
    accordion: WarAccordion,
    values: AccordionValues,
    log: (message: string) => void,
    button: (label: string, run: () => void) => void,
  ) => void;
}

export function accordionExample(demo: AccordionDemo): Example {
  const defaults = Object.fromEntries(
    demo.controls.map((control) => [control.name, control.default]),
  );
  const attributes = (values: AccordionValues) =>
    demo.attributes?.(values) ?? [];
  const markup = (values: AccordionValues) => demo.markup?.(values) ?? faq();
  return example(
    {
      featureId: demo.id,
      title: demo.title,
      description: demo.expected,
      expectedBehavior: demo.expected,
      controls: demo.controls,
      render(target, values) {
        const doc = target.ownerDocument;
        const accordion = doc.createElement(
          'war-accordion-list',
        ) as unknown as WarAccordion;
        for (const [name, value] of attributes(values))
          accordion.setAttribute(name, value === true ? '' : value);
        const template = doc.createElement('template');
        template.innerHTML = markup(values);
        accordion.append(template.content);
        const bar = doc.createElement('div');
        const output = doc.createElement('output');
        output.style.display = 'block';
        target.append(bar, accordion, output);
        demo.setup?.(
          accordion,
          values,
          (message) => {
            output.textContent = message;
          },
          (label, run) => {
            const button = doc.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', run);
            bar.append(button);
          },
        );
      },
    },
    (frame) => source(frame, markup(defaults), attributes(defaults)),
    (frame, values) => source(frame, markup(values), attributes(values)),
  );
}
