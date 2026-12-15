import type { Attribute } from './element-example.js';
import type { Example } from './examples.js';
import { selectExample } from './select-example.js';

/** The live element, typed loosely: demos set any public property. */
export type SelectElement = HTMLElement &
  Record<string, unknown> & {
    show(): void;
    hide(): void;
    toggle(): void;
    clear(): void;
    reset(): void;
    reload(): void;
    search(query: string): void;
    setValue(value: unknown): void;
    reportValidity(): boolean;
  };

export interface SelectScenario {
  attributes?: readonly Attribute[];
  options?: readonly unknown[];
  props?: Record<string, unknown>;
  /** Buttons that drive the element. */
  actions?: Record<string, (element: SelectElement) => void>;
  /** Events written to a log, newest first. */
  events?: readonly string[];
  /** Live state shown under the element. */
  state?: (element: SelectElement) => string | Promise<string>;
  /** Wraps the element in a form with submit and reset buttons. */
  form?: boolean;
  /** Anything else, such as slotted content. */
  setup?: (element: SelectElement, target: HTMLElement) => void;
}

export const cities = [
  'Amsterdam',
  'Bogotá',
  'Boston',
  'Medellín',
  'New York',
  'São Paulo',
  'York',
];

export const food = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango', 'Papaya'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
];

export const numbered = Array.from({ length: 60 }, (_, i) => `Item ${i + 1}`);

export const multi: Attribute = ['multiple', true];

export const plain = ['Basil', 'Garlic', 'Mint', 'Oregano', 'Thyme'];

export const people = [
  {
    value: 'ada',
    label: 'Ada',
    icon: '★',
    description: 'Engineering',
    badge: 3,
  },
  {
    value: 'grace',
    label: 'Grace',
    icon: '●',
    description: 'Compilers',
    badge: 7,
  },
  {
    value: 'alan',
    label: 'Alan',
    icon: '◆',
    description: 'On leave',
    disabled: true,
  },
];

export const many = Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`);

/** Resolves after `ms`, rejecting when the request is cancelled. */
export function later<T>(value: T, ms = 600, signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(value), ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new Error('aborted'));
    });
  });
}

/** A pretend server that searches `cities`. */
export const cityServer = (
  query: string,
  context: { signal: AbortSignal },
): Promise<string[]> =>
  later(
    cities.filter((c) => c.toLowerCase().includes(query.toLowerCase())),
    600,
    context.signal,
  );

export function selectDemo(
  id: string,
  title: string,
  description: string,
  scenario: SelectScenario = {},
): Example {
  return selectExample({
    id,
    title,
    description,
    attributes: scenario.attributes,
    options: scenario.options,
    setup(node, target) {
      const element = node as SelectElement;
      const doc = target.ownerDocument;
      Object.assign(element, scenario.props);
      const state = doc.createElement('output');
      state.dataset.role = 'state';
      state.style.display = 'block';
      const log = doc.createElement('output');
      log.dataset.role = 'log';
      log.style.display = 'block';
      log.style.whiteSpace = 'pre-line';
      const refresh = () => {
        if (scenario.state)
          void Promise.resolve(scenario.state(element)).then((text) => {
            state.textContent = text;
          });
      };
      const button = (text: string, run?: () => void) => {
        const control = doc.createElement('button');
        control.type = 'button';
        control.textContent = text;
        control.addEventListener('click', () => {
          run?.();
          setTimeout(refresh);
        });
        return control;
      };
      for (const name of scenario.events ?? [])
        element.addEventListener(name, (event) => {
          const { detail } = event as CustomEvent<unknown>;
          const text = JSON.stringify(detail, (key, value: unknown) =>
            key === 'option' || key === 'previousOption' ? undefined : value,
          );
          log.textContent = [`${name} ${text ?? ''}`]
            .concat(log.textContent.split('\n').filter(Boolean))
            .slice(0, 4)
            .join('\n');
        });
      for (const name of [
        'war-change',
        'war-open',
        'war-close',
        'war-pin-change',
        'war-state-restore',
        'war-persist',
        'focusout',
      ])
        element.addEventListener(name, () => setTimeout(refresh));
      const row = doc.createElement('div');
      for (const [text, run] of Object.entries(scenario.actions ?? {}))
        row.append(button(text, () => run(element)));
      if (scenario.form) {
        const form = doc.createElement('form');
        const result = doc.createElement('output');
        result.dataset.role = 'form';
        const submit = doc.createElement('button');
        submit.textContent = 'Submit';
        const reset = doc.createElement('button');
        reset.type = 'reset';
        reset.textContent = 'Reset';
        element.setAttribute('name', 'choice');
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const values = new FormData(form).getAll('choice');
          result.textContent = `choice=${values.filter((v) => typeof v === 'string').join(',')}`;
        });
        form.addEventListener('reset', () => {
          result.textContent = '';
          setTimeout(refresh);
        });
        form.append(element, submit, reset, result);
        target.prepend(form);
      }
      target.append(row, state, log);
      scenario.setup?.(element, target);
      refresh();
    },
  });
}

/** Writes one assertion result under the demo, so a demo runs the behaviour it describes. */
export function check(
  target: HTMLElement,
  name: string,
  passed: boolean,
  detail = '',
): void {
  const line = target.ownerDocument.createElement('output');
  line.dataset.role = 'check';
  line.dataset.passed = String(passed);
  line.style.display = 'block';
  line.textContent = `${passed ? 'PASS' : 'FAIL'}: ${name}${detail ? ` (${detail})` : ''}`;
  target.append(line);
}
