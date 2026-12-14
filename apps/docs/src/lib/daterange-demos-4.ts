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
const grid = 'Focus a day (Tab into the grid). ';
const watch = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const openButton = (h: Harness) => {
  h.button('Open', () => h.el.show());
};
const rtl = (extra: Record<string, unknown> = {}) =>
  range({
    locale: 'ar-EG',
    localizedUi: true,
    defaultRangeValue: picked,
    ...extra,
  });
export const rangeDemos4: Record<string, Feature> = {
  // ---- A13 keyboard ------------------------------------------------------
  'DATE-A13-F01': {
    title: 'Arrow-key day navigation with roving focus',
    behaviour: `${grid}Arrow keys move focus by one day or one week; only one day is in the tab order.`,
    props: range({ defaultRangeValue: picked }),
  },
  'DATE-A13-F02': {
    title: 'Home/End to week start and end (locale-aware)',
    behaviour: `${grid}In this German calendar Home goes to Monday and End to Sunday.`,
    props: range({ locale: 'de-DE' }),
  },
  'DATE-A13-F03': {
    title: 'PageUp/PageDown month navigation with day clamping',
    behaviour: `${grid}PageDown goes to April 15, PageUp back.`,
    props: range(),
  },
  'DATE-A13-F04': {
    title: 'Shift+PageUp/PageDown year navigation',
    behaviour: `${grid}Shift+PageDown goes to March 2025.`,
    props: range(),
  },
  'DATE-A13-F05': {
    title: 'Enter/Space to set range endpoints',
    behaviour: `${grid}Enter sets the start, ArrowDown moves a week, Enter sets the end.`,
    props: range(),
  },
  'DATE-A13-F07': {
    title: 'Skipping disabled and out-of-bounds dates',
    behaviour: `${grid}Focus stops at the minimum and maximum, and can rest on blocked days.`,
    props: range({
      min: '2024-03-10',
      max: '2024-03-20',
      disabledDates: ['2024-03-16'],
    }),
  },
  'DATE-A13-F10': {
    title: 'Seamless navigation across multiple month panels',
    behaviour: `${grid}Arrow keys cross from the first month into the second without a gap.`,
    props: range({ numberOfMonths: 2, panelOrientation: 'horizontal' }),
  },
  'DATE-A13-F11': {
    title: 'RTL arrow mirroring',
    behaviour: `${grid}In Arabic, ArrowRight moves to the previous day.`,
    props: range({ locale: 'ar-EG', dir: 'rtl' }),
  },
  'DATE-A13-F12': {
    title: 'Open-calendar shortcut from the input',
    behaviour:
      'Press Alt+ArrowDown in the input: the popup opens with focus on the selected day.',
    props: range({ display: 'popup', openOnKey: true }),
  },
  'DATE-A13-F13': {
    title: 'Initial focus on open and focus restoration',
    behaviour:
      'Opening puts focus in the grid; Escape closes it and returns focus to the field.',
    props: range({ display: 'popup' }),
    setup: openButton,
  },
  'DATE-A13-F18': {
    title: 'Keyboard-accessible month and year views',
    behaviour: `${grid}In the month view arrows move by month and Enter drills into the days.`,
    props: range({ startView: 'month' }),
  },
  'DATE-A13-F19': {
    title: 'Preset range list keyboard model',
    behaviour: 'Focus the preset list: arrows move, W and M apply.',
    props: range({
      presets: [
        { id: 'last:7:day', key: 'w' },
        { id: 'last:30:day', key: 'm' },
      ],
    }),
  },
  'DATE-A13-F20': {
    title: 'Grid shortcuts for Today and Clear',
    behaviour: `${grid}Press T to choose today and Delete to clear.`,
    props: range({ now: () => Date.UTC(2024, 2, 21, 12) }),
  },
  'DATE-A13-F21': {
    title: 'Configurable key map',
    behaviour: `${grid}h, j, k and l move like Vim.`,
    props: range({
      keyBindings: {
        previousDay: ['h'],
        nextWeek: ['j'],
        previousWeek: ['k'],
        nextDay: ['l'],
      },
    }),
  },
  'DATE-A13-F22': {
    title: 'Unbinding keys and conflict detection',
    behaviour: 'Binding t to two commands is reported by getKeyConflicts().',
    props: range({ keyBindings: { nextDay: ['t'] } }),
    setup: (h) => {
      h.button('Check conflicts', () =>
        h.log(JSON.stringify(h.el.getKeyConflicts())),
      );
    },
    script: 'picker.getKeyConflicts();',
  },
  'DATE-A13-F23': {
    title: 'Generated key reference and in-widget help',
    behaviour:
      'Open "Keyboard shortcuts" under the calendar; getShortcuts() returns the same list.',
    props: range({ shortcutHelp: true }),
    setup: (h) => {
      h.button('getShortcuts()', () =>
        h.log(`${h.el.getShortcuts().length} shortcuts`),
      );
    },
  },
  'DATE-A13-F24': {
    title: 'Cancelable keyboard action events',
    behaviour: `${grid}The listener vetoes month paging, so PageDown does nothing.`,
    props: range(),
    setup: (h) => {
      h.el.addEventListener('war-keyboard-command', (event) => {
        const { command } = (event as CustomEvent<{ command: string }>).detail;
        if (command === 'nextMonth') event.preventDefault();
      });
    },
    script:
      "picker.addEventListener('war-keyboard-command', (e) => e.detail.command === 'nextMonth' && e.preventDefault());",
  },
  'DATE-A13-F25': {
    title: 'Screen reader announcements for keyboard navigation',
    behaviour: `${grid}Each move writes the full date to a polite live region.`,
    props: range({ announce: true }),
    setup: (h) => watch(h, 'announce'),
  },
  'DATE-A13-F27': {
    title: 'Layout-, IME- and platform-robust key resolution',
    behaviour: `${grid}Keys pressed during IME composition and unbound modifier chords are ignored.`,
    props: range(),
  },

  // ---- A15 locale --------------------------------------------------------
  'DATE-A15-F01': {
    title: 'Locale-driven month and weekday names',
    behaviour: 'Switch the weekday headers between narrow and long in Spanish.',
    props: range({ locale: 'es-ES', weekdayFormat: 'narrow' }),
    setup: ({ el, button }) => {
      button('Long', () => {
        el.weekdayFormat = 'long';
      });
    },
  },
  'DATE-A15-F02': {
    title: 'First day of week from locale with override',
    behaviour:
      'en-US starts on Sunday, es-ES on Monday; firstDayOfWeek overrides both.',
    props: range({ weekNumbering: 'custom' }),
    setup: ({ el, button }) => {
      button('Spain', () => {
        el.locale = 'es-ES';
      });
      button('Override: Saturday', () => {
        el.firstDayOfWeek = 6;
      });
    },
  },
  'DATE-A15-F03': {
    title: 'Locale date display formats (preset styles)',
    behaviour: 'Without a format the two inputs follow the locale.',
    props: range({
      format: undefined,
      locale: 'de-DE',
      rangeInputs: true,
      defaultRangeValue: picked,
    }),
  },
  'DATE-A15-F04': {
    title: 'Custom format patterns with locale-aware tokens',
    behaviour: 'Unicode-style tokens build the text of both ends.',
    props: range({
      format: "EEEE, d 'of' MMMM yyyy",
      rangeInputs: true,
      defaultRangeValue: picked,
    }),
  },
  'DATE-A15-F05': {
    title: 'Numbering systems for digits',
    behaviour: 'Days, title and input use Arabic-Indic digits.',
    props: range({ numberingSystem: 'arab', defaultRangeValue: picked }),
  },
  'DATE-A15-F06': {
    title: 'Full translatable string catalog',
    behaviour: 'Buttons are translated, and any key can be replaced.',
    props: range({
      locale: 'es-ES',
      localizedUi: true,
      showTodayButton: true,
      showClearButton: true,
      messages: { clear: 'Vaciar' },
    }),
  },
  'DATE-A15-F07': {
    title: 'Plural, gender-neutral interpolation in messages',
    behaviour:
      'One day and several days are worded differently in the summary.',
    props: range({ localizedUi: true, rangeSummary: true }),
  },
  'DATE-A15-F08': {
    title: 'Right-to-left layout and mirrored navigation',
    behaviour: 'The panel is mirrored for Arabic.',
    props: rtl(),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A15-F09': {
    title: 'Locale-aware parsing of typed dates',
    behaviour: 'Type 20 marzo 2024 in the start field and leave it.',
    props: range({
      locale: 'es-ES',
      format: 'd MMMM yyyy',
      rangeInputs: true,
    }),
  },
  'DATE-A15-F11': {
    title: 'Localized range formatting and separators',
    behaviour: 'The separator between the two ends is configurable.',
    props: range({ rangeSeparator: ' to ', defaultRangeValue: picked }),
    setup: ({ el, button }) => {
      for (const separator of [' to ', ' – ', ' → '])
        button(separator.trim(), () => {
          el.rangeSeparator = separator;
        });
    },
  },
  'DATE-A15-F12': {
    title: 'Locale weekend days',
    behaviour: 'Egypt shades Friday and Saturday; switch to the United States.',
    props: range({ locale: 'ar-EG', highlightWeekends: true }),
    setup: ({ el, button }) => {
      button('United States', () => {
        el.locale = 'en-US';
      });
    },
  },
  'DATE-A15-F13': {
    title: 'Locale-aware week numbers',
    behaviour: 'Switch between ISO and locale week numbering.',
    props: range({
      showWeekNumbers: true,
      weekNumberMode: 'iso',
      viewDate: Date.UTC(2023, 0, 1),
    }),
    setup: ({ el, button }) => {
      button('Locale rule', () => {
        el.weekNumberMode = 'locale';
      });
    },
  },
  'DATE-A15-F14': {
    title: 'Runtime locale switching without remount',
    behaviour: 'Names, order and buttons change without losing the range.',
    props: range({
      localizedUi: true,
      showTodayButton: true,
      defaultRangeValue: picked,
    }),
    setup: ({ el, button }) => {
      for (const locale of ['en-US', 'es-ES', 'de-DE'])
        button(locale, () => {
          el.locale = locale;
        });
    },
  },
  'DATE-A15-F15': {
    title: 'Lazy loading of locale messages',
    behaviour: 'French text arrives from a loader on first use.',
    props: range({
      locale: 'fr-FR',
      localizedUi: true,
      showTodayButton: true,
      loadMessages: async () => ({
        today: "Aujourd'hui",
        clear: 'Effacer',
        cancel: 'Annuler',
        ok: 'Valider',
      }),
    }),
    script: `picker.loadMessages = (locale) => import(\`./locales/\${locale}.js\`);`,
  },
  'DATE-A15-F16': {
    title: 'Islamic (Hijri) calendar with variants',
    behaviour: 'Each cell also shows the Islamic day of the month.',
    props: range({ secondaryCalendar: 'islamic-umalqura' }),
  },
  'DATE-A15-F17': {
    title: 'Hebrew calendar with leap months',
    behaviour: 'Each cell also shows the Hebrew day of the month.',
    props: range({ secondaryCalendar: 'hebrew' }),
  },
  'DATE-A15-F18': {
    title: 'Persian (Solar Hijri) calendar',
    behaviour: 'Each cell also shows the Persian day of the month.',
    props: range({ secondaryCalendar: 'persian', locale: 'fa-IR' }),
  },
  'DATE-A15-F19': {
    title: 'Buddhist calendar year display',
    behaviour: 'Each cell also shows the Buddhist-calendar day.',
    props: range({ secondaryCalendar: 'buddhist', locale: 'th-TH' }),
  },
  'DATE-A15-F20': {
    title: 'Japanese imperial era calendar',
    behaviour: 'Each cell also shows the day in the Japanese calendar.',
    props: range({ secondaryCalendar: 'japanese', locale: 'ja-JP' }),
  },
  'DATE-A15-F24': {
    title: 'Localized screen-reader announcements and labels',
    behaviour: 'Navigation buttons are announced in Spanish.',
    props: range({ locale: 'es-ES', localizedUi: true }),
  },
  'DATE-A15-F25': {
    title: 'Locale fallback chain and missing-translation diagnostics',
    behaviour: 'es-MX has no pack of its own, so Spanish is used.',
    props: range({ locale: 'es-MX', localizedUi: true, showTodayButton: true }),
  },

  // ---- A16 right-to-left -------------------------------------------------
  'DATE-A16-F01': {
    title: 'Basic RTL Mode via dir Option',
    behaviour: 'dir="rtl" mirrors the whole panel.',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F02': {
    title: 'Direction Inheritance from Document and Ancestors',
    behaviour:
      'The picker takes its direction from the right-to-left box around it.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      const box = h.doc.createElement('div');
      box.dir = 'rtl';
      h.el.replaceWith(box);
      box.append(h.el);
    },
  },
  'DATE-A16-F03': {
    title: 'Mirrored Previous/Next Navigation Arrows',
    behaviour: 'In RTL the previous arrow is on the right.',
    props: rtl(),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F05': {
    title: 'Month-Pane Ordering in Multi-Month RTL View',
    behaviour: 'The first month sits on the right in a two-month RTL view.',
    props: rtl({ numberOfMonths: 2, panelOrientation: 'horizontal' }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F06': {
    title: 'Weekday Header Order and First Day of Week in RTL Locales',
    behaviour:
      'The Arabic locale starts on Saturday and the headers run right to left.',
    props: rtl(),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F07': {
    title: 'RTL Arrow-Key Semantics in Calendar Grid',
    behaviour: `${grid}In Arabic, ArrowRight moves to the previous day.`,
    props: range({ locale: 'ar-EG', dir: 'rtl' }),
  },
  'DATE-A16-F09': {
    title: 'Mirrored Range Band and Endpoint Caps',
    behaviour: 'Logical properties mirror the range ends.',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F12': {
    title: 'Start/End Input Order and Separator in RTL',
    behaviour: 'The two fields run right to left, start first.',
    props: rtl({ rangeInputs: true }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F14': {
    title: 'Mirrored Popup Placement and Alignment',
    behaviour: 'In an RTL page the popup aligns to the right edge.',
    props: rtl({ display: 'popup' }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
      openButton(h);
    },
  },
  'DATE-A16-F15': {
    title: 'Presets Panel Positioned at Inline-Start',
    behaviour: 'The preset list sits on the right in RTL.',
    props: rtl({
      presets: ['last:7:day', 'last:30:day'],
      presetLayout: 'side',
    }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F16': {
    title: 'Native Digit Systems (Arabic-Indic, Persian)',
    behaviour: 'Days and inputs use the chosen digit set.',
    props: rtl({ numberingSystem: 'arab', rangeInputs: true }),
    setup: ({ el, button }) => {
      el.setAttribute('dir', 'rtl');
      for (const system of ['arab', 'arabext', 'latn'])
        button(system, () => {
          el.numberingSystem = system;
        });
    },
  },
  'DATE-A16-F17': {
    title: 'Non-Gregorian Calendars with RTL Layout',
    behaviour: 'Each cell also shows the Islamic day, in a mirrored layout.',
    props: rtl({ secondaryCalendar: 'islamic-umalqura' }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F18': {
    title: 'Runtime Direction Switching Without Remount',
    behaviour: 'Toggle the direction; the selection and view stay.',
    props: range({ defaultRangeValue: picked }),
    setup: ({ el, button, log }) => {
      button('Toggle dir', () => {
        const next = el.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl';
        el.setAttribute('dir', next);
        log(`dir = ${next}`);
      });
    },
  },
  'DATE-A16-F19': {
    title: 'Per-Instance Direction Override in Mixed Pages',
    behaviour: 'A left-to-right picker inside a right-to-left container.',
    props: range({ defaultRangeValue: picked, dir: 'ltr' }),
    setup: (h) => {
      const box = h.doc.createElement('div');
      box.dir = 'rtl';
      h.el.replaceWith(box);
      box.append(h.el);
    },
  },
  'DATE-A16-F21': {
    title: 'Localized Placeholders and Format Hints in RTL',
    behaviour: 'Placeholder and hint come from the Arabic locale.',
    props: rtl({
      format: 'dd/MM/yyyy',
      rangeInputs: true,
      defaultRangeValue: undefined,
      placeholder: 'auto',
      showFormatHint: true,
    }),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A16-F24': {
    title: 'Header Caption Bidi Composition (Month + Year)',
    behaviour:
      'The month and year in the title keep the right order in Arabic.',
    props: rtl(),
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
};
