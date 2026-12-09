import { defineElementExample } from './element-example.js';
import type { Example } from './examples.js';
import type { Attribute } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-select',
  names: {
    html: 'war-select',
    react: 'WarSelect',
    angular: 'war-select-angular',
    vue: 'WarSelect',
    blazor: 'WarSelect',
  },
});

const fruit = [
  { value: 'apple', label: 'Apple' },
  { value: 'apricot', label: 'Apricot' },
  { value: 'banana', label: 'Banana (sold out)', disabled: true },
  { value: 'cherry', label: 'Cherry' },
];

export interface SelectDemo {
  id: string;
  title: string;
  description: string;
  /** Attributes shown in the source and set on the live element. */
  attributes?: readonly Attribute[];
  /** Replaces the default fruit options. */
  options?: readonly unknown[];
  /** Extra wiring of the live element. */
  setup?: (element: HTMLElement, target: HTMLElement) => void;
}

/** One live war-select with a readout of the last `war-change`. */
export function selectExample(demo: SelectDemo): Example {
  // Later entries win, so a demo can rename the default label.
  const attributes: readonly Attribute[] = [
    ...new Map<string, Attribute>(
      (
        [
          ['label', 'Fruit'],
          ['placeholder', 'Pick a fruit'],
          ...(demo.attributes ?? []),
        ] as Attribute[]
      ).map((entry) => [entry[0], entry]),
    ).values(),
  ];
  return example(
    {
      featureId: demo.id,
      title: demo.title,
      description: demo.description,
      expectedBehavior: demo.description,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const element = create(doc, '', attributes);
        Object.assign(element, { options: demo.options ?? fruit });
        const output = doc.createElement('output');
        output.style.display = 'block';
        element.addEventListener('war-change', (event) => {
          const { value } = (event as CustomEvent<{ value: unknown }>).detail;
          output.textContent = `war-change: ${JSON.stringify(value)}`;
        });
        target.append(element, output);
        demo.setup?.(element, target);
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
