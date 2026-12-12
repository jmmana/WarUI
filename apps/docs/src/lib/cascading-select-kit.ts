import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-cascading-select',
  names: {
    html: 'war-cascading-select',
    react: 'WarCascadingSelect',
    angular: 'war-cascading-select-angular',
    vue: 'WarCascadingSelect',
    blazor: 'WarCascadingSelect',
  },
});

/** The live element, typed loosely: demos set any public property. */
export type CascadingElement = HTMLElement &
  Record<string, unknown> & {
    show(): void;
    hide(): void;
    clear(): void;
    reset(): void;
    search(text: string): void;
    setValue(value: unknown): void;
    setOptions(options: readonly unknown[]): void;
    expandTo(path: readonly unknown[]): Promise<unknown>;
  };

export interface CascadingScenario {
  attributes?: readonly Attribute[];
  options?: readonly unknown[];
  props?: Record<string, unknown>;
  actions?: Record<string, (element: CascadingElement) => void>;
  events?: readonly string[];
  state?: (element: CascadingElement) => string;
  form?: boolean;
}

export const cascadingGeo = [
  {
    value: 'co',
    label: 'Colombia',
    children: [
      {
        value: 'ant',
        label: 'Antioquia',
        children: [
          { value: 'med', label: 'Medellín' },
          { value: 'env', label: 'Envigado' },
        ],
      },
      {
        value: 'cun',
        label: 'Cundinamarca',
        children: [{ value: 'bog', label: 'Bogotá' }],
      },
    ],
  },
  {
    value: 'mx',
    label: 'México',
    children: [
      {
        value: 'jal',
        label: 'Jalisco',
        children: [{ value: 'gdl', label: 'Guadalajara' }],
      },
    ],
  },
  {
    value: 'cl',
    label: 'Chile (closed)',
    disabled: true,
    disabledReason: 'Closed this season',
  },
];

/** A balanced generated tree for size and speed demos. */
export function cascadingTree(
  depth: number,
  breadth: number,
  prefix = 'n',
): unknown[] {
  return Array.from({ length: breadth }, (_, i) => {
    const value = `${prefix}${i + 1}`;
    return depth > 1
      ? {
          value,
          label: `Item ${value}`,
          children: cascadingTree(depth - 1, breadth, `${value}.`),
        }
      : { value, label: `Item ${value}` };
  });
}

/** A loader that answers after a short pause, with a generated child list. */
export function cascadingLoader(delay = 300) {
  return (node: { label: string; level: number }) =>
    new Promise<unknown[]>((resolve) =>
      setTimeout(
        () =>
          resolve(
            Array.from({ length: 3 }, (_, i) => ({
              value: `${node.label}-${i + 1}`,
              label: `${node.label} ${i + 1}`,
              ...(node.level < 2 ? { isLeaf: false } : {}),
            })),
          ),
        delay,
      ),
    );
}

export const cascadingLazy = [
  { value: 'a', label: 'Branch A', isLeaf: false },
  { value: 'b', label: 'Branch B', isLeaf: false },
  { value: 'c', label: 'Leaf C' },
];

const EVENTS = [
  'war-change',
  'war-expand',
  'war-openchange',
  'war-searchtext',
  'war-validitychange',
  'war-loaderror',
  'war-limitreached',
  'war-dataerror',
];

/** One live war-cascading-select with controls, state and an event log. */
export function cascadingSelectDemo(
  id: string,
  title: string,
  description: string,
  scenario: CascadingScenario = {},
): Example {
  const attributes: readonly Attribute[] = [
    ...new Map<string, Attribute>(
      (
        [
          ['label', 'Place'],
          ['placeholder', 'Pick a place'],
          ...(scenario.attributes ?? []),
        ] as Attribute[]
      ).map((a) => [a[0], a]),
    ).values(),
  ];
  return example(
    {
      featureId: id,
      title,
      description,
      expectedBehavior: description,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const element = create(doc, '', attributes) as CascadingElement;
        Object.assign(
          element,
          { options: scenario.options ?? cascadingGeo },
          scenario.props,
        );
        const state = doc.createElement('output');
        state.dataset['role'] = 'state';
        const log = doc.createElement('output');
        log.dataset['role'] = 'log';
        const refresh = () => {
          state.textContent = scenario.state
            ? scenario.state(element)
            : `value: ${JSON.stringify(element['value'] ?? null)}`;
        };
        for (const name of scenario.events ?? EVENTS)
          element.addEventListener(name, (event) => {
            const detail = JSON.stringify(
              (event as CustomEvent<unknown>).detail,
              (key, v: unknown) =>
                key === 'node' || key === 'problems' ? undefined : v,
            );
            log.textContent = [
              `${name} ${detail ?? ''}`,
              ...log.textContent.split('\n').filter(Boolean),
            ]
              .slice(0, 4)
              .join('\n');
            setTimeout(refresh);
          });
        const row = doc.createElement('div');
        for (const [text, run] of Object.entries(scenario.actions ?? {})) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.addEventListener('click', () => {
            run(element);
            setTimeout(refresh);
          });
          row.append(button);
        }
        if (scenario.form) {
          const form = doc.createElement('form');
          const result = doc.createElement('output');
          result.dataset['role'] = 'form';
          const submit = doc.createElement('button');
          submit.textContent = 'Submit';
          const reset = doc.createElement('button');
          reset.type = 'reset';
          reset.textContent = 'Reset';
          element.setAttribute('name', 'place');
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            result.textContent = JSON.stringify([
              ...new FormData(form).entries(),
            ]);
          });
          form.append(element, submit, reset, result);
          target.append(form);
        } else target.append(element);
        target.append(row, state, log);
        refresh();
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
