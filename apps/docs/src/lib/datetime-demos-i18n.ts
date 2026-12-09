import type { Feature } from './datetime-feature.js';

const plain = { format: undefined };

const frPack = {
  today: "Aujourd'hui",
  clear: 'Effacer',
  cancel: 'Annuler',
  ok: 'Valider',
};

export const i18nDemos: Record<string, Feature> = {
  'DATE-A12-F01': {
    title: 'Automatic locale detection',
    behaviour:
      'With locale="auto" the lang attribute or browser language is used.',
    props: { ...plain, locale: 'auto' },
    setup: ({ el, button }) => {
      button('Page says German', () => {
        el.setAttribute('lang', 'de-DE');
      });
    },
  },
  'DATE-A12-F02': {
    title: 'Explicit locale option',
    behaviour: 'The calendar is in French.',
    props: { ...plain, locale: 'fr-FR' },
  },
  'DATE-A12-F03': {
    title: 'Localized month and weekday names with width control',
    behaviour: 'Switch the weekday headers between narrow and long.',
    props: { ...plain, locale: 'es-ES', weekdayFormat: 'narrow' },
    setup: ({ el, button }) => {
      button('Long', () => {
        el.weekdayFormat = 'long';
      });
    },
  },
  'DATE-A12-F04': {
    title: 'Locale-driven first day of week',
    behaviour: 'en-US starts on Sunday, es-ES on Monday.',
    props: { weekNumbering: 'custom' },
    setup: ({ el, button }) => {
      button('Spain', () => {
        el.locale = 'es-ES';
      });
    },
  },
  'DATE-A12-F05': {
    title: 'Locale-default input display format',
    behaviour: 'Without a format the input follows the locale.',
    props: { ...plain, locale: 'de-DE' },
  },
  'DATE-A12-F06': {
    title: 'Vendor-neutral format tokens',
    behaviour: 'Unicode-style tokens build the text.',
    props: { format: "EEEE, d 'of' MMMM yyyy" },
  },
  'DATE-A12-F07': {
    title: 'Locale-aware parsing of typed input',
    behaviour: 'Type 20 marzo 2024 and leave the field.',
    props: { locale: 'es-ES', format: 'd MMMM yyyy' },
  },
  'DATE-A12-F08': {
    title: 'Numbering systems in display',
    behaviour: 'Days, title and input use Arabic-Indic digits.',
    props: { numberingSystem: 'arab' },
  },
  'DATE-A12-F09': {
    title: 'Typing with native digit sets',
    behaviour: 'Digits typed in Devanagari are understood.',
    props: { numberingSystem: 'deva' },
  },
  'DATE-A12-F10': {
    title: 'Translatable UI strings',
    behaviour: 'Buttons are translated, and any key can be replaced.',
    props: {
      locale: 'es-ES',
      localizedUi: true,
      showTodayButton: true,
      showClearButton: true,
      messages: { clear: 'Vaciar' },
    },
  },
  'DATE-A12-F11': {
    title: 'Localized ARIA labels with interpolation',
    behaviour: 'Navigation buttons are announced in Spanish.',
    props: { locale: 'es-ES', localizedUi: true },
  },
  'DATE-A12-F12': {
    title: 'Localized validation error messages',
    behaviour: 'The disabled-day error is shown in Spanish.',
    props: {
      locale: 'es-ES',
      disabledDates: ['2024-03-15'],
      errorMessages: { date: 'Ese día no está disponible.' },
    },
  },
  'DATE-A12-F13': {
    title: 'Runtime locale switching',
    behaviour: 'Names, order and buttons change without losing the value.',
    props: { ...plain, localizedUi: true, showTodayButton: true },
    setup: ({ el, button }) => {
      for (const locale of ['en-US', 'es-ES'])
        button(locale, () => {
          el.locale = locale;
        });
    },
  },
  'DATE-A12-F14': {
    title: 'Lazy-loaded locale packs',
    behaviour: 'French text arrives from a loader on first use.',
    props: {
      locale: 'fr-FR',
      localizedUi: true,
      showTodayButton: true,
      loadMessages: async () => frPack,
    },
    script: `picker.loadMessages = (locale) => import(\`./locales/\${locale}.js\`);`,
  },
  'DATE-A12-F15': {
    title: 'Locale fallback chain',
    behaviour: 'es-MX has no pack of its own, so Spanish is used.',
    props: { locale: 'es-MX', localizedUi: true, showTodayButton: true },
  },
  'DATE-A12-F16': {
    title: 'Right-to-left layout and navigation',
    behaviour: 'The panel is mirrored for Arabic.',
    props: { ...plain, locale: 'ar-EG', localizedUi: true },
    setup: ({ el }) => {
      el.setAttribute('dir', 'rtl');
    },
  },
  'DATE-A12-F17': {
    title: 'Locale-aware weekend highlighting',
    behaviour: 'Egypt shades Friday and Saturday.',
    props: { locale: 'ar-EG', highlightWeekends: true },
    setup: ({ el, button }) => {
      button('United States', () => {
        el.locale = 'en-US';
      });
    },
  },
  'DATE-A12-F18': {
    title: 'Week numbers: ISO and locale-based',
    behaviour: 'Switch between ISO and locale week numbering.',
    props: {
      showWeekNumbers: true,
      weekNumberMode: 'iso',
      viewDate: Date.UTC(2023, 0, 1),
    },
    setup: ({ el, button }) => {
      button('Locale rule', () => {
        el.weekNumberMode = 'locale';
      });
    },
  },
  'DATE-A12-F19': {
    title: 'Localized input placeholders and hints',
    behaviour: 'The Spanish placeholder uses a for año.',
    props: {
      locale: 'es-ES',
      localizedUi: true,
      format: 'dd/MM/yyyy',
      defaultValue: undefined,
      placeholder: 'auto',
      showFormatHint: true,
    },
  },
  'DATE-A12-F20': {
    title: 'Plural-aware messages',
    behaviour: 'One day and several days are worded differently.',
    props: {
      selection: 'range',
      defaultValue: undefined,
      localizedUi: true,
      viewDate: 1710460800000,
    },
  },
  'DATE-A12-F21': {
    title: 'Relative date labels',
    behaviour: 'A caption says tomorrow, in 3 days or yesterday.',
    props: {
      relativeLabel: true,
      today: 1710460800000,
      defaultValue: '2024-03-16',
    },
  },
  'DATE-A12-F22': {
    title: 'Alternative calendar display',
    behaviour: 'Each cell also shows the Islamic day of the month.',
    props: { secondaryCalendar: 'islamic-umalqura' },
  },
  'DATE-A12-F23': {
    title: 'Separate interface and format locales',
    behaviour: 'German dates with English buttons.',
    props: {
      ...plain,
      locale: 'de-DE',
      uiLocale: 'en',
      showTodayButton: true,
      showClearButton: true,
    },
  },
  'DATE-A12-F24': {
    title: 'Locale pack authoring and validation',
    behaviour: 'Check which keys a pack is still missing.',
    props: { localizedUi: true },
    setup: ({ el, button, log }) => {
      button('Validate pack', () => {
        const keys = ['today', 'clear', 'cancel', 'ok'];
        const missing = keys.filter((key) => !(key in frPack));
        el.messages = frPack;
        log(`missing basics: ${missing.length}`);
      });
    },
    script: `import { missingMessages } from '@warlockcode/warui';\nconsole.log(missingMessages(myPack));`,
  },
  'DATE-A12-F25': {
    title: 'Graceful degradation for unknown locales',
    behaviour: 'An invalid locale falls back to English instead of failing.',
    props: { ...plain, locale: 'zz-invalid!' },
  },
  'DATE-A12-F26': {
    title: 'Deterministic locale for server rendering',
    behaviour: 'An explicit locale ignores the browser language.',
    props: { ...plain, locale: 'ja-JP' },
    setup: ({ el }) => {
      el.setAttribute('lang', 'de-DE');
    },
  },
};
