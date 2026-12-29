/** Live examples of the event catalogue and the promise methods (DATE-A25). */
import type { WarDateTimePicker, WarDateTimePickerEvent, WarDateTimeFocusPartName } from '@warlockcode/warui';
import { pickerExample, show, type Harness } from './datetime-example.js';
import type { Control, Example } from './examples.js';

type Values = Readonly<Record<string, string | boolean | number>>;

interface Demo {
  title: string;
  behaviour: string;
  props?: (values: Values) => Record<string, unknown>;
  controls?: Control[];
  setup?: (h: Harness, values: Values) => void;
  /** Catalogue types to list; all when left out. */
  types?: readonly string[];
  script?: string;
}

const onOff = (name: string, label: string, isOn = false): Control => ({ type: 'checkbox', name, label, default: isOn });
const choose = (name: string, label: string, options: string[]): Control => ({
  type: 'select', name, label, default: options[0]!, options: options.map((value) => ({ value, label: value })),
});
const base = { eventCatalogue: true, mode: 'date', valueType: 'iso', isoFormat: 'date', format: 'yyyy-MM-dd', defaultValue: '2025-03-14', display: 'popup' };

/** Lists the catalogue events of the types asked for, one line each. */
function handleLog(h: Harness, types: readonly string[] | undefined, format: (e: WarDateTimePickerEvent) => string): void {
  h.el.onPickerEvent = (event) => {
    if (!types || types.includes(event.type)) h.log(format(event));
  };
}

/** The line of an event: type, reason, source and what it adds. */
function formatEvent(event: WarDateTimePickerEvent): string {
  const { type, reason, source, timestamp, instanceId, nativeEvent, depth, ...data } = event as WarDateTimePickerEvent & Record<string, unknown>;
  void timestamp; void instanceId; void nativeEvent;
  return `${type} ${reason} (${source}, depth ${depth}) ${show(data)}`;
}

/** Runs a method and prints what it resolved or why it refused. */
function handleCall(h: Harness, label: string, run: () => unknown): void {
  h.button(label, () => {
    void Promise.resolve()
      .then(run)
      .then((result) => h.log(`${label} -> ${show(result ?? 'done')}`), (error: unknown) => h.log(`${label} refused: ${String(error)}`));
  });
}

/** Builds one example from a description. */
function createDemo(featureId: string, demo: Demo): Example {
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
    props: (values) => ({ ...base, ...demo.props?.(values) }),
    setup: (h, values) => {
      handleLog(h, demo.types, formatEvent);
      demo.setup?.(h, values);
    },
  });
}

const scenarios: Record<string, string> = {
  'click a day with auto-close': 'beforeChange > change > accept > beforeClose > close',
  'type and press Enter': 'input > beforeChange > change > accept',
  'type and Tab out': 'focus > input > beforeChange > change > blur',
  Escape: 'beforeClose > close',
  'outside click': 'beforeClose > close > blur',
  'range: second click': 'rangeProgress > change',
  'closePopup()': 'beforeClose > close',
};

