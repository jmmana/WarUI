import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Control, Example, Framework } from './examples.js';

type Attribute = readonly [string, string | true];
type Values = Readonly<Record<string, string | boolean | number>>;

const tags: Record<Framework, string> = {
  html: 'war-date-time-picker',
  react: 'WarDateTimePicker',
  angular: 'war-date-time-picker-angular',
  vue: 'WarDateTimePicker',
  blazor: 'WarDateTimePicker',
};

function attribute(frame: Framework, [name, value]: Attribute): string {
  const camel = name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  const pascal = (camel[0] ?? '').toUpperCase() + camel.slice(1);
  if (frame === 'blazor') return `${pascal}="${value}"`;
  if (frame === 'react') return value === true ? camel : `${camel}="${value}"`;
  if (frame === 'angular' && value === true) return `[${camel}]="true"`;
  return value === true ? name : `${name}="${value}"`;
}

/** Source snippets for the five framework tabs, generated from one attribute list. */
export function pickerSource(
  frame: Framework,
  attributes: readonly Attribute[] = [],
  script = '',
): string {
  const tag = tags[frame];
  const props = attributes
    .map((entry) => ` ${attribute(frame, entry)}`)
    .join('');
  const markup = `<${tag}${props}></${tag}>`;
  return script === '' ? markup : `${markup}\n\n${script}`;
}

/** Readable text for a value or event detail, with `Date` shown as `Date(iso)`. */
export function show(value: unknown): string {
  const text = JSON.stringify(
    value,
    function (this: Record<string, unknown>, key: string, v: unknown) {
      const original = this[key];
      if (original instanceof Date)
        return Number.isNaN(original.getTime())
          ? 'Invalid Date'
          : `Date(${original.toISOString()})`;
      return v === undefined ? '(undefined)' : v;
    },
  );
  return text;
}

/** Types text into the picker's input as a user would and presses Enter. */
export function typeInto(el: WarDateTimePicker, value: string): void {
  const input = el.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
  if (!input) return;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
}

/** Types characters into the active segment of a segments-mode picker, one key at a time. */
export function typeSegments(el: WarDateTimePicker, text: string): void {
  for (const char of text) {
    el.shadowRoot?.querySelector('[part=segment][data-active]')?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: char,
        bubbles: true,
        cancelable: true,
      }),
    );
  }
}

/** Sends one key to the segment of the given kind (or the input when freeText). */
export function pressSegment(
  el: WarDateTimePicker,
  kind: string,
  key: string,
  init: KeyboardEventInit = {},
): void {
  const node =
    el.shadowRoot?.querySelector(`[part=segment][data-kind="${kind}"]`) ??
    el.shadowRoot?.querySelector('[part=input]');
  node?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
}

/** Moves focus out of the field the way a user tabbing away does. */
export function blurInput(el: WarDateTimePicker): void {
  const input = el.shadowRoot?.querySelector('input[part=input]');
  if (input) input.dispatchEvent(new FocusEvent('blur'));
  else
    el.shadowRoot
      ?.querySelector('[part~=segments]')
      ?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
}

export interface Harness {
  readonly doc: Document;
  readonly el: WarDateTimePicker;
  readonly toolbar: HTMLElement;
  readonly state: HTMLElement;
  log(message: string): void;
  button(label: string, run: () => void): HTMLButtonElement;
  note(label: string, text: string): HTMLElement;
  refresh(): void;
}

export interface PickerSpec {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls: readonly Control[];
  api: NonNullable<Example['api']>;
  attributes: readonly Attribute[];
  script?: string;
  /** Properties set on the element before it is attached (including non-attribute ones). */
  props?: (values: Values) => Record<string, unknown>;
  /** Called after the element is attached; add buttons and notes to the harness. */
  setup?: (harness: Harness, values: Values) => void;
  /** Extra text for the state line. */
  describe?: (harness: Harness) => string;
  /** Events to log; defaults to all picker events. */
  events?: readonly string[];
}

const EVENTS = [
  'value-input',
  'value-change',
  'invalid',
  'range-violation',
  'value-type-resolved',
  'external-update-conflict',
  'reset-request',
  'virtual-range',
  'view-change',
  'mode-change',
  'format-warning',
  'variant-change',
  'open',
  'close',
  'input-change',
  'cleared',
  'reverted',
  'parse-error',
  'parsed',
  'paste',
  'paste-rejected',
  'segment-change',
  'partial-change',
  'announce',
  'range-change',
  'range-invalid',
  'validation',
  'keyboard-command',
  'availability-error',
];

export function select(
  name: string,
  label: string,
  defaultValue: string,
  values: readonly string[],
): Control {
  return {
    name,
    label,
    type: 'select',
    default: defaultValue,
    options: values.map((value) => ({ value, label: value })),
  };
}

export const text = (name: string, label: string, def: string): Control => ({
  name,
  label,
  type: 'text',
  default: def,
});

export const check = (name: string, label: string, def: boolean): Control => ({
  name,
  label,
  type: 'checkbox',
  default: def,
});

export function pickerExample(spec: PickerSpec): Example {
  const sources = Object.fromEntries(
    (['html', 'react', 'angular', 'vue', 'blazor'] as const).map((frame) => [
      frame,
      pickerSource(frame, spec.attributes, spec.script),
    ]),
  ) as Record<Framework, string>;
  return {
    featureId: spec.featureId,
    title: spec.title,
    description: spec.description,
    expectedBehavior: spec.expectedBehavior,
    status: 'experimental',
    element: 'war-date-time-picker',
    api: spec.api,
    controls: spec.controls,
    sources,
    async render(target, values) {
      await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = doc.createElement('war-date-time-picker') as WarDateTimePicker;
      el.setAttribute('time-zone', 'UTC');
      el.setAttribute('label', spec.title);
      for (const [key, value] of Object.entries(spec.props?.(values) ?? {}))
        (el as unknown as Record<string, unknown>)[key] = value;
      const toolbar = doc.createElement('div');
      const state = doc.createElement('output');
      state.setAttribute('aria-label', 'Current state');
      state.style.display = 'block';
      const list = doc.createElement('ol');
      list.setAttribute('aria-label', 'Event log');
      const harness: Harness = {
        doc,
        el,
        toolbar,
        state,
        log(message) {
          const item = doc.createElement('li');
          item.textContent = message;
          list.prepend(item);
          while (list.children.length > 12) list.lastElementChild?.remove();
        },
        button(label, run) {
          const b = doc.createElement('war-button');
          b.type = 'button';
          b.textContent = label;
          b.addEventListener('click', () => {
            try {
              run();
            } catch (error) {
              harness.log(`error: ${(error as Error).message}`);
            }
            harness.refresh();
          });
          toolbar.append(b);
          return b;
        },
        note(label, content) {
          const p = doc.createElement('p');
          p.textContent = `${label}: ${content}`;
          toolbar.append(p);
          return p;
        },
        refresh() {
          let value = '(not mounted)';
          try {
            value = show(el.getValue());
          } catch {
            /* not mounted yet */
          }
          const extra = spec.describe?.(harness);
          state.textContent = `value = ${value}${extra ? ` · ${extra}` : ''}`;
        },
      };
      for (const name of spec.events ?? EVENTS)
        el.addEventListener(`war-${name}`, (event) => {
          harness.log(`${name}: ${show((event as CustomEvent).detail)}`);
          harness.refresh();
        });
      target.append(toolbar, el, state, list);
      await el.updateComplete;
      spec.setup?.(harness, values);
      harness.refresh();
    },
  };
}
