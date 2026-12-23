import type { Feature } from './datetime-feature.js';
import { check, type Harness } from './datetime-example.js';

const now = () => Date.UTC(2024, 2, 15, 10, 0);
const watch = (h: Harness, names: readonly string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};
const timed = (extra: Record<string, unknown> = {}) => ({
  mode: 'datetime',
  isoFormat: 'local',
  format: 'yyyy-MM-dd HH:mm',
  hourCycle: 'h23',
  minuteStep: 15,
  defaultValue: '2024-03-15T10:00',
  now,
  ...extra,
});

export const extraDemosA: Record<string, Feature> = {
  'DATE-A07-F07': {
    title: 'Off-step value handling',
    behaviour:
      'A typed minute that is not on the step is snapped according to snapTypedToStep.',
    props: timed({ inputMode: 'freeText', snapTypedToStep: 'nearest' }),
    setup: (h) => {
      options(h, 'snapTypedToStep', ['nearest', 'floor', 'none']);
      watch(h, ['value-change']);
    },
  },
  'DATE-A07-F08': {
    title: 'Time display format and locale defaults',
    behaviour: 'The time part follows the locale and the chosen hour cycle.',
    props: timed({ hourCycle: 'h12', format: 'Pp' }),
    setup: (h) => {
      options(h, 'locale', ['en-US', 'de-DE', 'ja-JP']);
      options(h, 'hourCycle', ['h12', 'h23']);
    },
  },
  'DATE-A07-F10': {
    title: 'List presentation (scrolling columns)',
    behaviour: 'Hours and minutes are scrolling lists beside the day grid.',
    props: timed({ display: 'inline', pickerStyle: 'calendar' }),
  },
  'DATE-A07-F11': {
    title: 'Wheel presentation (touch-friendly)',
    behaviour: 'Hours and minutes are wheels that can loop around.',
    props: timed({ display: 'inline', pickerStyle: 'wheel', wheelLoop: true }),
    setup: (h) => {
      h.button('toggle loop', () => {
        h.el.wheelLoop = !h.el.wheelLoop;
      });
    },
  },
  'DATE-A07-F21': {
    title: 'Apply/Cancel vs instant commit',
    behaviour: 'In confirm mode the value only changes after OK.',
    props: timed({ commitMode: 'confirm' }),
    setup: (h) => {
      options(h, 'commitMode', ['immediate', 'confirm']);
      watch(h, ['value-change']);
    },
  },
  'DATE-A07-F23': {
    title: 'Localized labels, numerals and RTL',
    behaviour: 'Arabic labels and digits with a right-to-left layout.',
    props: timed({ locale: 'ar-EG', numberingSystem: 'arab', uiLocale: 'ar' }),
    setup: (h) => h.el.setAttribute('dir', 'rtl'),
  },
  'DATE-A07-F24': {
    title: 'DST gaps, overlaps and time zones',
    behaviour: 'The value is read in the chosen time zone.',
    props: timed({
      timeZone: 'America/New_York',
      valueType: 'iso',
      isoFormat: 'instant',
      defaultValue: '2024-03-10T06:30:00Z',
    }),
    setup: (h) =>
      options(h, 'timeZone', ['America/New_York', 'Europe/Madrid', 'UTC']),
  },
  'DATE-A04-F06': {
    title: 'Quarter grid view',
    behaviour: 'The calendar starts on a quarter grid.',
    props: {
      mode: 'quarter',
      display: 'inline',
      fiscalYearStartMonth: 4,
      defaultValue: undefined,
      now,
    },
    setup: (h) => options(h, 'fiscalYearStartMonth', [1, 4, 7, 10]),
  },
  'DATE-A04-F19': {
    title: 'Linked vs independent panels',
    behaviour: 'Two months are shown side by side and move together.',
    props: { display: 'inline', numberOfMonths: 2, now },
    setup: (h) => options(h, 'numberOfMonths', [1, 2, 3]),
  },
  'DATE-A04-F21': {
    title: 'View transition animations with reduced motion',
    behaviour: 'Popup animation can be chosen or turned off.',
    props: { display: 'popup', popupAnimation: 'scale', now },
    setup: (h) => {
      options(h, 'popupAnimation', ['fade', 'scale', 'slide']);
      h.button('noAnimation', () => {
        h.el.noAnimation = !h.el.noAnimation;
      });
    },
  },
  'DATE-A04-F22': {
    title: 'Continuous vertical scrolling calendar',
    behaviour:
      'Months scroll in a 400px list that stops at June 2023 and December 2024, with no paging arrows. The log shows the first and last months on screen after scrolling stops. Names used elsewhere map to: scrollMode "continuous" is scrollMode, scrollHeight is the --war-scroll-height CSS property, onVisibleRangeChange is the war-visible-range-change event.',
    props: {
      display: 'inline',
      scrollMode: true,
      stickyMonthHeaders: true,
      min: '2023-06-01',
      max: '2024-12-31',
      now,
    },
    controls: [
      check('scrollMode', 'Continuous (off: paged)', true),
      check('stickyMonthHeaders', 'stickyMonthHeaders', true),
    ],
    setup: (h) => {
      h.el.style.setProperty('--war-scroll-height', '400px');
      watch(h, ['visible-range-change']);
    },
  },
  'DATE-A04-F23': {
    title: 'Virtualized continuous scroll with scroll-to-date',
    behaviour:
      'Ten years each way, with only the months in view and the overscan in the page. The button scrolls to a day and focuses it. Names used elsewhere map to: virtualization is virtualize, scrollToDate(date, {focus}) is scrollToMonth(day, {focus}); it returns false for a day outside min and max. A list longer than scrollMonths is virtualized even with virtualize off. Find in page cannot reach months that are not in the page.',
    props: {
      display: 'inline',
      scrollMode: true,
      virtualize: true,
      overscanMonths: 1,
      min: '2014-03-01',
      max: '2034-03-31',
      now,
    },
    controls: [
      check('virtualize', 'virtualization', true),
      { name: 'overscanMonths', label: 'overscanMonths', type: 'number', default: 1, min: 0, max: 6 },
    ],
    setup: (h) => {
      h.button('Smooth or instant', () => {
        h.el.scrollBehavior = h.el.scrollBehavior === 'smooth' ? 'auto' : 'smooth';
      });
      h.button('Go to 4 July 2029', () => {
        h.log(`scrolled: ${h.el.scrollToMonth('2029-07-04', { focus: true })}`);
      });
      h.button('Go to 2040 (out of range)', () => {
        h.log(`scrolled: ${h.el.scrollToMonth('2040-01-01')}`);
      });
      h.button('Count months in the page', () => {
        h.log(`months: ${h.el.shadowRoot!.querySelectorAll('.month').length}`);
      });
    },
  },
  'DATE-A05-F02': {
    title: 'Single-mode value serialization',
    behaviour: 'The emitted value follows valueType and isoFormat.',
    props: { valueType: 'iso', isoFormat: 'date', now },
    setup: (h) => {
      options(h, 'valueType', ['iso', 'epoch', 'date']);
      watch(h, ['value-change']);
    },
  },
  'DATE-A05-F23': {
    title: 'Custom serializer and parser hooks',
    behaviour: 'serializeValue and parseValue wrap the value for the host.',
    props: {
      valueType: 'iso',
      serializeValue: (value: unknown) => ({ day: value }),
      parseValue: (raw: unknown) => (raw as { day?: string })?.day ?? raw,
      now,
    },
    setup: (h) => watch(h, ['value-change']),
  },
  'DATE-A05-F25': {
    title: 'Selection announcements for assistive tech',
    behaviour: 'Each selection raises an announce event for a live region.',
    props: { announce: true, display: 'inline', now },
    setup: (h) => watch(h, ['announce']),
  },
  'DATE-A10-F23': {
    title: 'Accessible descriptions from cell metadata',
    behaviour:
      'getCellDescription adds text for screen readers to chosen days.',
    props: {
      display: 'inline',
      now,
      getCellDescription: ({ iso }: { iso: string }) =>
        iso === '2024-03-20' ? 'Team offsite' : '',
    },
  },
  'DATE-A10-F24': {
    title: 'Cell density and content overflow',
    behaviour: 'Compact density tightens the cells.',
    props: { display: 'inline', density: 'compact', now },
    setup: (h) => options(h, 'density', ['compact', 'comfortable']),
  },
  'DATE-A11-F20': {
    title: 'Fiscal week numbering',
    behaviour: 'Week numbers can follow ISO or the locale rule.',
    props: {
      display: 'inline',
      showWeekNumbers: true,
      weekNumberMode: 'iso',
      now,
    },
    setup: (h) => options(h, 'weekNumberMode', ['iso', 'locale']),
  },
};
