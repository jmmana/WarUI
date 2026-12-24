import { pickerExample, type Harness } from './datetime-example.js';
import type { Control, Example } from './examples.js';

export interface Feature {
  title: string;
  /** What the reader should do and what happens. */
  behaviour: string;
  props?: Record<string, unknown>;
  /** Live controls; each name is a property of the picker. */
  controls?: Control[];
  setup?: (h: Harness) => void;
  /** Hand-written script for the source tabs, when setup does the work. */
  script?: string;
}

const base = {
  mode: 'date',
  valueType: 'iso',
  isoFormat: 'date',
  locale: 'en-US',
  format: 'yyyy-MM-dd',
  display: 'inline',
  showInput: true,
  defaultValue: '2024-03-15',
};

const kebab = (name: string): string =>
  name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const simple = (value: unknown): boolean =>
  ['string', 'number', 'boolean'].includes(typeof value) ||
  (Array.isArray(value) && value.every((v) => typeof v !== 'object'));

const code = (value: unknown): string =>
  typeof value === 'function' ? value.toString() : JSON.stringify(value);

/** Builds a live example from a feature description; sources come from the same properties. */
export function featureExample(featureId: string, feature: Feature): Example {
  const props: Record<string, unknown> = { ...base, ...feature.props };
  const own = Object.entries(feature.props ?? {});
  const attributes = Object.entries(props)
    .filter(([, value]) => simple(value) && value !== false)
    .map(
      ([key, value]) =>
        [kebab(key), value === true ? true : String(value)] as const,
    );
  const script = [
    ...own
      .filter(([, value]) => !simple(value))
      .map(([key, value]) => `picker.${key} = ${code(value)};`),
    feature.script ?? '',
  ]
    .filter(Boolean)
    .join('\n');
  return pickerExample({
    featureId,
    title: feature.title,
    description: feature.behaviour,
    expectedBehavior: feature.behaviour,
    controls: feature.controls ?? [],
    api: own.map(([key, value]) => ({
      kind: 'Property',
      name: key,
      type: Array.isArray(value) ? 'array' : typeof value,
      description: `Used by "${feature.title}".`,
    })),
    attributes,
    script,
    // Fresh copies so one rendering cannot change the next.
    props: (values) =>
      Object.fromEntries(
        Object.entries({
          ...props,
          ...Object.fromEntries(
            (feature.controls ?? []).map((c) => [
              c.name,
              values[c.name] ?? c.default,
            ]),
          ),
        }).map(([key, value]) => [
          key,
          Array.isArray(value) ? [...value] : value,
        ]),
      ),
    ...(feature.setup ? { setup: feature.setup } : {}),
  });
}

/** Puts the picker in a real form with Submit and Reset, and prints what the form would send. */
export function inForm(h: Harness): HTMLFormElement {
  const { doc, el } = h;
  el.setAttribute('name', 'date');
  const form = doc.createElement('form');
  el.replaceWith(form);
  const submit = doc.createElement('button');
  submit.type = 'submit';
  submit.textContent = 'Submit';
  const reset = doc.createElement('button');
  reset.type = 'reset';
  reset.textContent = 'Reset';
  const sent = doc.createElement('output');
  sent.dataset.sent = '';
  sent.style.display = 'block';
  form.append(el, submit, reset, sent);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    sent.textContent = `sent: ${[...new FormData(form)]
      .map(([k, v]) => `${k}=${String(v)}`)
      .join('&')}`;
  });
  return form;
}
