import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // 2024-03-15 10:00 UTC
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
      h.log(`${prop} = ${String(value)}`);
    });
};

export const timeDemos11: Record<string, Feature> = {
  'TIME-A08-F01': {
    title: 'Inherited RTL direction from document or ancestor',
    behaviour:
      'The picker reads dir from the nearest ancestor; getComputedDirection() reports the result.',
    props: time({ display: 'inline', locale: 'ar' }),
    setup: (h) => {
      const holder = h.el.parentElement;
      for (const dir of ['ltr', 'rtl'])
        h.button(`ancestor dir = ${dir}`, () => {
          holder?.setAttribute('dir', dir);
          h.refresh();
          h.log(`getComputedDirection() = ${h.el.getComputedDirection()}`);
        });
      holder?.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A08-F03': {
    title: 'Logical CSS properties and direction-agnostic theming tokens',
    behaviour:
      'Spacing and focus tokens are direction-agnostic, so one theme serves both directions.',
    props: time({
      display: 'inline',
      timeView: 'list',
      focusRingWidth: 3,
      focusRingOffset: 2,
      targetSize: 40,
    }),
    setup: (h) => {
      for (const dir of ['ltr', 'rtl'])
        h.button(`dir = ${dir}`, () => h.el.setAttribute('dir', dir));
    },
  },
  'TIME-A08-F04': {
    title: 'Preserved time-segment reading order inside RTL chrome',
    behaviour:
      'Segments keep reading hours then minutes even when the surrounding chrome is right-to-left.',
    props: time({
      display: 'inline',
      inputMode: 'segments',
      segmentDirection: 'ltr',
      locale: 'ar',
      directionSource: 'locale',
    }),
    setup: (h) => options(h, 'segmentDirection', ['locale', 'ltr', 'rtl']),
  },
  'TIME-A08-F07': {
    title: 'Locale-correct day-period placement and labels',
    behaviour:
      'The AM/PM text and its position follow the locale and can be replaced.',
    props: time({
      display: 'inline',
      inputMode: 'segments',
      hourCycle: 'h12',
      format: 'hh:mm a',
      locale: 'ja-JP',
      dayPeriodLabels: { am: '午前', pm: '午後' },
    }),
    setup: (h) => options(h, 'locale', ['en-US', 'ja-JP', 'ar-EG', 'es-ES']),
  },
  'TIME-A08-F09': {
    title: 'Mixed-script digit input and normalization',
    behaviour:
      'Type Arabic-Indic, Devanagari or fullwidth digits; they are normalized to a time.',
    props: time({
      inputMode: 'freeText',
      numberingSystem: 'arab',
      parseAnyDigits: true,
    }),
    setup: (h) => log(h, 'invalid'),
  },
  'TIME-A08-F10': {
    title: 'Segment navigation with arrow keys in RTL',
    behaviour:
      'visual keeps the arrow pointing where it points; logical always moves to the next segment on ArrowRight.',
    props: time({
      display: 'inline',
      inputMode: 'segments',
      locale: 'ar',
      segmentNavigation: 'visual',
    }),
    setup: (h) => {
      options(h, 'segmentNavigation', ['visual', 'logical']);
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A08-F11': {
    title: 'Caret position and selection behaviour within RTL segments',
    behaviour:
      'Focusing a segment selects its text so the next digit replaces it.',
    props: time({
      display: 'inline',
      inputMode: 'segments',
      selectOnFocus: true,
      locale: 'ar',
    }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
      log(h, 'segment-change');
    },
  },
  'TIME-A08-F12': {
    title: 'Selective icon mirroring',
    behaviour:
      'Directional icons mirror in RTL; the clock does not.',
    props: time({
      display: 'popup',
      iconMirror: { previous: 'auto', next: 'auto' },
    }),
    setup: (h) => h.el.setAttribute('dir', 'rtl'),
  },
  'TIME-A08-F13': {
    title: 'Popup placement with logical start/end and RTL-aware flipping',
    behaviour:
      'bottom-start opens at the trailing edge in RTL; getResolvedPlacement() reports where it landed.',
    props: time({ display: 'popup', placement: 'bottom-start', flip: true }),
    setup: (h) => {
      log(h, 'placement-change');
      h.button('getResolvedPlacement()', () =>
        h.log(h.el.getResolvedPlacement()),
      );
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A08-F14': {
    title: 'Column order in the time-list popup',
    behaviour:
      'Hour, minute and second columns follow the segment order, or mirror it.',
    props: time({
      display: 'inline',
      timeView: 'stepper',
      showSeconds: true,
      format: 'HH:mm:ss',
      columnOrder: 'match-segments',
    }),
    setup: (h) => {
      options(h, 'columnOrder', ['match-segments', 'mirror']);
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A08-F15': {
    title: 'Analog clock dial in RTL: preserved clockwise orientation',
    behaviour:
      'The dial numbers run clockwise in both directions and use the locale digits.',
    props: time({
      display: 'inline',
      timeView: 'clock',
      locale: 'ar',
      numberingSystem: 'arab',
    }),
    setup: (h) => {
      for (const dir of ['ltr', 'rtl'])
        h.button(`dir = ${dir}`, () => h.el.setAttribute('dir', dir));
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A08-F16': {
    title: 'Bidi-safe time-zone and UTC-offset labels',
    behaviour:
      'The zone label is isolated left-to-right so offsets never reorder.',
    props: time({
      display: 'inline',
      timeZone: 'Asia/Dubai',
      showOffsetLabel: true,
      offsetLabelFormat: 'short',
      locale: 'ar',
    }),
    setup: (h) => {
      options(h, 'offsetLabelFormat', ['iso', 'short', 'gmt', 'long']);
      h.el.setAttribute('dir', 'rtl');
    },
  },
  'TIME-A08-F17': {
    title: 'Mixed-direction labels, placeholders and affix slots',
    behaviour:
      'A right-to-left label inside a left-to-right page keeps its own direction.',
    props: time({
      label: 'وقت الاجتماع (Meeting)',
      description: 'Enter a time / أدخل الوقت',
      textDir: 'auto',
      inputDir: 'auto',
    }),
  },
  'TIME-A08-F18': {
    title: 'Locale week conventions for weekday-scoped time constraints',
    behaviour:
      'Hours before 10:00 are blocked on the locale weekend of the reference date.',
    props: time({
      display: 'inline',
      locale: 'en-US',
      isTimeDisabled: (unit: string, value: number, date?: Date) => {
        if (unit !== 'hour' || !date) return false;
        const info = (
          new Intl.Locale('en-US') as unknown as {
            getWeekInfo?: () => { weekend: number[] };
            weekInfo?: { weekend: number[] };
          }
        );
        const weekend = (info.getWeekInfo?.() ?? info.weekInfo)?.weekend ?? [
          6, 7,
        ];
        const day = date.getUTCDay() === 0 ? 7 : date.getUTCDay();
        return weekend.includes(day) && value < 10;
      },
    }),
  },
  'TIME-A08-F21': {
    title: 'RTL visual snapshot verification matrix',
    behaviour:
      'Every part carries a stable name so one snapshot harness can cover both directions.',
    props: time({ display: 'inline', timeView: 'clock', showSeconds: false }),
    setup: (h) => {
      for (const dir of ['ltr', 'rtl'])
        h.button(`snapshot ${dir}`, () => {
          h.el.setAttribute('dir', dir);
          const parts = [
            ...(h.el.shadowRoot?.querySelectorAll('[part]') ?? []),
          ].map((n) => n.getAttribute('part'));
          h.log(`${dir}: ${[...new Set(parts)].sort().join(', ')}`);
        });
    },
  },
};
