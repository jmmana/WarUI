import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const today = 1710460800000; // 2024-03-15, a Friday
const picked = { start: '2024-03-11', end: '2024-03-14' };
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});
const watch = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const openButton = (h: Harness) => {
  h.button('Open', () => h.el.show());
};

export const rangeDemos6: Record<string, Feature> = {
  // ---- A04 grid ----------------------------------------------------------
  'DATE-A04-F11': {
    title: 'Locale-derived first day of week and weekend days',
    behaviour: 'en-US starts on Sunday, es-ES on Monday; weekends are shaded.',
    props: range({ weekNumbering: 'custom', highlightWeekends: true }),
    setup: ({ el, button }) => {
      for (const locale of ['en-US', 'es-ES', 'ar-EG'])
        button(locale, () => {
          el.locale = locale;
        });
    },
  },
  'DATE-A04-F21': {
    title: 'Custom day cell template',
    behaviour:
      'Each day shows a small dot under its number, drawn by renderDayCell.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      h.el.renderDayCell = ({ label }) => {
        const box = h.doc.createElement('span');
        const small = h.doc.createElement('small');
        small.textContent = '·';
        box.append(label, small);
        return box;
      };
    },
    script: 'picker.renderDayCell = ({ label }) => label + "·";',
  },
  'DATE-A04-F22': {
    title: 'Per-day class and styling hooks',
    behaviour:
      'dayStyle marks every 10th with a part name that page CSS can style.',
    props: range({
      dayStyle: (d: Date) =>
        d.getUTCDate() % 10 === 0 ? { part: 'special' } : undefined,
    }),
  },
  'DATE-A04-F24': {
    title: 'Forced colors and high contrast rendering',
    behaviour:
      'In forced-colors mode the range uses system colours; try emulation in dev tools.',
    props: range({ colorScheme: 'auto', defaultRangeValue: picked }),
  },
  'DATE-A04-F25': {
    title: 'Month transition animation with reduced motion',
    behaviour:
      'Paging months animates; noAnimation (also used for reduced motion) removes it.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      h.button('Toggle noAnimation', () => {
        h.el.noAnimation = !h.el.noAnimation;
        h.log(`noAnimation = ${String(h.el.noAnimation)}`);
      });
    },
  },

  // ---- A05 navigation ----------------------------------------------------
  'DATE-A05-F10': {
    title: 'Decade view and full view hierarchy',
    behaviour:
      'Press the title to climb from days to months, years and decades.',
    props: range({ maxView: 'decade' }),
  },
  'DATE-A05-F19': {
    title: 'Responsive month count',
    behaviour:
      'Two months side by side; when the box is narrower than the breakpoint they stack.',
    props: range({
      numberOfMonths: 2,
      panelOrientation: 'auto',
      responsiveBreakpoint: 640,
    }),
  },
  'DATE-A05-F23': {
    title: 'Touch swipe navigation',
    behaviour: 'Swipe left or right on the grid with a finger or pen.',
    props: range({ swipeNavigation: true }),
  },

  // ---- A07 time ----------------------------------------------------------
  'DATE-A07-F01': {
    title: 'Enable Start and End Time Pickers',
    behaviour: 'Two time fields appear under the calendar, one for each end.',
    props: range({ rangeTimes: true, defaultRangeValue: picked }),
    setup: (h) => watch(h, 'range-time-change'),
  },
  'DATE-A07-F06': {
    title: 'Default Start and End Times',
    behaviour: 'The ends start at 09:00 and 17:00 instead of the whole day.',
    props: range({
      rangeTimes: true,
      defaultStartTime: '09:00',
      defaultEndTime: '17:00',
      defaultRangeValue: picked,
    }),
    setup: (h) => {
      h.button('getRangeDateTimes()', () =>
        h.log(JSON.stringify(h.el.getRangeDateTimes())),
      );
    },
  },
  'DATE-A07-F16': {
    title: 'Start/End Order Policy',
    behaviour:
      'On a one-day range, an end time before the start time is reported as range-invalid.',
    props: range({
      rangeTimes: true,
      defaultRangeValue: { start: '2024-03-12', end: '2024-03-12' },
    }),
    setup: (h) => watch(h, 'range-invalid', 'range-time-change'),
  },
  'DATE-A07-F20': {
    title: 'Value Formats and Serialization',
    behaviour: 'The two ends with their times, as ISO date-time strings.',
    props: range({
      rangeTimes: true,
      defaultStartTime: '08:30',
      defaultEndTime: '18:00',
      defaultRangeValue: picked,
    }),
    setup: (h) => {
      h.button('Show value', () =>
        h.log(JSON.stringify(h.el.getRangeDateTimes())),
      );
    },
  },
  'DATE-A07-F24': {
    title: 'Confirm/Apply Commit Flow',
    behaviour:
      'In confirm mode, changes wait for Apply; Cancel restores the committed range.',
    props: range({
      display: 'popup',
      commitMode: 'confirm',
      rangeTimes: true,
      defaultRangeValue: picked,
    }),
    setup: (h) => {
      watch(h, 'value-change', 'range-time-change');
      openButton(h);
    },
  },

  // ---- A14 accessibility -------------------------------------------------
  'DATE-A14-F01': {
    title: 'Accessible names for range inputs and trigger',
    behaviour:
      'The start and end fields and the trigger carry their own accessible names.',
    props: range({
      rangeInputs: true,
      startLabel: 'Check-in date',
      endLabel: 'Check-out date',
      display: 'popup',
      ariaLabels: { trigger: 'Choose stay dates' },
    }),
  },
  'DATE-A14-F02': {
    title: 'Calendar popup dialog semantics',
    behaviour: 'The open popup is a dialog; a modal popup also traps focus.',
    props: range({ display: 'popup', modalPopup: true }),
    setup: openButton,
  },
  'DATE-A14-F05': {
    title: 'Roving tabindex across day cells',
    behaviour: 'Tab enters the grid once; arrows then move inside it.',
    props: range({ defaultRangeValue: picked }),
  },
  'DATE-A14-F06': {
    title: 'Grid keyboard navigation map',
    behaviour: 'Open "Keyboard shortcuts" under the calendar for the full map.',
    props: range({ shortcutHelp: true }),
  },
  'DATE-A14-F07': {
    title: 'Keyboard range selection lifecycle',
    behaviour: 'Focus a day: Enter sets the start, move, Enter sets the end.',
    props: range(),
  },
  'DATE-A14-F09': {
    title: 'Live-region announcement of range start',
    behaviour:
      'Choosing the start day writes an announcement to the live region.',
    props: range({ announce: true }),
    setup: (h) => watch(h, 'announce'),
  },
  'DATE-A14-F10': {
    title: 'Live-region announcement of range end and length',
    behaviour:
      'Completing the range announces it, with its length in the summary.',
    props: range({ announce: true, rangeSummary: true }),
    setup: (h) => watch(h, 'announce'),
  },
  'DATE-A14-F11': {
    title: 'Month navigation controls and heading announcements',
    behaviour:
      'The previous and next buttons have names, and the title is announced as it changes.',
    props: range({ announce: true }),
    setup: (h) => watch(h, 'navigation'),
  },
  'DATE-A14-F12': {
    title: 'Unavailable dates with reasons',
    behaviour: 'Hover or focus March 8: the reason is shown and read aloud.',
    props: range({ disabledDates: ['2024-03-08'], showDisabledReason: true }),
  },
  'DATE-A14-F14': {
    title: 'Focus-visible indicator distinct from selection',
    behaviour: 'Tab into the grid: the ring is separate from the range colour.',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el }) => {
      el.style.setProperty('--war-dtp-focus-width', '3px');
      el.style.setProperty('--war-dtp-focus-offset', '2px');
    },
  },
  'DATE-A14-F16': {
    title: 'Forced-colors (Windows High Contrast) support',
    behaviour: 'The selection uses system colours in forced-colors mode.',
    props: range({ defaultRangeValue: picked }),
  },
  'DATE-A14-F18': {
    title: 'Reduced motion for transitions',
    behaviour:
      'noAnimation removes the popup transition, as prefers-reduced-motion does.',
    props: range({ display: 'popup', noAnimation: true }),
    setup: openButton,
  },
  'DATE-A14-F19': {
    title: 'Accessible preset ranges',
    behaviour: 'The presets are buttons; the active one is exposed as pressed.',
    props: range({
      presets: ['last:7:day', 'last:30:day'],
      defaultRangeValue: { start: '2024-03-09', end: '2024-03-15' },
    }),
  },
  'DATE-A14-F20': {
    title: 'Multi-month view with continuous navigation',
    behaviour: 'Two months are shown; arrow keys cross between them.',
    props: range({ numberOfMonths: 2, panelOrientation: 'horizontal' }),
  },
  'DATE-A14-F23': {
    title: 'Reflow and zoom: full-screen dialog at narrow widths',
    behaviour:
      'The mobile variant opens full screen so nothing needs two-way scrolling.',
    props: range({
      display: 'popup',
      variant: 'mobile',
      mobilePresentation: 'fullscreen',
    }),
    setup: openButton,
  },
  'DATE-A14-F24': {
    title: 'Localized announcements and RTL key mirroring',
    behaviour:
      'Labels are announced in Arabic and ArrowRight moves to the previous day.',
    props: range({ locale: 'ar-EG', dir: 'rtl', localizedUi: true }),
  },
  'DATE-A14-F25': {
    title: 'Announcement customization: politeness, debounce and content',
    behaviour:
      'Switch the live region between polite and assertive, minimal and full.',
    props: range({ announce: true }),
    setup: (h) => {
      h.button('assertive', () => {
        h.el.liveRegionPoliteness = 'assertive';
      });
      h.button('polite', () => {
        h.el.liveRegionPoliteness = 'polite';
      });
      h.button('minimal', () => {
        h.el.announceVerbosity = 'minimal';
      });
      h.button('full', () => {
        h.el.announceVerbosity = 'full';
      });
      watch(h, 'announce');
    },
  },
};
