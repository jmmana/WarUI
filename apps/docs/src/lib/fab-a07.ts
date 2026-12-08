import { setFabMessages } from '@warlockcode/warui';
import { check, choice } from './element-example.js';
import { DIAL, type FabDemo, type FabFeature } from './fab-feature-example.js';

const described = (demo: FabDemo, fab: HTMLElement) =>
  setTimeout(() => {
    const root = fab.shadowRoot;
    const ids =
      root?.querySelector('[part=base]')?.getAttribute('aria-describedby') ??
      '';
    demo.log(
      ids
        .split(' ')
        .map((id) => root?.getElementById(id)?.textContent?.trim() ?? '')
        .join(' ') || '(no description)',
    );
  }, 50);

export const FAB_A07: Record<string, FabFeature> = {
  F01: {
    title: 'Right-to-left mirroring',
    description:
      'In right-to-left pages the corner position, the badge, the tooltip side and the horizontal dial direction mirror.',
    expected:
      'Switch direction: the dial opens to the other side and the badge swaps corners.',
    controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl'])],
    source: { dir: 'rtl', 'dial-direction': 'end' },
    render(demo, values) {
      demo.mount(
        {
          dir: String(values.dir),
          'dial-direction': 'end',
          open: true,
          badge: '3',
        },
        { actions: DIAL },
      );
    },
  },
  F02: {
    title: 'Translatable strings',
    description:
      'Every built-in text (confirm, undo, announcements, counts) can be replaced per element with messages or per language with setFabMessages.',
    expected:
      'Press the FAB: the confirmation uses French strings supplied by the page.',
    source: { lang: 'fr', confirm: 'Supprimer ?' },
    code: "setFabMessages('fr', { confirm: 'Confirmer', cancel: 'Annuler' });",
    render(demo) {
      setFabMessages('fr', {
        confirm: 'Confirmer',
        cancel: 'Annuler',
        undo: 'Rétablir',
      });
      demo.mount({
        lang: 'fr',
        label: 'Supprimer',
        icon: '×',
        confirm: 'Supprimer ?',
        undo: 5000,
      });
    },
  },
  F03: {
    title: 'Locale number formatting',
    description:
      'Badge counts, progress and announcements are formatted with the element language; numberFormat sets options such as grouping or compact notation.',
    expected: 'Change the language: the same count is grouped differently.',
    controls: [
      choice('lang', 'Language', 'de', ['en', 'de', 'fr', 'hi']),
      check('compact', 'Compact notation'),
    ],
    source: { lang: 'de', badge: '12500', 'badge-max': '999' },
    code: "fab.numberFormat = { notation: 'compact' };",
    render(demo, values) {
      demo.mount(
        {
          lang: String(values.lang),
          badge: '950',
          'badge-max': 999,
          progress: '45',
        },
        values.compact ? { numberFormat: { notation: 'compact' } } : {},
      );
      demo.mount(
        {
          lang: String(values.lang),
          label: 'Large value',
          badge: '12500',
          unit: 'kilobyte',
        },
        values.compact ? { numberFormat: { notation: 'compact' } } : {},
      );
    },
  },
  F04: {
    title: 'Dates, times and calendars',
    description:
      'timestamp adds a date (for example the last sync) to the description, formatted for the language, time zone and calendar.',
    expected: 'Pick a calendar and zone and read the description below.',
    controls: [
      choice('calendar', 'Calendar', 'gregory', [
        'gregory',
        'buddhist',
        'islamic',
        'japanese',
      ]),
      choice('zone', 'Time zone', 'UTC', [
        'UTC',
        'America/Bogota',
        'Asia/Tokyo',
      ]),
    ],
    source: { timestamp: '2026-03-08T15:30:00Z', 'time-zone': 'UTC' },
    render(demo, values) {
      const fab = demo.mount({
        label: 'Sync',
        icon: '↻',
        lang: 'en',
        timestamp: '2026-03-08T15:30:00Z',
        calendar: String(values.calendar),
        'time-zone': String(values.zone),
      });
      described(demo, fab);
    },
  },
  F05: {
    title: 'Bidirectional text',
    description:
      'Labels, tooltips and action labels are isolated with automatic direction, so mixed text with numbers and punctuation keeps its order. The text is never altered.',
    expected:
      'The Hebrew and Arabic labels read correctly inside a left-to-right page.',
    source: { extended: true, label: 'שלח (2)' },
    render(demo) {
      demo.mount({ extended: true, label: 'שלח (2) - SMS' });
      demo.mount(
        { label: 'إنشاء', open: true },
        {
          actions: [
            { id: 'a', label: 'ملف PDF (3)' },
            { id: 'b', label: 'Report #4 דוח' },
          ],
        },
      );
    },
  },
  F06: {
    title: 'Numbering systems and digits',
    description:
      'numbering-system shows numbers with locale digits while events and properties stay plain. Badge input written with other digits is normalised.',
    expected:
      'The badge shows the chosen digits; the logged property keeps what you set.',
    controls: [
      choice('system', 'Digits', 'arab', ['latn', 'arab', 'deva', 'thai']),
    ],
    source: { 'numbering-system': 'arab', badge: '42' },
    render(demo, values) {
      const system = String(values.system);
      const fab = demo.mount({ badge: '42', 'numbering-system': system });
      demo.mount({
        label: 'Typed in Arabic digits',
        badge: '٧',
        'numbering-system': system,
      });
      demo.log(`badge property: ${fab.badge}`);
    },
  },
  F07: {
    title: 'Plural-aware messages',
    description:
      'Counts pick the plural form of the language (Arabic has six). A plural override without an "other" form is rejected.',
    expected: 'Change language and count and read the description sentence.',
    controls: [
      choice('lang', 'Language', 'ar', ['en', 'es', 'ar']),
      choice('count', 'Actions', '2', ['1', '2', '3']),
    ],
    source: { lang: 'ar' },
    code: "setFabMessages('pl', { actionCount: { one: '{count} akcja', few: '{count} akcje', other: '{count} akcji' } });",
    render(demo, values) {
      const fab = demo.mount(
        { lang: String(values.lang), 'text-alternative': 'visible' },
        { actions: DIAL.slice(0, Number(values.count)) },
      );
      void fab.updateComplete.then(() => demo.log(fab.describe()));
    },
  },
  F08: {
    title: 'Locale switching at run time',
    description:
      'Changing lang reformats numbers and messages in place, keeping the dial open and focus where it was; war-locale-change reports it.',
    expected:
      'Switch language while the dial is open: nothing closes and the digits and texts change.',
    source: { lang: 'en' },
    code: "fab.lang = 'ar';",
    render(demo) {
      const fab = demo.mount(
        {
          lang: 'en',
          open: true,
          badge: '950',
          'badge-max': 999,
          'text-alternative': 'visible',
        },
        { actions: DIAL },
      );
      demo.watch(fab, 'war-locale-change');
      for (const lang of ['en', 'es', 'ar-EG'])
        demo.button(lang, () => {
          fab.lang = lang;
          demo.log(`lang=${lang}`);
        });
    },
  },
  F09: {
    title: 'Currency and unit localisation',
    description:
      'currency or unit show the badge value as money or a measure, with symbol placement and decimals from the language.',
    expected:
      'Compare symbol position and decimals between languages and currencies.',
    controls: [
      choice('lang', 'Language', 'de', ['en', 'de', 'ja']),
      choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'JPY']),
    ],
    source: { currency: 'EUR', badge: '25' },
    render(demo, values) {
      demo.mount({
        label: 'Cart total',
        lang: String(values.lang),
        currency: String(values.currency),
        badge: '25',
      });
      demo.mount({
        label: 'Upload size',
        lang: String(values.lang),
        unit: 'megabyte',
        badge: '12',
      });
    },
  },
  F10: {
    title: 'Locale-aware sorting and labels',
    description:
      'sort-actions orders actions with the collator of the language (accents, alphabets, numbers); long labels end with an ellipsis.',
    expected: 'Swedish puts Ö after Z; German puts it near O.',
    controls: [choice('lang', 'Language', 'sv', ['sv', 'de'])],
    source: { 'sort-actions': true, lang: 'sv' },
    render(demo, values) {
      const fab = demo.mount(
        { 'sort-actions': true, lang: String(values.lang), open: true },
        {
          actions: [
            'Zebra',
            'Öl',
            'Apple',
            'A very long label that will certainly be shortened',
          ].map((label) => ({ label })),
        },
      );
      void fab.updateComplete.then(() =>
        demo.log(fab.getState().actions.join(' < ')),
      );
    },
  },
  F11: {
    title: 'Pseudo-locale and layout testing',
    description:
      'pseudo-locale accents and lengthens every shown string and mirrors the layout, so clipping and untranslated text stand out.',
    expected:
      'With the test locale on, text is bracketed and longer; anything without brackets is hard-coded.',
    controls: [check('pseudo', 'Pseudo-locale', true)],
    source: { 'pseudo-locale': true, extended: true },
    render(demo, values) {
      demo.mount(
        {
          extended: true,
          open: true,
          'text-alternative': 'visible',
          ...(values.pseudo ? { 'pseudo-locale': true } : {}),
        },
        { actions: DIAL },
      );
    },
  },
  F12: {
    title: 'Vertical and complex scripts',
    description:
      'writing-mode lays the extended label vertically with roomier line height, so tall or joined scripts are not cut.',
    expected:
      'The Japanese and Mongolian-style vertical labels grow the button downwards.',
    controls: [
      choice('mode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
    ],
    source: { 'writing-mode': 'vertical-rl', extended: true },
    render(demo, values) {
      const mode = String(values.mode);
      demo.mount({
        extended: true,
        label: '新規作成',
        'writing-mode': mode,
        lang: 'ja',
      });
      demo.mount({
        extended: true,
        label: 'नया संदेश लिखें',
        'writing-mode': mode,
        lang: 'hi',
      });
    },
  },
};
