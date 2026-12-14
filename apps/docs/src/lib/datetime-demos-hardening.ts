import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const token =
  (name: string, value: string) =>
  ({ el }: Harness) => {
    el.style.setProperty(name, value);
  };

const choose = (
  title: string,
  behaviour: string,
  property: string,
  values: string[],
  props: Record<string, unknown> = {},
): Feature => ({
  title,
  behaviour,
  props,
  setup: ({ el, button }) => {
    for (const value of values)
      button(value, () => {
        Object.assign(el, { [property]: value });
      });
  },
});

const holidays = {
  disabledDates: ['2024-03-18'],
  errorMessages: { date: 'That day is a holiday.' },
};

const typed = {
  defaultValue: undefined,
  inputEditable: true,
  invalidOnBlur: 'keep',
};

/** Theming, validation, keyboard, accessibility, i18n, security and performance hardening demos. */
export const hardeningDemos: Record<string, Feature> = {
  'DATE-A24-F01': {
    title: 'Zero-config default theme',
    behaviour: 'No theme property is set; system colours keep it readable.',
  },
  'DATE-A24-F02': {
    title: 'Colour tokens as custom properties',
    behaviour: 'The accent token recolours the selected day.',
    setup: token('--war-dtp-accent', 'var(--war-color-danger, Highlight)'),
  },
  'DATE-A24-F03': {
    title: 'Typography tokens',
    behaviour: 'Font size and title weight change through two tokens.',
    setup: (h) => {
      token('--war-dtp-font-size', '1.25rem')(h);
      token('--war-dtp-title-weight', '800')(h);
    },
  },
  'DATE-A24-F04': {
    title: 'Spacing tokens',
    behaviour: 'The cell size token grows every day cell.',
    setup: token('--war-dtp-cell-size', '3rem'),
  },
  'DATE-A24-F05': {
    title: 'Corner radius tokens',
    behaviour: 'Cells and the field become round.',
    setup: (h) => {
      token('--war-dtp-radius', '999px')(h);
    },
  },
  'DATE-A24-F06': {
    title: 'Elevation tokens for the popover',
    behaviour: 'Open the popup: its shadow comes from the elevation token.',
    props: { display: 'popup', openOnInputClick: true },
    setup: (h) => {
      token('--war-dtp-elevation', '0 0.5rem 2rem CanvasText')(h);
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A24-F07': choose(
    'Light and dark themes via an attribute',
    'The color-scheme attribute switches the palette.',
    'colorScheme',
    ['light', 'dark'],
  ),
  'DATE-A24-F08': {
    title: 'Theme from the OS preference',
    behaviour: 'With color-scheme="auto" the picker follows the system.',
    props: { colorScheme: 'auto' },
  },
  'DATE-A24-F12': choose(
    'Density variants',
    'Compact and comfortable tighten or loosen the grid.',
    'density',
    ['compact', 'comfortable'],
  ),
  'DATE-A24-F14': {
    title: 'Stable part names',
    behaviour: 'The list shows the parts page CSS can target with ::part().',
    setup: (h) => {
      h.button('List parts', () => {
        const parts = new Set(
          [...(h.el.shadowRoot?.querySelectorAll('[part]') ?? [])].flatMap(
            (node) => (node.getAttribute('part') ?? '').split(' '),
          ),
        );
        h.log(`parts: ${[...parts].sort().join(', ')}`);
      });
    },
    script: "picker.shadowRoot.querySelectorAll('[part]');",
  },
  'DATE-A24-F15': {
    title: 'State hooks on the host',
    behaviour: 'Pick a day: the host gets data-dirty for your CSS.',
    setup: (h) => {
      h.el.addEventListener('war-change', () =>
        h.log(`dirty: ${h.el.hasAttribute('data-dirty')}`),
      );
    },
  },
  'DATE-A24-F16': {
    title: 'Per-part custom classes',
    behaviour: 'The "day" part gets the class "my-day".',
    props: { classNames: { day: 'my-day' } },
    setup: (h) => {
      h.button('Count', () =>
        h.log(
          `${h.el.shadowRoot?.querySelectorAll('.my-day').length} classed days`,
        ),
      );
    },
  },
  'DATE-A24-F19': {
    title: 'Unstyled (headless) mode',
    behaviour: 'Built-in styles are dropped and markup and behaviour remain.',
    props: { unstyled: true },
  },
  'DATE-A24-F20': {
    title: 'Scoped and nested theming',
    behaviour: 'Tokens set on a wrapper reach only the picker inside.',
    setup: (h) => {
      const wrap = h.doc.createElement('div');
      h.el.replaceWith(wrap);
      wrap.append(h.el);
      wrap.style.setProperty('--war-dtp-radius', '1rem');
      wrap.style.setProperty('--war-dtp-cell-size', '2.75rem');
    },
  },
  'DATE-A24-F22': {
    title: 'Motion tokens and reduced motion',
    behaviour: 'no-animation (or prefers-reduced-motion) skips the transition.',
    props: { display: 'popup', openOnInputClick: true, noAnimation: true },
    setup: (h) => {
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A24-F23': {
    title: 'CSP-safe styling',
    behaviour: 'The shadow tree has no style attributes and no style tags.',
    setup: (h) => {
      h.button('Audit', () => {
        const root = h.el.shadowRoot!;
        h.log(
          `style attributes: ${root.querySelectorAll('[style]').length}, style tags: ${root.querySelectorAll('style').length}`,
        );
      });
    },
  },
  'DATE-A24-F24': {
    title: 'Live token inspector',
    behaviour: 'Read every theme token and its current value.',
    setup: (h) => {
      token('--war-dtp-radius', '0.5rem')(h);
      h.button('Inspect', () => h.log(JSON.stringify(h.el.getThemeTokens())));
    },
    script: 'picker.getThemeTokens();',
  },

  'DATE-A19-F03': {
    title: 'Minimum and maximum date-time bounds',
    behaviour: 'Days outside March 10 to 20 are disabled.',
    props: {
      mode: 'datetime',
      isoFormat: 'datetime',
      format: 'yyyy-MM-dd HH:mm',
      defaultValue: '2024-03-15T10:00',
      minDateTime: '2024-03-10T09:00',
      maxDateTime: '2024-03-20T18:00',
    },
  },
  'DATE-A19-F04': {
    title: 'Time-of-day bounds',
    behaviour: 'Only 09:00 to 17:00 can be chosen.',
    props: {
      mode: 'datetime',
      isoFormat: 'datetime',
      format: 'yyyy-MM-dd HH:mm',
      defaultValue: '2024-03-15T10:00',
      minTime: '09:00',
      maxTime: '17:00',
    },
  },
  'DATE-A19-F08': {
    title: 'Validation timing: on blur',
    behaviour: 'A blocked value shows its error only after leaving the field.',
    props: {
      ...holidays,
      defaultValue: '2024-03-18',
      showValidationOn: 'blur',
    },
  },
  'DATE-A19-F09': {
    title: 'Validation timing: on submit',
    behaviour: 'An empty required field only complains when you press Submit.',
    props: {
      required: true,
      defaultValue: undefined,
      showValidationOn: 'submit',
      errorMessage: 'Choose a date.',
    },
    setup: (h) => void inForm(h),
  },
  'DATE-A19-F10': {
    title: 'Invalid-but-retained input text',
    behaviour: 'Type "abc": the text stays and the field is marked invalid.',
    props: { ...typed, errorMessage: 'Use yyyy-MM-dd.' },
  },
  'DATE-A19-F11': {
    title: 'Error visual state',
    behaviour: 'An invalid value paints the invalid token colour.',
    props: { ...holidays, defaultValue: '2024-03-18' },
  },
  'DATE-A19-F21': {
    title: 'Programmatic validation API',
    behaviour: 'checkValidity and reportValidity can be called from code.',
    props: { required: true, defaultValue: undefined },
    setup: (h) => {
      h.button('checkValidity', () => h.log(`${h.el.checkValidity()}`));
      h.button('reportValidity', () => h.log(`${h.el.reportValidity()}`));
    },
  },
  'DATE-A19-F22': {
    title: 'External and server-side errors',
    behaviour: 'A server message is shown through setCustomValidity.',
    setup: (h) => {
      h.button('Server says no', () =>
        h.el.setCustomValidity('Taken by another booking.'),
      );
      h.button('Clear', () => h.el.setCustomValidity(''));
    },
    script: "picker.setCustomValidity('Taken by another booking.');",
  },
  'DATE-A19-F23': {
    title: 'Native form constraint validation',
    behaviour: 'The browser blocks submit while the field is empty.',
    props: { required: true, defaultValue: undefined },
    setup: (h) => void inForm(h),
  },

  'DATE-A21-F21': {
    title: 'Keyboard profile with a custom keymap',
    behaviour: 'Bind movement to h and l, as in a custom keyboard profile.',
    props: { keyBindings: { previousDay: ['h'], nextDay: ['l'] } },
  },
  'DATE-A21-F25': {
    title: 'Built-in keyboard shortcut help panel',
    behaviour: 'A "Keyboard shortcuts" disclosure lists every binding.',
    props: { shortcutHelp: true },
  },
  'DATE-A22-F02': {
    title: 'Format hint and accessible description',
    behaviour: 'The expected format is shown and tied to the input.',
    props: {
      showFormatHint: true,
      defaultValue: undefined,
      inputEditable: true,
    },
  },
  'DATE-A22-F18': {
    title: 'Reduced motion',
    behaviour: 'no-animation removes motion for people who ask for less.',
    props: { noAnimation: true, display: 'popup', openOnInputClick: true },
    setup: (h) => {
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A22-F23': choose(
    'Customisable announcer and verbosity',
    'Switch between full and minimal spoken output.',
    'announceVerbosity',
    ['full', 'minimal'],
  ),
  'DATE-A22-F24': {
    title: 'Inline calendar semantics',
    behaviour: 'The always-visible grid exposes grid and gridcell roles.',
    setup: (h) => {
      h.button('List roles', () => {
        const roles = new Set(
          [...(h.el.shadowRoot?.querySelectorAll('[role]') ?? [])].map((n) =>
            n.getAttribute('role'),
          ),
        );
        h.log(`roles: ${[...roles].sort().join(', ')}`);
      });
    },
  },
  'DATE-A22-F19': {
    title: 'Accessible validation messages',
    behaviour: 'An invalid value sets aria-invalid on the input.',
    props: { ...holidays, defaultValue: '2024-03-18' },
  },

  'DATE-A23-F08': {
    title: 'Dot indicators for events',
    behaviour: 'Dots mark days with events.',
    props: {
      dayIndicators: [
        { date: '2024-03-12', label: 'Meeting' },
        { date: '2024-03-20', label: 'Launch' },
      ],
    },
  },
  'DATE-A23-F09': {
    title: 'Numeric badges',
    behaviour: 'Counts appear on the days that have bookings.',
    props: {
      dayBadges: [
        { date: '2024-03-12', value: 3 },
        { date: '2024-03-20', value: 7, variant: 'warning' },
      ],
    },
  },
  'DATE-A23-F11': {
    title: 'Holiday decoration and labels',
    behaviour: 'Holidays carry a labelled marker.',
    props: {
      dayIndicators: [
        { date: '2024-03-25', label: 'Holiday', category: 'holiday' },
      ],
    },
  },
  'DATE-A23-F21': {
    title: 'Unstyled mode',
    behaviour: 'Only structure and behaviour remain; style it yourself.',
    props: { unstyled: true },
  },

  'DATE-A14-F03': {
    title: 'Locale-aware first day of week',
    behaviour: 'United States starts on Sunday, Spain on Monday.',
    setup: ({ el, button }) => {
      button('United States', () => {
        el.locale = 'en-US';
      });
      button('Spain', () => {
        el.locale = 'es-ES';
      });
    },
  },
  'DATE-A14-F05': choose(
    'Week numbers with ISO and US numbering rules',
    'Switch the rule and watch the week numbers change.',
    'weekNumbering',
    ['iso', 'us'],
    { showWeekNumbers: true },
  ),
  'DATE-A14-F09': {
    title: 'Native locale numerals',
    behaviour: 'Arabic-Indic digits in the grid and the field.',
    props: { locale: 'ar-EG', numberingSystem: 'arab' },
  },
  'DATE-A14-F10': {
    title: 'Translatable UI strings with an override API',
    behaviour: 'The Clear and Today labels come from the messages property.',
    props: {
      localizedUi: true,
      showTodayButton: true,
      showClearButton: true,
      messages: { clear: 'Wipe', today: 'Right now' },
    },
  },
  'DATE-A14-F13': {
    title: 'Locale fallback chain',
    behaviour: 'An unknown locale falls back to the fallback locale.',
    props: { locale: 'zz-invalid!', fallbackLocale: 'de-DE' },
  },

  'DATE-A30-F04': {
    title: 'Strict CSP: no inline style attributes',
    behaviour: 'Audit the shadow tree for style attributes.',
    setup: (h) => {
      h.button('Audit', () =>
        h.log(
          `style attributes: ${h.el.shadowRoot?.querySelectorAll('[style]').length}`,
        ),
      );
    },
  },
  'DATE-A30-F13': {
    title: 'Paste sanitisation',
    behaviour: 'Pasted text with markup is parsed as a date or rejected.',
    props: { ...typed, pasteMode: 'parse' },
    setup: (h) => {
      h.button('Paste markup', () => {
        h.el.pasteText('<img src=x onerror=alert(1)>');
        h.log(`value after paste: ${String(h.el.value ?? 'empty')}`);
      });
      h.button('Paste a date', () => {
        h.el.pasteText('2024-03-21');
        h.log(`value after paste: ${String(h.el.value ?? 'empty')}`);
      });
    },
  },
  'DATE-A30-F16': {
    title: 'Explicit time zone without silent probing',
    behaviour: 'With time-zone set, today follows that zone, not the device.',
    props: {
      timeZone: 'Pacific/Kiritimati',
      now: () => Date.UTC(2024, 2, 21, 12),
    },
  },

  'DATE-A27-F14': {
    title: 'Declarative disabled ranges with fast lookup',
    behaviour: 'Hundreds of blocked days come from a few ranges.',
    props: {
      disabledRanges: [
        { start: '2024-03-04', end: '2024-03-10' },
        { start: '2024-03-18', end: '2024-03-24' },
      ],
    },
  },
  'DATE-A27-F16': {
    title: 'Asynchronous availability with request de-duplication',
    behaviour: 'Each month is requested once, however often you revisit it.',
    props: {
      loadUnavailable: async ({
        year,
        month,
      }: {
        year: number;
        month: number;
      }) => {
        await new Promise((resolve) => setTimeout(resolve, 10));
        const prefix = `${year}-${String(month).padStart(2, '0')}`;
        return [`${prefix}-05`, `${prefix}-12`];
      },
    },
  },
};