const demos: Record<string, Demo> = {
  F01: {
    title: 'change: committed value changes',
    behaviour: 'Picking another day adds one change line with the old and new value; picking the same day adds none.',
    controls: [choose('mode', 'Mode', ['date', 'datetime', 'time'])],
    props: (v) => ({ mode: v.mode, ...(v.mode !== 'date' && { format: undefined, defaultValue: '2025-03-14T09:30' }) }),
    types: ['change'],
  },
  F02: {
    title: 'input vs change',
    behaviour: 'Typing adds input lines with parsedValue null until the date is complete; change appears at the commit.',
    controls: [choose('entryMode', 'Input style', ['free', 'segments']), choose('commit', 'Commit on', ['complete', 'blur', 'enter'])],
    props: (v) => ({ entryMode: v.entryMode === 'segments' ? 'segments' : undefined, strictFormat: true, commitTriggers: [v.commit], defaultValue: undefined }),
    types: ['input', 'change'],
  },
  F03: {
    title: 'accept: explicit confirmation',
    behaviour: 'OK, Enter or a day that closes the popup raise accept; Cancel does not. The counter stands for your query.',
    controls: [onOff('closeOnSelect', 'closeOnSelect', true), onOff('confirm', 'Show action bar')],
    props: (v) => ({ closeOnSelect: v.closeOnSelect, commitMode: v.confirm ? 'confirm' : 'immediate' }),
    setup: (h) => {
      let queries = 0;
      const note = h.note('Queries', '0');
      h.el.addEventListener('war-picker-accept', () => (note.textContent = `Queries: ${++queries}`));
    },
    types: ['change', 'accept'],
  },
  F04: {
    title: 'open and close with reasons',
    behaviour: 'The line says why it opened and closed. An inline picker raises neither.',
    controls: [choose('display', 'Popup mode', ['popup', 'inline']), onOff('closeOnSelect', 'closeOnSelect', true)],
    props: (v) => ({ display: v.display, closeOnSelect: v.closeOnSelect }),
    types: ['open', 'close'],
  },
  F05: {
    title: 'focus and blur of the whole picker',
    behaviour: 'One focus on entry and one blur on exit; moving inside says nothing. The field is marked touched on blur.',
    controls: [choose('entryMode', 'Input style', ['free', 'segments'])],
    props: (v) => ({ entryMode: v.entryMode === 'segments' ? 'segments' : undefined }),
    setup: (h) => {
      const note = h.note('Touched', 'no');
      h.el.addEventListener('war-picker-blur', () => (note.textContent = 'Touched: yes'));
    },
    types: ['focus', 'blur'],
  },
  F06: {
    title: 'viewChange',
    behaviour: 'The header label follows the view. Press the month title, then choose a month.',
    props: () => ({ display: 'inline' }),
    setup: (h) => {
      const note = h.note('Header', 'day');
      h.el.addEventListener('war-picker-view-change', (e) => (note.textContent = `Header: ${(e as CustomEvent<{ view: string }>).detail.view}`));
    },
    types: ['viewChange'],
  },
  F07: {
    title: 'monthNavigate',
    behaviour: 'Each step to another month adds one line with every day drawn; a simulated loader answers later.',
    controls: [choose('monthsShown', 'Months shown', ['1', '2', '3']), choose('latency', 'Latency (ms)', ['0', '300', '1500'])],
    props: (v) => ({ display: 'inline', monthsShown: Number(v.monthsShown) }),
    setup: (h, v) => {
      h.el.addEventListener('war-picker-month-navigate', (e) => {
        const { month } = (e as CustomEvent<{ month: string }>).detail;
        setTimeout(() => h.log(`slots loaded for ${month}`), Number(v.latency));
      });
    },
    types: ['monthNavigate'],
  },
  F08: {
    title: 'error transitions',
    behaviour: 'A line appears only when the error code changes; a valid date clears the message.',
    controls: [onOff('required', 'Required', true), onOff('weekends', 'Disable weekends', true), choose('window', 'Window (days)', ['30', '7', '365'])],
    props: (v) => ({
      display: 'inline', required: v.required, disabledDaysOfWeek: v.weekends ? [0, 6] : [], min: '2025-03-01',
      max: new Date(Date.UTC(2025, 2, 1 + Number(v.window))).toISOString().slice(0, 10),
    }),
    setup: (h) => {
      const note = h.note('Message', 'none');
      h.el.addEventListener('war-picker-error', (e) => (note.textContent = `Message: ${(e as CustomEvent<{ error: string | null }>).detail.error ?? 'none'}`));
    },
    types: ['error'],
  },
  F09: {
    title: 'rangeProgress',
    behaviour: 'The helper line says which end to pick next; change appears only for a complete range.',
    controls: [onOff('hover', 'Emit hover previews')],
    props: (v) => ({ display: 'inline', selection: 'range', monthsShown: 2, defaultValue: undefined, rangeHoverEvents: v.hover }),
    setup: (h) => {
      const note = h.note('Next', 'start');
      h.el.addEventListener('war-picker-range-progress', (e) => (note.textContent = `Next: ${(e as CustomEvent<{ nextEndpoint: string }>).detail.nextEndpoint}`));
    },
    types: ['rangeProgress', 'change'],
  },
  F10: {
    title: 'one payload shape',
    behaviour: 'Every line has type, source, reason, timestamp, instance id and the native event.',
    controls: [choose('filter', 'Source', ['all', 'pointer', 'keyboard', 'touch', 'api', 'prop', 'system']), onOff('native', 'Show nativeEvent')],
    setup: (h, v) => {
      h.el.onPickerEvent = (e) => {
        if (v.filter === 'all' || v.filter === e.source)
          h.log(`${e.source} | ${e.type} ${e.reason} #${e.instanceId} @${e.timestamp}${v.native ? ` ${e.nativeEvent?.type ?? 'null'}` : ''}`);
      };
      handleCall(h, 'Set via API', () => h.el.setValue('2025-03-20'));
    },
  },
  F11: {
    title: 'values set by the app',
    behaviour: 'Loading data logs nothing and leaves the flag clear unless emitOnPropChange is on; errors are always told.',
    controls: [onOff('emit', 'emitOnPropChange')],
    props: (v) => ({ defaultValue: undefined, value: '2025-03-14', min: '2025-03-01', emitOnPropChange: v.emit }),
    setup: (h) => {
      const note = h.note('Unsaved changes', 'no');
      h.el.addEventListener('war-picker-change', () => (note.textContent = 'Unsaved changes: yes'));
      h.button('Load from server', () => (h.el.value = '2025-03-21'));
      h.button('Set an invalid date', () => (h.el.value = '2025-02-01'));
    },
    types: ['change', 'input', 'accept', 'error'],
  },
  F12: {
    title: 'openPopup() and closePopup()',
    behaviour: 'Both resolve after the event. Close (discard) gives back the value the popup opened with.',
    controls: [onOff('focus', 'Move focus into popup')],
    props: () => ({ closeOnSelect: false }),
    setup: (h, v) => {
      handleCall(h, 'Open', () => h.el.openPopup({ focus: !!v.focus }));
      handleCall(h, 'Close (commit)', () => h.el.closePopup());
      handleCall(h, 'Close (discard)', () => h.el.closePopup({ commit: false }));
      handleCall(h, 'isOpen()', () => h.el.isOpen());
    },
    types: ['beforeOpen', 'open', 'change', 'accept', 'beforeClose', 'close'],
  },
  F13: {
    title: 'focusTarget()',
    behaviour: 'Focuses the chosen part; the grid of a closed popup is refused as target-unavailable.',
    controls: [choose('target', 'Target', ['input', 'segment:day', 'segment:hour', 'trigger', 'grid']), onOff('preventScroll', 'preventScroll'), onOff('select', 'Select contents', true)],
    props: () => ({ mode: 'datetime', format: 'yyyy-MM-dd HH:mm', defaultValue: '2025-03-14T09:30' }),
    setup: (h, v) =>
      handleCall(h, 'Focus', () => h.el.focusTarget(v.target as WarDateTimeFocusPartName, { preventScroll: !!v.preventScroll, select: !!v.select })),
    types: ['focus', 'blur'],
  },
  F14: {
    title: 'applyClear()',
    behaviour: 'Reset logs input, rangeProgress (range), change, error and accept, and resolves with the previous value.',
    controls: [onOff('emitAccept', 'emitAccept'), onOff('required', 'Required'), choose('selection', 'Picker type', ['single', 'range'])],
    props: (v) => ({ required: v.required, selection: v.selection === 'range' ? 'range' : undefined, ...(v.selection === 'range' && { defaultValue: { start: '2025-03-10', end: '2025-03-14' } }) }),
    setup: (h, v) => handleCall(h, 'Reset filters', () => h.el.applyClear({ emitAccept: !!v.emitAccept, keepFocus: true })),
    types: ['input', 'rangeProgress', 'change', 'error', 'accept'],
  },
  F16: {
    title: 'openDate()',
    behaviour: 'Shows the month of a date and leaves the value alone; a date outside min/max is refused unless clamp is on.',
    controls: [onOff('focusDay', 'focusDay', true), onOff('clamp', 'Clamp to min/max'), { type: 'text', name: 'date', label: 'Target date', default: '2025-04-22' }],
    props: () => ({ display: 'inline', min: '2025-01-01', max: '2026-12-31' }),
    setup: (h, v) => {
      const go = (label: string, date: string) => handleCall(h, label, () => h.el.openDate(date, { focusDay: !!v.focusDay, clamp: !!v.clamp }));
      go('Next available', '2025-04-22');
      go('+1 year', '2026-03-14');
      go('Go to target', String(v.date));
    },
    types: ['monthNavigate', 'change'],
  },
  F17: {
    title: 'validate() and resolveValidation()',
    behaviour: 'Submit returns every violation. With reveal the fields are styled and raise error; the app moves focus.',
    controls: [onOff('reveal', 'reveal'), onOff('pending', 'Include pending text', true)],
    props: () => ({ defaultValue: undefined, required: true }),
    setup: (h, v) =>
      handleCall(h, 'Submit', () => h.el.resolveValidation({ reveal: !!v.reveal, includePending: !!v.pending })),
    types: ['error'],
  },
  F18: {
    title: 'beforeOpen and beforeClose',
    behaviour: 'A vetoed step is listed as prevented and no open or close follows.',
    controls: [choose('veto', 'Veto beforeClose', ['none', 'while invalid', 'outside-click only']), onOff('gate', 'Open only when allowed')],
    props: () => ({ required: true }),
    setup: (h, v) => {
      const allow = h.doc.createElement('input');
      allow.type = 'checkbox';
      allow.setAttribute('aria-label', 'Allow opening');
      h.toolbar.append(allow);
      h.el.addEventListener('war-picker-before-open', (e) => {
        if (v.gate && !allow.checked) e.preventDefault();
      });
      h.el.addEventListener('war-picker-before-close', (e) => {
        const isHeld = v.veto === 'while invalid' ? !h.el.validate().valid : v.veto === 'outside-click only' && (e as CustomEvent<{ reason: string }>).detail.reason === 'outside-click';
        if (!isHeld) return;
        e.preventDefault();
        h.log('beforeClose prevented: the popup stays open');
      });
    },
    types: ['beforeOpen', 'open', 'beforeClose', 'close'],
  },
  F19: {
    title: 'beforeChange: veto or replace',
    behaviour: 'A time is snapped to the slot and change says adjusted; a holiday is refused.',
    controls: [choose('snap', 'Snap (minutes)', ['15', '5', '30', 'none']), onOff('holidays', 'Block 17 March', true)],
    props: () => ({ mode: 'datetime', format: 'yyyy-MM-dd HH:mm', defaultValue: '2025-03-14T09:30' }),
    setup: (h, v) => {
      h.el.addEventListener('war-picker-before-change', (e) => {
        const detail = (e as CustomEvent<{ proposedValue: Date | null; setValue(value: Date): void }>).detail;
        const proposed = detail.proposedValue;
        if (!(proposed instanceof Date)) return;
        if (v.holidays && proposed.getUTCMonth() === 2 && proposed.getUTCDate() === 17) return e.preventDefault();
        const step = Number(v.snap) * 60_000;
        const snapped = step ? new Date(Math.floor(proposed.getTime() / step) * step) : proposed;
        if (snapped.getTime() === proposed.getTime()) return;
        detail.setValue(snapped);
        h.log(`Adjusted to ${snapped.toISOString().slice(11, 16)}`);
      });
    },
    types: ['beforeChange', 'change'],
  },
  F20: {
    title: 'ref handle in React',
    behaviour: 'The ref of the React component is the element: every method is on it, typed as WarDateTimePickerHandle. inputRef receives the native input.',
    setup: (h) => {
      const input: { current: HTMLInputElement | null } = { current: null };
      h.el.inputRef = input;
      handleCall(h, 'openPopup()', () => h.el.openPopup());
      handleCall(h, 'closePopup()', () => h.el.closePopup());
      handleCall(h, 'resolveValidation()', () => h.el.resolveValidation());
      handleCall(h, 'inputRef.current', () => input.current?.tagName ?? null);
    },
    script: `const ref = useRef<WarDateTimePickerHandle>(null);\nconst inputRef = useRef<HTMLInputElement>(null);\n<WarDateTimePicker ref={ref} inputRef={inputRef} />;\nawait ref.current?.openPopup();`,
  },
  F21: {
    title: 'the same methods in every framework',
    behaviour: 'Angular ViewChild, a Vue template ref, the element and createDateTimePicker() give the same methods and payloads.',
    setup: (h) => {
      handleCall(h, 'open', () => h.el.openPopup());
      handleCall(h, 'validate', () => h.el.validate());
    },
    script: [
      "// Angular: @ViewChild('picker', { read: ElementRef }); Vue: ref<WarDateTimePickerHandle>()",
      "// Vanilla: const { element, destroy } = createDateTimePicker(host, { eventCatalogue: true });",
      '// Event names: element war-picker-change | React onWarPickerChange or onPickerEvent',
      '// | Angular (warPickerChange) or [onPickerEvent] | Vue @war-picker-change or :on-picker-event',
      '// Events are CustomEvents: payload in detail, bubbles and composed. Call methods after',
      "// customElements.whenDefined('war-date-time-picker'); before mounting they reject not-mounted.",
    ].join('\n'),
  },
  F23: {
    title: 'event order',
    behaviour: 'Do the scenario and compare the sequence with the documented one.',
    controls: [choose('scenario', 'Scenario', Object.keys(scenarios))],
    props: (v) => ({ closeOnSelect: true, ...(v.scenario === 'range: second click' && { selection: 'range', defaultValue: undefined, closeOnSelect: false }) }),
    setup: (h, v) => {
      const expected = h.note('Expected', scenarios[String(v.scenario)]!);
      expected.textContent = `Expected: ${scenarios[String(v.scenario)]}`;
      handleCall(h, 'closePopup()', () => h.el.closePopup());
    },
  },
  F24: {
    title: 'methods called inside handlers',
    behaviour: 'A call made in a handler runs after the dispatch ends; its events carry depth 1.',
    controls: [choose('inChange', 'In change', ['closePopup()', 'applyClear()', 'openDate(next month)', 'none'])],
    setup: (h, v) => {
      h.el.addEventListener('war-picker-change', () => {
        if (v.inChange === 'closePopup()') void h.el.closePopup();
        if (v.inChange === 'applyClear()') void h.el.applyClear();
        if (v.inChange === 'openDate(next month)') void h.el.openDate('2025-04-01');
      });
    },
  },
  F25: {
    title: 'a parent that rejects or transforms',
    behaviour: 'change asks; a refused value reverts with an input event of reason controlled-revert.',
    controls: [choose('policy', 'Parent policy', ['March only', 'accept all', 'Monday of the week'])],
    props: () => ({ display: 'inline', defaultValue: undefined, value: '2025-03-14' }),
    setup: (h, v) => {
      h.el.addEventListener('war-picker-change', (e) => {
        const value = String((e as CustomEvent<{ value: string }>).detail.value);
        const day = new Date(`${value.slice(0, 10)}T00:00:00Z`);
        if (v.policy === 'Monday of the week') day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
        else if (v.policy === 'March only' && day.getUTCMonth() !== 2) return;
        queueMicrotask(() => (h.el.value = day.toISOString().slice(0, 10)));
      });
    },
    types: ['change', 'input'],
  },
  F26: {
    title: 'typed catalogue',
    behaviour: 'WarDateTimePickerEventMap types each event by name; a switch on event.type with a never check must list them all.',
    controls: [choose('type', 'Event', ['change', 'input', 'accept', 'open', 'close', 'rangeProgress', 'error'])],
    setup: (h, v) => handleLog(h, [String(v.type)], (e) => `${e.type}: { ${Object.keys(e).join(', ')} }`),
    script: `function handle(event: WarDateTimePickerEvent) {\n  switch (event.type) {\n    case 'close': return event.reason; // only close reasons\n    // ...one case per type; a missing one fails at\n    default: return event satisfies never;\n  }\n}`,
  },
};

/** The example of one DATE-A25 row. */
export function createCatalogueExample(featureId: string): Example {
  return createDemo(featureId, demos[featureId.slice(-3)]!);
}
