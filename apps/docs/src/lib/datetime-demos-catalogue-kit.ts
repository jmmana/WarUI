/** Helpers of the live examples of the event catalogue (DATE-A25). */
import type { WarDateTimePickerEvent } from '@warlockcode/warui';
import { pickerExample, show, type Harness } from './datetime-example.js';
import type { Control, Example } from './examples.js';

type Values = Readonly<Record<string, string | boolean | number>>;

export interface Demo {
  title: string;
  behaviour: string;
  props?: (values: Values) => Record<string, unknown>;
  controls?: Control[];
  setup?: (h: Harness, values: Values) => void;
  /** Catalogue types to list; all when left out. */
  types?: readonly string[];
  script?: string;
}

export const onOff = (name: string, label: string, isOn = false): Control => ({ type: 'checkbox', name, label, default: isOn });
export const choose = (name: string, label: string, options: string[]): Control => ({
  type: 'select', name, label, default: options[0]!, options: options.map((value) => ({ value, label: value })),
});
const base = { eventCatalogue: true, mode: 'date', valueType: 'iso', isoFormat: 'date', format: 'yyyy-MM-dd', defaultValue: '2025-03-14', display: 'popup' };

/** Lists the catalogue events of the types asked for, one line each. */
export function handleLog(h: Harness, types: readonly string[] | undefined, format: (e: WarDateTimePickerEvent) => string): void {
  h.el.onPickerEvent = (event) => {
    if (!types || types.includes(event.type)) h.log(format(event));
  };
}

/** The line of an event: type, reason, source and what it adds. */
export function formatEvent(event: WarDateTimePickerEvent): string {
  const { type, reason, source, timestamp, instanceId, nativeEvent, depth, ...data } = event as WarDateTimePickerEvent & Record<string, unknown>;
  void timestamp; void instanceId; void nativeEvent;
  return `${type} ${reason} (${source}, depth ${depth}) ${show(data)}`;
}

/** Runs a method and prints what it resolved or why it refused. */
export function handleCall(h: Harness, label: string, run: () => unknown): void {
  h.button(label, () => {
    void Promise.resolve()
      .then(run)
      .then((result) => h.log(`${label} -> ${show(result ?? 'done')}`), (error: unknown) => h.log(`${label} refused: ${String(error)}`));
  });
}

/** Builds one example from a description. */
export function createDemo(featureId: string, demo: Demo): Example {
  // A caller may give no values at all: each control still needs its default.
  const defaults = Object.fromEntries((demo.controls ?? []).map((c) => [c.name, c.default]));
  return pickerExample({
    featureId,
    title: demo.title,
    description: demo.behaviour,
    expectedBehavior: demo.behaviour,
    controls: demo.controls ?? [],
    api: [{ kind: 'Property', name: 'eventCatalogue', type: 'boolean', description: 'Raises the war-picker-* events.' }],
    attributes: [['event-catalogue', true]],
    script: demo.script ?? "picker.addEventListener('war-picker-change', (e) => console.log(e.detail));",
    events: [],
    props: (values) => ({ ...base, ...demo.props?.({ ...defaults, ...values }) }),
    setup: (h, values) => {
      handleLog(h, demo.types, formatEvent);
      demo.setup?.(h, { ...defaults, ...values });
    },
  });
}
