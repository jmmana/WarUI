import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};
const rangeBase = {
  ...base,
  selection: 'range',
  defaultValue: undefined,
  defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
};

export const batch3Demos: Record<string, Feature> = {
  'DATE-A14-F03': {
    title: 'Locale-derived direction',
    behaviour:
      'directionSource="locale" takes the direction from the locale (Arabic is rtl) instead of the page; getResolvedDirection() reports it.',
    props: { ...base, locale: 'ar', directionSource: 'locale' },
    setup: (h) =>
      h.button('Log direction', () => h.log(h.el.getResolvedDirection())),
  },
  'DATE-A14-F05': {
    title: 'Weekday header and first day of week in RTL',
    behaviour:
      'In an rtl locale the week starts on Saturday and the weekday header runs right to left; week numbers sit on the start side.',
    props: {
      ...base,
      locale: 'ar',
      directionSource: 'locale',
      weekStartsOn: 6,
      showWeekNumbers: true,
    },
  },
  'DATE-A14-F08': {
    title: 'Mirrored range highlighting',
    behaviour:
      'The range band flows from the right in rtl: the start cap is on the right edge.',
    props: { ...rangeBase, locale: 'ar', directionSource: 'locale' },
  },
  'DATE-A14-F11': {
    title: 'Bidi-isolated formatted value in the input',
    behaviour:
      'bidiIsolation isolates the input text and inputDir="ltr" keeps digits in order inside an rtl page.',
    props: {
      ...base,
      locale: 'ar',
      directionSource: 'locale',
      bidiIsolation: true,
      inputDir: 'ltr',
      showInput: true,
    },
  },
  'DATE-A14-F15': {
    title: 'Mirrored month and year selection views',
    behaviour:
      'Open the year view with the title: the grid of months and years is mirrored in rtl.',
    props: {
      ...base,
      locale: 'ar',
      directionSource: 'locale',
      startView: 'month',
    },
  },
  'DATE-A14-F18': {
    title: 'Observing document direction changes',
    behaviour:
      'With observeDirection the picker follows changes of the page dir attribute and emits direction-change.',
    props: { ...base, observeDirection: true },
    setup: (h) => {
      h.el.addEventListener('war-direction-change', (e) => {
        h.log(
          `direction ${(e as CustomEvent<{ direction: string }>).detail.direction}`,
        );
      });
      h.button('Toggle page dir', () => {
        const root = h.doc.documentElement;
        root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
  },
  'DATE-A14-F19': {
    title: 'Opposite-direction picker in a mixed page',
    behaviour:
      'The picker has its own dir="rtl" while the page stays ltr; navigation arrows and grid follow the picker.',
    props: { ...base },
    setup: (h) => h.el.setAttribute('dir', 'rtl'),
  },
  'DATE-A14-F21': {
    title: 'Swipe month navigation in RTL',
    behaviour:
      'Swiping right goes to the next month in rtl, the opposite of ltr.',
    props: {
      ...base,
      locale: 'ar',
      directionSource: 'locale',
      swipeNavigation: true,
    },
  },
  'DATE-A14-F23': {
    title: 'Logical placement of time panel',
    behaviour:
      'The time panel sits on the start side in rtl as well: timePanelPosition="start" flips with direction.',
    props: {
      ...base,
      mode: 'datetime',
      isoFormat: 'local',
      defaultValue: '2024-03-15T10:00',
      locale: 'ar',
      directionSource: 'locale',
      timePanelPosition: 'start',
    },
  },
  'DATE-A14-F24': {
    title: 'RTL with non-Gregorian secondary calendar',
    behaviour:
      'Arabic locale with Arabic-Indic digits and a secondary Islamic calendar line under each day.',
    props: {
      ...base,
      locale: 'ar',
      directionSource: 'locale',
      numberingSystem: 'arab',
      secondaryCalendar: 'islamic',
    },
  },
};
