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
      'In rtl the start cap is round on the right, the band runs leftward and wraps to the right of the next row.',
    props: { ...rangeBase, locale: 'he-IL', defaultRangeValue: { start: '2024-03-06', end: '2024-03-19' } },
    controls: [
      { name: 'dir', label: 'dir', type: 'select', default: 'rtl', options: [{ value: 'rtl', label: 'rtl' }, { value: 'ltr', label: 'ltr' }] },
      { name: 'selection', label: 'Selection', type: 'select', default: 'range', options: [{ value: 'range', label: 'range' }, { value: 'single', label: 'single' }] },
    ],
    setup: (h) => {
      h.button('One-day range', () => {
        h.el.rangeValue = { start: '2024-03-13', end: '2024-03-13' };
      });
    },
  },
  'DATE-A14-F09': {
    title: 'Range hover preview in RTL',
    behaviour:
      'With a start picked, hovering or focusing another day previews the band; leaving the days or Escape removes it.',
    props: { ...rangeBase, defaultRangeValue: { start: '2024-03-13', end: '' } },
    controls: [
      { name: 'dir', label: 'dir', type: 'select', default: 'rtl', options: [{ value: 'rtl', label: 'rtl' }, { value: 'ltr', label: 'ltr' }] },
      { name: 'showKeyboardPreview', label: 'Preview on focus', type: 'checkbox', default: true },
    ],
    setup: (h) => {
      h.el.addEventListener('war-range-preview', (e) => {
        h.log(`preview ${JSON.stringify((e as CustomEvent).detail)}`);
      });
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
