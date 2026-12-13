import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-transfer-list',
  names: {
    html: 'war-transfer-list',
    react: 'WarTransferList',
    angular: 'war-transfer-list-angular',
    vue: 'WarTransferList',
    blazor: 'WarTransferList',
  },
});

/** The live element, typed loosely: demos set any public property. */
export type TransferElement = HTMLElement &
  Record<string, unknown> & {
    getValue(): unknown;
    getSelection(side?: string): unknown;
    moveSelected(move: unknown): Promise<unknown>;
    moveAll(move: unknown): Promise<unknown>;
    moveKeys(keys: unknown[], move: unknown): Promise<unknown>;
    selectAll(side?: string): void;
    clearSelection(side?: string): void;
    reset(): void;
  };

export interface TransferScenario {
  attributes?: readonly Attribute[];
  items?: readonly unknown[];
  props?: Record<string, unknown>;
  actions?: Record<string, (element: TransferElement) => void>;
  events?: readonly string[];
  state?: (element: TransferElement) => string;
  form?: boolean;
}

export const transferWords = [
  'read',
  'write',
  'delete',
  'share',
  'audit',
  'export',
  'import',
  'archive',
];

export const transferPeople = [
  { key: 'ana', label: 'Ana Ruiz', description: 'Design' },
  { key: 'ben', label: 'Ben Osei', description: 'Engineering' },
  {
    key: 'cho',
    label: 'Cho Min',
    description: 'Support',
    disabled: true,
    disabledReason: 'On leave',
  },
  { key: 'dev', label: 'Dev Patel', description: 'Engineering' },
  { key: 'eli', label: 'Eli Stone', description: 'Finance', locked: true },
  { key: 'fay', label: 'Fay Adler', description: 'Design' },
];

/** A generated list for size and speed demos. */
export function transferGenerate(
  count: number,
): { key: string; label: string }[] {
  return Array.from({ length: count }, (_, i) => ({
    key: `k${i + 1}`,
    label: `Item ${i + 1}`,
  }));
}

const EVENTS = [
  'war-change',
  'war-selectionchange',
  'war-beforetransfer',
  'war-limitreached',
  'war-dataerror',
  'war-validitychange',
];

/** One live war-transfer-list with controls, state and an event log. */
export function transferListDemo(
  id: string,
  title: string,
  description: string,
  scenario: TransferScenario = {},
): Example {
  const attributes: readonly Attribute[] = [
    ...new Map<string, Attribute>(
      (
        [
          ['source-title', 'Available'],
          ['target-title', 'Chosen'],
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
        const element = create(doc, '', attributes) as TransferElement;
        Object.assign(
          element,
          { items: scenario.items ?? transferWords },
          scenario.props,
        );
        const state = doc.createElement('output');
        state.dataset['role'] = 'state';
        const log = doc.createElement('output');
        log.dataset['role'] = 'log';
        const refresh = () => {
          state.textContent = scenario.state
            ? scenario.state(element)
            : `value: ${JSON.stringify(element.getValue())}`;
        };
        for (const name of scenario.events ?? EVENTS)
          element.addEventListener(name, (event) => {
            const detail = JSON.stringify(
              (event as CustomEvent<unknown>).detail,
              (key, v: unknown) =>
                key === 'movedItems' || key === 'previousValue' ? undefined : v,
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
          element.setAttribute('name', 'picked');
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
