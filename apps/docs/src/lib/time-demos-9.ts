import { WarTimePickerRange } from '@warlockcode/warui';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { WarTimePickerRangeOptions } from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  display: 'inline',
  showInput: true,
  timeView: 'list',
  listInterval: 30,
  label: 'Start',
  ...extra,
});

interface Ctl {
  range: WarTimePickerRange;
  start: WarDateTimePicker;
  end: WarDateTimePicker | undefined;
  options: WarTimePickerRangeOptions;
  /** Runs on every (re)build of the controller. */
  hook: (run: (range: WarTimePickerRange) => void) => void;
  set: (patch: WarTimePickerRangeOptions) => void;
}
const controls = new WeakMap<object, Ctl>();
/** The range controller behind an example, for tests and consoles. */
export const rangeOf = (el: object): WarTimePickerRange =>
  controls.get(el)!.range;
export const endOf = (el: object): WarDateTimePicker | undefined =>
  controls.get(el)!.end;

const EVENTS = [
  'range-change',
  'range-commit',
  'constraint-violation',
  'range-swap',
  'preset-select',
  'validity-change',
  'announce',
  'keyboard-command',
  'values-change',
];

/** Pairs the example picker with an end picker (or keeps one for multiple mode). */
function mount(
  h: Harness,
  initial: WarTimePickerRangeOptions,
  endProps: Record<string, unknown> = {},
): Ctl {
  const multiple = initial.mode === 'multiple';
  let end: WarDateTimePicker | undefined;
  if (!multiple) {
    end = h.doc.createElement('war-date-time-picker');
    Object.assign(end, time({ label: 'End', ...endProps }));
    const dash = h.doc.createElement('span');
    dash.setAttribute('aria-hidden', 'true');
    dash.textContent = '–';
    h.el.after(dash, end);
  }
  const hooks: ((range: WarTimePickerRange) => void)[] = [];
  const ctl: Ctl = {
    range: undefined as unknown as WarTimePickerRange,
    start: h.el,
    end,
    options: { ...initial },
    hook: (run) => {
      hooks.push(run);
      if (ctl.range) run(ctl.range);
    },
    set: (patch) => {
      ctl.range.destroy();
      ctl.options = { ...ctl.options, ...patch };
      build();
      h.log(`options ${JSON.stringify(patch)}`);
    },
  };
  const build = () => {
    ctl.range = new WarTimePickerRange(h.el, end, ctl.options);
    for (const name of EVENTS)
      ctl.range.addEventListener(name, (e) => {
        h.log(`${name} ${JSON.stringify((e as CustomEvent).detail ?? null)}`);
      });
    for (const run of hooks) run(ctl.range);
  };
  controls.set(h.el, ctl);
  // The end picker must be mounted before the controller reads or writes it.
  if (end) void end.updateComplete.then(build);
  else build();
  return ctl;
}

const choose = (
  h: Harness,
  ctl: Ctl,
  key: keyof WarTimePickerRangeOptions,
  values: readonly unknown[],
) => {
  for (const value of values)
    h.button(`${key} = ${String(value)}`, () => {
      ctl.set({ [key]: value } as WarTimePickerRangeOptions);
    });
};
const flip = (h: Harness, ctl: Ctl, key: keyof WarTimePickerRangeOptions) =>
  h.button(`Toggle ${key}`, () => {
    ctl.set({ [key]: !ctl.options[key] } as WarTimePickerRangeOptions);
  });
const show = (h: Harness, ctl: Ctl, text: (c: Ctl) => string) => {
  const note = h.note('State', '');
  const refresh = () => {
    note.textContent = `State: ${text(ctl)}`;
  };
  h.el.addEventListener('war-value-change', refresh);
  ctl.end?.addEventListener('war-value-change', refresh);
  ctl.hook((range) => {
    for (const name of EVENTS) range.addEventListener(name, refresh);
    refresh();
  });
};
const value = (c: Ctl) => JSON.stringify(c.range.getValue());
const api = (
  h: Harness,
  ctl: Ctl,
  label: string,
  run: (r: WarTimePickerRange) => unknown,
) =>
  h.button(label, () => {
    h.log(`${label} -> ${JSON.stringify(run(ctl.range))}`);
  });

