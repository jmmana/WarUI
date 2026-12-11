import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: 1710460800000,
  today: 1710460800000,
  ...extra,
});
const picked = {
  defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
};
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const toggle = (
  h: Harness,
  label: string,
  prop: string,
  a: unknown,
  b: unknown,
) =>
  h.button(label, () => {
    const el = h.el as unknown as Record<string, unknown>;
    el[prop] = el[prop] === a ? b : a;
    h.log(`${prop} = ${String(el[prop])}`);
  });

export const rangeDemos1: Record<string, Feature> = {
  'DATE-A01-F01': {
    title: 'Basic click-click range selection',
    behaviour:
      'Click 10 March, then 14 March. The first click sets only the start; the second completes the range and the state line shows { start, end }.',
    props: range(),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A01-F02': {
    title: 'Controlled and uncontrolled range value',
    behaviour:
      'The first picker is controlled through rangeValue; the second keeps its own state. The buttons drive the controlled one, and the parent can reject its changes.',
    props: range({ rangeValue: { start: '2024-03-11', end: '2024-03-14' } }),
    setup: (h) => {
      const own = h.doc.createElement('war-date-time-picker');
      Object.assign(
        own,
        range({
          defaultRangeValue: { start: '2024-03-04', end: '2024-03-08' },
        }),
      );
      h.el.after(own);
      let reject = false;
      let held = h.el.rangeValue;
      h.el.addEventListener('war-range-change', (e) => {
        const value = (e as CustomEvent<{ value: typeof held }>).detail.value;
        h.log(`controlled onChange ${JSON.stringify(value)}`);
        if (reject) h.el.rangeValue = held;
        else held = value;
      });
      own.addEventListener('war-range-change', (e) => {
        h.log(
          `uncontrolled onChange ${JSON.stringify((e as CustomEvent).detail.value)}`,
        );
      });
      h.button('Set to this week (controlled)', () => {
        held = { start: '2024-03-11', end: '2024-03-17' };
        h.el.rangeValue = held;
      });
      h.button('Toggle: parent rejects changes', () => {
        reject = !reject;
        h.log(`parent rejects: ${reject}`);
      });
      h.button('Reset', () => {
        held = { start: '2024-03-11', end: '2024-03-14' };
        h.el.rangeValue = held;
        own.clearRange();
      });
    },
  },
  'DATE-A01-F03': {
    title: 'Hover preview of tentative range',
    behaviour:
      'After the first click, move the pointer over later days: the tentative range is shaded until you click.',
    props: range(),
  },
  'DATE-A01-F04': {
    title: 'Reverse-order normalization',
    behaviour:
      'Click the 20th and then the 10th: with the default swap policy the range runs 10 to 20. The buttons switch the policy to restart or reject.',
    props: range(),
    setup: (h) => {
      for (const policy of ['swap', 'restart', 'reject'])
        h.button(`reversePolicy = ${policy}`, () => {
          h.el.reversePolicy = policy as 'swap';
          h.el.clearRange();
        });
    },
  },
  'DATE-A01-F05': {
    title: 'Single-day ranges',
    behaviour:
      'Click the same day twice for a one-day range. The button forbids same-day ranges.',
    props: range(),
    setup: (h) => toggle(h, 'Toggle noSameDay', 'noSameDay', true, false),
  },
  'DATE-A01-F06': {
    title: 'Clearing a selection',
    behaviour:
      'The field is filled with a range; the clear button and clearRange() both empty it.',
    props: range({ ...picked, clearable: true }),
    setup: (h) => {
      log(h, 'range-change');
      h.button('clearRange()', () => h.el.clearRange());
    },
  },
  'DATE-A01-F08': {
    title: 'Active edge indicator',
    behaviour:
      'The two inputs mark which end the next click edits; click a half to make it the active end.',
    props: range({ ...picked, rangeInputs: true }),
  },
  'DATE-A01-F09': {
    title: 'Explicitly setting the active edge',
    behaviour:
      'Pick the start, then click the End button: the next click edits only the end.',
    props: range({ ...picked, rangeInputs: true }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A01-F11': {
    title: 'Keyboard range selection',
    behaviour:
      'Focus a day, move with the arrow keys and press Enter once for the start and once for the end.',
    props: range(),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A01-F13': {
    title: 'Drag selection with pointer',
    behaviour:
      'Press on a day and drag to another; releasing commits the range.',
    props: range({ dragSelect: true }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A01-F17': {
    title: 'Open-ended range: start only',
    behaviour: 'One click is a valid from-range when open ranges are allowed.',
    props: range({ allowOpenRange: true }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A01-F20': {
    title: 'Escape cancels in-progress selection',
    behaviour:
      'Click one day to start a range and press Escape in the input: the half-made range is dropped.',
    props: range({ ...picked, clearable: true }),
    setup: (h) => log(h, 'range-change', 'reverted'),
  },
  'DATE-A01-F21': {
    title: 'Selection lifecycle events',
    behaviour:
      'Pick, clear and set ranges and watch each lifecycle event in the log.',
    props: range({ maxRangeLength: 10 }),
    setup: (h) => {
      log(h, 'range-change', 'range-invalid');
      h.button('Clear', () => h.el.clearRange());
    },
  },
  'DATE-A01-F22': {
    title: 'Imperative selection API',
    behaviour:
      'The buttons call setRange() and clearRange(); setRange obeys the same rules as clicks.',
    props: range({ maxRangeLength: 10 }),
    setup: (h) => {
      log(h, 'range-change', 'range-invalid');
      h.button('setRange 5 to 9 March', () =>
        h.el.setRange('2024-03-05', '2024-03-09'),
      );
      h.button('setRange 1 to 30 March (too long)', () =>
        h.el.setRange('2024-03-01', '2024-03-30'),
      );
      h.button('clearRange()', () => h.el.clearRange());
    },
  },
  'DATE-A02-F01': {
    title: 'Range value as a {start, end} object',
    behaviour:
      'The value of a range picker is an object { start, end } of ISO days, shown live in the state line.',
    props: range(picked),
  },
  'DATE-A02-F03': {
    title: 'Null and empty values',
    behaviour: 'With no range the value is empty; clear returns to it.',
    props: range({ clearable: true }),
    setup: (h) => h.button('clearRange()', () => h.el.clearRange()),
  },
  'DATE-A02-F04': {
    title: 'Partial values (open-ended ranges)',
    behaviour: 'Open-ended ranges: one click yields a start with no end.',
    props: range({ allowOpenRange: true }),
    setup: (h) =>
      h.button('setRange start only', () => h.el.setRange('2024-03-01')),
  },
  'DATE-A02-F05': {
    title: 'Uncontrolled mode with defaultValue',
    behaviour:
      'defaultRangeValue seeds an uncontrolled picker once; later changes to the property do not move the selection.',
    props: range(picked),
    setup: (h) =>
      h.button('Change defaultRangeValue', () => {
        h.el.defaultRangeValue = { start: '2024-03-01', end: '2024-03-07' };
        h.log('defaultRangeValue changed; the selection stays');
      }),
  },
  'DATE-A02-F06': {
    title: 'Controlled mode with value and valueChange',
    behaviour:
      'Controlled: rangeValue is set from outside; the buttons act as the parent.',
    props: range({ rangeValue: { start: '2024-03-04', end: '2024-03-08' } }),
    setup: (h) => {
      log(h, 'range-change');
      h.button('Parent sets 18 to 22', () => {
        h.el.rangeValue = { start: '2024-03-18', end: '2024-03-22' };
      });
    },
  },
  'DATE-A02-F08': {
    title: 'Change event payload with reason',
    behaviour:
      'Every change event carries the new value, the previous one and the source.',
    props: range(picked),
    setup: (h) => log(h, 'range-change', 'value-change'),
  },
  'DATE-A02-F10': {
    title: 'Configurable commit policy',
    behaviour:
      'With commitOn input the range commits as you edit; with explicit it commits on Enter or blur. Switch it and edit the field.',
    props: range({ commitOn: 'explicit' }),
    setup: (h) => {
      log(h, 'value-change', 'range-change');
      for (const mode of ['input', 'explicit'])
        h.button(`commitOn = ${mode}`, () => {
          h.el.commitOn = mode as 'input';
        });
    },
  },
  'DATE-A02-F12': {
    title: 'Start/end ordering and normalization policy',
    behaviour:
      'Pick the 20th then the 10th: the ends are put in order (swap). The buttons change the policy.',
    props: range(),
    setup: (h) => {
      for (const policy of ['swap', 'restart', 'reject'])
        h.button(`reversePolicy = ${policy}`, () => {
          h.el.reversePolicy = policy as 'swap';
          h.el.clearRange();
        });
    },
  },
  'DATE-A02-F14': {
    title: 'Date-only versus date-time granularity',
    behaviour:
      'Date-only ranges by default; the button adds start and end times to the same range.',
    props: range(picked),
    setup: (h) => toggle(h, 'Toggle rangeTimes', 'rangeTimes', true, false),
  },
  'DATE-A02-F20': {
    title: 'Validity state in the payload (invalid and out-of-bounds values)',
    behaviour:
      'A range shorter than 3 days is invalid and raises range-invalid with the reason.',
    props: range({ minRangeLength: 3 }),
    setup: (h) => log(h, 'range-invalid', 'invalid'),
  },
  'DATE-A02-F21': {
    title: 'Imperative value API (getValue, setValue, clear, reset)',
    behaviour:
      'getValue(), setRange() and clearRange() read and write the picker from code.',
    props: range(picked),
    setup: (h) => {
      h.button('getValue()', () => h.log(JSON.stringify(h.el.getValue())));
      h.button('setRange 1 to 7 March', () =>
        h.el.setRange('2024-03-01', '2024-03-07'),
      );
      h.button('clearRange()', () => h.el.clearRange());
    },
  },
  'DATE-A02-F22': {
    title: 'Native form integration and form reset',
    behaviour:
      'Inside a form the range is submitted under the field name; Reset restores the default.',
    props: range(picked),
    setup: (h) => {
      inForm(h);
    },
  },
  'DATE-A03-F01': {
    title: 'Single combined range input',
    behaviour: 'One field shows both ends joined by the range separator.',
    props: range(picked),
  },
  'DATE-A03-F02': {
    title: 'Dual start/end inputs',
    behaviour: 'Two inputs, one per end, with their own labels.',
    props: range({
      ...picked,
      rangeInputs: true,
      startLabel: 'Check-in',
      endLabel: 'Check-out',
    }),
  },
  'DATE-A03-F03': {
    title: 'Segment-based masked editing',
    behaviour:
      'Each part of the date is a segment; type digits and the focus moves on.',
    props: range({ ...picked, inputMode: 'segments' }),
  },
  'DATE-A03-F04': {
    title: 'Keyboard segment navigation and stepping',
    behaviour:
      'Focus a segment and use the arrow keys to move between segments and to step values.',
    props: range({ ...picked, inputMode: 'segments' }),
  },
  'DATE-A03-F05': {
    title: 'Auto-advance between segments',
    behaviour:
      'Typing a full segment moves focus to the next one automatically.',
    props: range({ inputMode: 'segments', autoAdvance: true }),
  },
  'DATE-A03-F06': {
    title: 'Locale-driven format and segment order',
    behaviour:
      'The field order and separators follow the locale; the buttons switch it.',
    props: range(picked),
    setup: (h) => {
      for (const locale of ['en-US', 'en-GB', 'de-DE', 'ja-JP'])
        h.button(locale, () => {
          h.el.locale = locale;
        });
    },
  },
  'DATE-A03-F07': {
    title: 'Separator customization',
    behaviour: 'The text between the two ends is configurable.',
    props: range({ ...picked, rangeSeparator: ' to ' }),
    setup: (h) =>
      h.button('Use arrow', () => {
        h.el.rangeSeparator = ' → ';
      }),
  },
  'DATE-A03-F08': {
    title: 'Localized segment placeholders',
    behaviour: 'The empty field shows a placeholder and a format hint.',
    props: range({ placeholder: 'Pick dates', showFormatHint: true }),
  },
  'DATE-A03-F09': {
    title: 'Time segments (hour, minute, second, AM/PM)',
    behaviour: 'The range gains time segments for each end.',
    props: range({ ...picked, rangeTimes: true }),
  },
  'DATE-A03-F10': {
    title: 'Free-text parsing with configurable formats',
    behaviour: 'Free text is parsed on blur. Try "2024-03-20 - 2024-03-11".',
    props: range({ inputMode: 'freeText' }),
  },
  'DATE-A03-F12': {
    title: 'Paste a full range',
    behaviour: 'Paste a whole range into the field and both ends are filled.',
    props: range({ inputMode: 'freeText', pasteMode: 'parse' }),
    setup: (h) =>
      h.button('Show clipboard sample', () =>
        h.log('Paste: 2024-03-05 - 2024-03-09'),
      ),
  },
  'DATE-A03-F14': {
    title: 'Partial-input recovery on blur',
    behaviour:
      'Leave the field half typed and blur: allowPartialOnBlur decides what is kept.',
    props: range({ allowPartialOnBlur: true, inputMode: 'freeText' }),
    setup: (h) =>
      toggle(h, 'Toggle allowPartialOnBlur', 'allowPartialOnBlur', true, false),
  },
  'DATE-A03-F15': {
    title: 'Two-digit year pivot',
    behaviour: 'Type a two-digit year; the pivot decides the century.',
    props: range({
      twoDigitYearPivot: 50,
      inputMode: 'freeText',
      format: 'dd/MM/yy',
    }),
  },
  'DATE-A03-F16': {
    title: 'In-field clear action',
    behaviour: 'The clear button empties both halves at once.',
    props: range({ ...picked, clearable: true }),
  },
  'DATE-A03-F18': {
    title: 'Invalid date and inverted range handling',
    behaviour:
      'Type an inverted range such as "2024-03-20 - 2024-03-11": the ends are reordered or refused, depending on the policy.',
    props: range({ inputMode: 'freeText' }),
    setup: (h) => {
      for (const policy of ['swap', 'reject'])
        h.button(`reversePolicy = ${policy}`, () => {
          h.el.reversePolicy = policy as 'swap';
        });
    },
  },
  'DATE-A03-F19': {
    title: 'Min/max constraints during entry',
    behaviour: 'Typed dates outside min and max are refused.',
    props: range({
      min: '2024-03-05',
      max: '2024-03-25',
      inputMode: 'freeText',
    }),
  },
  'DATE-A03-F20': {
    title: 'Commit timing and change events',
    behaviour:
      'Change versus commit: value-input fires while typing, value-change when the range is committed.',
    props: range({ inputMode: 'freeText' }),
    setup: (h) => log(h, 'value-input', 'value-change'),
  },
  'DATE-A03-F21': {
    title: 'Disabled, read-only and per-half lock states',
    behaviour: 'Disabled and read-only states.',
    props: range(picked),
    setup: (h) => {
      toggle(h, 'Toggle disabled', 'disabled', true, false);
      toggle(h, 'Toggle readonly', 'readonly', true, false);
    },
  },
  'DATE-A03-F22': {
    title: 'Right-to-left and bidirectional layout',
    behaviour: 'Right-to-left layout with Arabic locale.',
    props: range({ ...picked, locale: 'ar-EG' }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A03-F24': {
    title: 'Screen reader semantics and announcements',
    behaviour:
      'Focus and edit the field: the picker announces each change in its live region.',
    props: range(picked),
    setup: (h) => log(h, 'announce'),
  },
  'DATE-A03-F26': {
    title: 'Imperative API: focus, set, clear, parse',
    behaviour: 'Methods: focusSegment, setRange, clearRange and getInputText.',
    props: range(picked),
    setup: (h) => {
      h.button('getInputText()', () => h.log(h.el.getInputText()));
      h.button('setRange 2 to 6 March', () =>
        h.el.setRange('2024-03-02', '2024-03-06'),
      );
      h.button('clearRange()', () => h.el.clearRange());
    },
  },
};
