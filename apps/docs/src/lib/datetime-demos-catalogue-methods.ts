/** Live examples of the promise methods, the vetoes and the types (DATE-A25-F13 to F26). */
import type { WarDateTimeFocusPartName } from '@warlockcode/warui';
import { choose, formatEvent, handleCall, handleLog, onOff, type Demo } from './datetime-demos-catalogue-kit.js';

const scenarios: Record<string, string> = {
  'click a day with auto-close': 'beforeChange > change > accept > beforeClose > close',
  'type and press Enter': 'input > beforeChange > change > accept',
  'type and Tab out': 'focus > input > beforeChange > change > blur',
  Escape: 'beforeClose > close',
  'outside click': 'beforeClose > close > blur',
  'range: second click': 'rangeProgress > change',
  'closePopup()': 'beforeClose > close',
};

/** By row: F13 to F26. */
export const methodDemos: Record<string, Demo> = {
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
      '// Event names: element war-picker-change | React onPickerChange or onPickerEvent',
      '// | Angular (pickerChange) or [onPickerEvent] | Vue @picker-change or :on-picker-event',
      '// Events are CustomEvents: payload in detail, bubbles and composed. Call methods after',
      "// customElements.whenDefined('war-date-time-picker'); before mounting they reject not-mounted.",
    ].join('\n'),
  },
  F23: {
    title: 'event order',
    behaviour: 'Do the scenario and compare the sequence with the documented one.',
    controls: [choose('scenario', 'Scenario', Object.keys(scenarios)), onOff('mismatch', 'Highlight mismatches', true)],
    props: (v) => ({ closeOnSelect: true, ...(v.scenario === 'range: second click' && { selection: 'range', defaultValue: undefined, closeOnSelect: false }) }),
    setup: (h, v) => {
      const expected = h.note('Expected', scenarios[String(v.scenario)]!);
      expected.textContent = `Expected: ${scenarios[String(v.scenario)]}`;
      const seen: string[] = [];
      const actual = h.note('Actual', 'nothing yet');
      handleLog(h, undefined, (e) => {
        seen.push(e.type);
        const isSame = seen.join(' > ') === scenarios[String(v.scenario)];
        actual.textContent = `Actual: ${seen.join(' > ')}${v.mismatch && !isSame ? ' (differs)' : ''}`;
        return formatEvent(e);
      });
      handleCall(h, 'closePopup()', () => h.el.closePopup());
    },
  },
  F24: {
    title: 'methods called inside handlers',
    behaviour: 'A call made in a handler runs after the dispatch ends; its events carry depth 1.',
    controls: [choose('inChange', 'In change', ['closePopup()', 'applyClear()', 'openDate(next month)', 'none']), choose('inView', 'In viewChange', ['none', "setView('day')"])],
    setup: (h, v) => {
      h.el.addEventListener('war-picker-view-change', () => {
        if (v.inView !== 'none') h.el.setView('day');
      });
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
    controls: [choose('policy', 'Parent policy', ['March only', 'accept all', 'Monday of the week']), choose('timing', 'Revert timing', ['microtask', 'next render'])],
    props: () => ({ display: 'inline', defaultValue: undefined, value: '2025-03-14' }),
    setup: (h, v) => {
      h.el.addEventListener('war-picker-change', (e) => {
        const value = String((e as CustomEvent<{ value: string }>).detail.value);
        const day = new Date(`${value.slice(0, 10)}T00:00:00Z`);
        if (v.policy === 'Monday of the week') day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
        else if (v.policy === 'March only' && day.getUTCMonth() !== 2) return;
        const apply = () => (h.el.value = day.toISOString().slice(0, 10));
        if (v.timing === 'microtask') queueMicrotask(apply);
        else void h.el.updateComplete.then(apply);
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