export const timeDemos9: Record<string, Feature> = {
  'TIME-A06-F01': {
    title: 'Basic start/end time range selection',
    behaviour:
      'Two pickers form one range. Choosing a start moves focus to the end; the value is { start, end, endDayOffset } with nulls while incomplete, and the separator is hidden from assistive technology.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, {});
      api(h, ctl, 'Start = 09:00', (r) => r.setStart('09:00'));
      api(h, ctl, 'End = 10:00', (r) => r.setEnd('10:00'));
      api(h, ctl, 'Clear', (r) => r.clear());
      show(h, ctl, value);
    },
  },
  'TIME-A06-F02': {
    title: 'Linked start/end constraints',
    behaviour:
      'With linked constraints the end list disables times before the start (and equal to it when allowEqualStartEnd is off). A typed end before the start is rejected with endBeforeStart; moving the start past the end clears the end.',
    props: time({ defaultValue: '14:00' }),
    setup: (h) => {
      const ctl = mount(h, { defaultValue: { start: '14:00' } });
      flip(h, ctl, 'linkedConstraints');
      flip(h, ctl, 'allowEqualStartEnd');
      api(h, ctl, 'Start = 16:00', (r) => r.setStart('16:00'));
      api(h, ctl, 'End = 13:00', (r) => r.setEnd('13:00'));
      show(h, ctl, value);
    },
  },
  'TIME-A06-F03': {
    title: 'Range window bounds (minTime / maxTime)',
    behaviour:
      'Times outside the window are disabled in both lists; start and end bounds can only narrow the window, never widen it. Updating the bounds clears values that fall outside.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, { minTime: '08:00', maxTime: '18:00' });
      choose(h, ctl, 'startMaxTime', ['12:00']);
      choose(h, ctl, 'maxTime', ['16:00', '20:00']);
      api(h, ctl, 'End = 19:00', (r) => r.setEnd('19:00'));
      show(h, ctl, value);
    },
  },
  'TIME-A06-F04': {
    title: 'Minimum duration enforcement',
    behaviour:
      'End times closer than minDuration to the start are disabled; a typed end that is too short reports belowMinDuration. Changing the minimum re-evaluates the current end.',
    props: time({ defaultValue: '10:00' }),
    setup: (h) => {
      const ctl = mount(h, {
        minDuration: 60,
        defaultValue: { start: '10:00' },
      });
      choose(h, ctl, 'minDuration', [0, 30, 60, 'PT2H']);
      api(h, ctl, 'End = 10:30', (r) => r.setEnd('10:30'));
      show(h, ctl, value);
    },
  },
  'TIME-A06-F05': {
    title: 'Maximum duration enforcement',
    behaviour:
      'Only ends inside the [minDuration, maxDuration] band are enabled. A maxDuration below minDuration logs a warning and leaves no valid end; lowering the cap clears an end that is now too long.',
    props: time({ defaultValue: '09:00' }),
    setup: (h) => {
      const ctl = mount(h, {
        minDuration: 30,
        maxDuration: 240,
        defaultValue: { start: '09:00' },
      });
      choose(h, ctl, 'maxDuration', [60, 240, 15]);
      api(h, ctl, 'End = 12:00', (r) => r.setEnd('12:00'));
      show(h, ctl, value);
    },
  },
  'TIME-A06-F06': {
    title: 'Live duration display',
    behaviour:
      'The duration text exists only when both ends are set and updates with every change. End options can show their duration from the start, and renderDuration replaces the text.',
    props: time({ defaultValue: '09:00' }),
    setup: (h) => {
      const ctl = mount(h, {
        showOptionDuration: true,
        defaultValue: { start: '09:00', end: '10:30' },
      });
      flip(h, ctl, 'showOptionDuration');
      h.button('Custom renderDuration', () => {
        ctl.set({
          renderDuration: ({ minutes, start, end }) =>
            `${start}→${end} = ${minutes} min`,
        });
      });
      h.button('Clear end', () => {
        ctl.end!.clear();
      });
      show(h, ctl, (c) => `${value(c)} ${c.range.durationText()}`);
    },
  },
  'TIME-A06-F07': {
    title: 'Duration format options and localization',
    behaviour:
      'The same 09:00-10:30 range reads as 1 h 30 min, 1 hour 30 minutes, 1:30, 1.5 h or PT1H30M. Locale changes the unit words and decimal separator; the ISO format ignores locale.',
    props: time({ defaultValue: '09:00' }),
    setup: (h) => {
      const ctl = mount(h, {
        defaultValue: { start: '09:00', end: '10:30' },
      });
      choose(h, ctl, 'durationFormat', [
        'short',
        'long',
        'clock',
        'decimal',
        'iso',
      ]);
      choose(h, ctl, 'locale', ['en-US', 'de-DE', 'ja-JP']);
      choose(h, ctl, 'decimalPrecision', [0, 1, 2]);
      show(h, ctl, (c) => c.range.durationText());
    },
  },
  'TIME-A06-F08': {
    title: 'Default duration auto-fill for end time',
    behaviour:
      'Choosing a start fills the end with start + defaultDuration when that is valid. With preserve on, moving the start shifts the end by the same amount; an end that would pass maxTime stays empty.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, {
        defaultDuration: 45,
        preserveDurationOnStartChange: true,
        maxTime: '18:00',
      });
      const pickStart = (time: string) => {
        h.el
          .shadowRoot!.querySelector<HTMLElement>(`[data-slot="${time}"]`)
          ?.click();
      };
      for (const time of ['09:00', '10:00', '17:30'])
        h.button(`Start = ${time}`, () => {
          pickStart(time);
        });
      flip(h, ctl, 'preserveDurationOnStartChange');
      show(h, ctl, value);
    },
  },
  'TIME-A06-F09': {
    title: 'Overnight range support',
    behaviour:
      'With allowOvernight an end earlier than the start is valid: endDayOffset becomes 1 and the duration is (24 h - start) + end. Turning it off restores the linked constraint.',
    props: time({ defaultValue: '22:00' }),
    setup: (h) => {
      const ctl = mount(h, {
        allowOvernight: true,
        defaultValue: { start: '22:00', end: '06:00' },
      });
      flip(h, ctl, 'allowOvernight');
      choose(h, ctl, 'maxDuration', [480, 600]);
      show(h, ctl, (c) => `${value(c)} ${c.range.durationText()}`);
    },
  },
  'TIME-A06-F10': {
    title: 'Swapped-range auto-correction',
    behaviour:
      'A reversed range is corrected on commit: swap exchanges the values and emits range-swap, clear empties the end, invalid sets an error, overnight reinterprets it. overnight needs allowOvernight and otherwise falls back to invalid.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, { linkedConstraints: false, swapBehavior: 'swap' });
      choose(h, ctl, 'swapBehavior', ['swap', 'invalid', 'overnight', 'none']);
      flip(h, ctl, 'allowOvernight');
      h.button('Start 11:00, end 09:00', () => {
        ctl.range.setStart('11:00');
        ctl.end!.setValue('09:00');
      });
      show(h, ctl, value);
    },
  },
  'TIME-A06-F11': {
    title: 'Built-in preset ranges (Morning, Afternoon, Evening)',
    behaviour:
      'Presets fill both ends at once and are marked pressed while the value matches. Presets outside the bounds are disabled; editing a value by hand clears the pressed state.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, {});
      const host = h.doc.createElement('div');
      host.setAttribute('role', 'group');
      host.setAttribute('aria-label', 'Presets');
      h.toolbar.before(host);
      const draw = () => {
        ctl.range.renderPresets(host);
      };
      ctl.hook((range) => {
        draw();
        for (const name of ['range-change', 'values-change'])
          range.addEventListener(name, draw);
      });
      choose(h, ctl, 'minTime', ['00:00', '10:00']);
      h.button('Redraw presets', draw);
      api(h, ctl, 'End = 07:30', (r) => r.setEnd('07:30'));
      show(h, ctl, value);
    },
  },
  'TIME-A06-F12': {
    title: 'Custom and dynamic preset definitions',
    behaviour:
      'Static presets carry a range; dynamic ones resolve from now, snapped to the step and validated. The now override makes them deterministic and a resolved range that violates a constraint disables the preset.',
    props: time(),
    setup: (h) => {
      let clock = new Date(Date.UTC(2024, 2, 15, 9, 10));
      const ctl = mount(h, {
        now: () => clock,
        presets: [
          {
            id: 'standup',
            label: 'Standup',
            description: 'Daily sync',
            range: { start: '09:30', end: '10:00' },
          },
          {
            id: 'lunch',
            label: 'Lunch',
            range: { start: '12:00', end: '13:00' },
          },
          {
            id: 'next2',
            label: 'Next 2 hours',
            resolve: (now) => {
              const m =
                Math.ceil((now.getUTCHours() * 60 + now.getUTCMinutes()) / 30) *
                30;
              const text = (n: number) =>
                `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
              return { start: text(m), end: text(m + 120) };
            },
          },
        ],
      });
      const host = h.doc.createElement('div');
      host.setAttribute('role', 'group');
      host.setAttribute('aria-label', 'Presets');
      h.toolbar.before(host);
      const draw = () => {
        ctl.range.renderPresets(host);
      };
      ctl.hook((range) => {
        draw();
        range.addEventListener('range-change', draw);
      });
      h.button('now = 09:10', () => {
        clock = new Date(Date.UTC(2024, 2, 15, 9, 10));
        draw();
      });
      h.button('now = 15:40', () => {
        clock = new Date(Date.UTC(2024, 2, 15, 15, 40));
        draw();
      });
      choose(h, ctl, 'maxTime', ['23:30', '12:00']);
      show(h, ctl, value);
    },
  },
  'TIME-A06-F13': {
    title: 'Multiple discrete time selection',
    behaviour:
      'In multiple mode a click toggles a time in or out of the selection and the popup stays open. Values are sorted unless disabled, duplicates are rejected unless allowed, and every chip has a labelled remove button.',
    props: time({ label: 'Times' }),
    setup: (h) => {
      const ctl = mount(h, {
        mode: 'multiple',
        defaultValue: { values: ['08:00', '20:00'] },
      });
      const host = h.doc.createElement('div');
      host.setAttribute('role', 'list');
      h.toolbar.before(host);
      const draw = () => {
        ctl.range.renderChips(host, (t) => t);
      };
      ctl.hook((range) => {
        draw();
        range.addEventListener('values-change', draw);
      });
      flip(h, ctl, 'sortValues');
      flip(h, ctl, 'allowDuplicates');
      api(h, ctl, 'Add 12:00', (r) => r.addTime('12:00'));
      api(h, ctl, 'Remove 08:00', (r) => r.removeTime('08:00'));
      show(h, ctl, (c) => JSON.stringify(c.range.getValues()));
    },
  },
  'TIME-A06-F14': {
    title: 'Multi-select limits and minimum spacing',
    behaviour:
      'Times within minGap of a chosen one are disabled with a reason; at maxSelections every unselected time is disabled while selected ones stay toggleable. Fewer than minSelections reports invalid.',
    props: time({ label: 'Times' }),
    setup: (h) => {
      const ctl = mount(h, {
        mode: 'multiple',
        maxSelections: 4,
        minSelections: 3,
        minGap: 180,
        defaultValue: { values: ['06:00', '12:00'] },
      });
      choose(h, ctl, 'maxSelections', [2, 4]);
      choose(h, ctl, 'minGap', [0, 120, 180]);
      api(h, ctl, 'Add 07:00', (r) => r.addTime('07:00'));
      api(h, ctl, 'Add 18:00', (r) => r.addTime('18:00'));
      api(h, ctl, 'Reason for 07:00', (r) => r.reasonFor('07:00'));
      show(
        h,
        ctl,
        (c) =>
          `${JSON.stringify(c.range.getValues())} belowMin=${String(c.range.belowMinSelections)}`,
      );
    },
  },
  'TIME-A06-F15': {
    title: 'In-range visual highlighting in the dropdown',
    behaviour:
      'Options between start and end carry data-range (start, end, between) and endpoints differ in shape as well as colour. Hovering or focusing an end option previews the band.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, {
        highlightRange: true,
        defaultValue: { start: '09:00', end: '11:00' },
      });
      flip(h, ctl, 'highlightRange');
      api(h, ctl, 'Preview to 12:30', (r) => {
        r.preview(750);
        return 'preview';
      });
      api(h, ctl, 'Clear preview', (r) => {
        r.preview(null);
        return 'cleared';
      });
      show(h, ctl, value);
    },
  },
  'TIME-A06-F16': {
    title: 'Range-specific keyboard navigation',
    behaviour:
      'Alt+Arrow Left/Right shifts both ends and keeps the duration, Alt+Arrow Up/Down grows or shrinks the end, Alt+Backspace clears. A shift stops at the window bounds and announces it. Shortcuts can be remapped or disabled.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, {
        rangeShiftStep: 30,
        announcements: true,
        announcementDebounce: 0,
        maxTime: '12:00',
        defaultValue: { start: '09:00', end: '10:00' },
      });
      const press = (key: string, extra: KeyboardEventInit = {}) => {
        (ctl.end ?? h.el).dispatchEvent(
          new KeyboardEvent('keydown', {
            key,
            altKey: true,
            bubbles: true,
            cancelable: true,
            ...extra,
          }),
        );
      };
      h.button('Alt+ArrowRight', () => {
        press('ArrowRight');
      });
      h.button('Alt+ArrowLeft', () => {
        press('ArrowLeft');
      });
      h.button('Alt+ArrowUp', () => {
        press('ArrowUp');
      });
      h.button('Alt+ArrowDown', () => {
        press('ArrowDown');
      });
      h.button('Alt+Backspace', () => {
        press('Backspace');
      });
      choose(h, ctl, 'rangeShiftStep', [15, 30, 60]);
      h.button('Disable shortcuts', () => {
        ctl.set({ keyboardShortcuts: false });
      });
      show(h, ctl, value);
    },
  },
  'TIME-A06-F17': {
    title: 'Range and multi-value screen reader announcements',
    behaviour:
      'One live region mirrors each settled change: completion, clearing, swap, violation, preset and count. Rapid changes are debounced (300 ms by default) and the text can be overridden with messages or getAnnouncementText.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, { announcements: true, announcementDebounce: 300 });
      const log = h.note('Announcements', '');
      const sync = () => {
        const live = h.doc.querySelector('[part=range-live]');
        log.textContent = `Announcements: ${live?.textContent ?? ''}`;
      };
      h.el.addEventListener('war-value-change', () => {
        setTimeout(sync, 350);
      });
      ctl.hook((range) => {
        range.addEventListener('announce', sync);
      });
      choose(h, ctl, 'announcementPoliteness', ['polite', 'assertive']);
      h.button('Custom message', () => {
        ctl.set({ messages: { complete: 'Booked {start} until {end}' } });
      });
      api(h, ctl, 'Start 09:00 + End 10:30', (r) => {
        r.setStart('09:00');
        return r.setEnd('10:30');
      });
      api(h, ctl, 'Clear', (r) => r.clear());
      show(h, ctl, value);
    },
  },
  'TIME-A06-F18': {
    title: 'Range validation states and form integration',
    behaviour:
      'validity() reports startMissing, endMissing, belowMinDuration, aboveMaxDuration, outOfBounds and custom. serialize() yields the named from/to fields or one ISO interval, and reset restores the default.',
    props: time({ defaultValue: '' }),
    setup: (h) => {
      const ctl = mount(h, {
        required: true,
        startName: 'from',
        endName: 'to',
        name: 'slot',
        minDuration: 30,
        defaultValue: { start: '09:00', end: '09:30' },
      });
      flip(h, ctl, 'required');
      h.button('Custom validate', () => {
        ctl.set({
          validate: (v) => (v.start === '12:00' ? 'No lunch bookings' : null),
        });
      });
      api(h, ctl, 'Start = 12:00', (r) => r.setStart('12:00'));
      h.button('Clear end', () => {
        ctl.end!.clear();
      });
      api(h, ctl, 'Serialize fields', (r) => r.serialize('fields'));
      api(h, ctl, 'Serialize interval', (r) => r.serialize('interval'));
      api(h, ctl, 'Reset', (r) => {
        r.reset();
        return 'reset';
      });
      show(h, ctl, (c) => `${value(c)} ${JSON.stringify(c.range.validity())}`);
    },
  },
  'TIME-A06-F19': {
    title: 'Blocked intervals that a range cannot span',
    behaviour:
      'Endpoints inside a blocked interval are disabled. With preventSpanningBlocked an end beyond the next blocked interval is disabled too; boundaries are half-open, so a range may end exactly where a block starts.',
    props: time({ defaultValue: '11:00' }),
    setup: (h) => {
      const ctl = mount(h, {
        preventSpanningBlocked: true,
        blockedRanges: [
          { start: '12:00', end: '13:00', label: 'Lunch' },
          { start: '16:00', end: '16:30', label: 'Break' },
        ],
        defaultValue: { start: '11:00' },
      });
      flip(h, ctl, 'preventSpanningBlocked');
      api(h, ctl, 'End = 12:00', (r) => r.setEnd('12:00'));
      api(h, ctl, 'End = 14:00', (r) => r.setEnd('14:00'));
      show(h, ctl, value);
    },
  },
  'TIME-A06-F20': {
    title: 'Programmatic range API and events',
    behaviour:
      'Every method returns { ok, value, error } and changes made through the API emit range-change with source api. range-commit fires once per completed commit; getDuration respects overnight ranges and a wrong mode answers modeMismatch.',
    props: time(),
    setup: (h) => {
      const ctl = mount(h, { minTime: '06:00', maxTime: '22:00' });
      api(h, ctl, 'setRange 09:00-11:00', (r) => r.setRange('09:00', '11:00'));
      api(h, ctl, 'setRange 05:00-07:00 (invalid)', (r) =>
        r.setRange('05:00', '07:00'),
      );
      api(h, ctl, 'shiftRange +30', (r) => r.shiftRange(30));
      api(h, ctl, 'applyPreset morning', (r) => r.applyPreset('morning'));
      api(h, ctl, 'getDuration', (r) => r.getDuration());
      api(h, ctl, 'addTime (wrong mode)', (r) => r.addTime('08:00'));
      api(h, ctl, 'clear', (r) => r.clear());
      show(h, ctl, value);
    },
  },
};
