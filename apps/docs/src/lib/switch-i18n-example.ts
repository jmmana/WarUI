import {
  actionButton,
  readout,
  setButtons,
  switchAreaExample,
  type LiveSwitch,
  type SwitchFeature,
} from './switch-example.js';

const future: SwitchFeature['attrs'] = [['schedule', '2030-03-15T18:45:00Z']];
const locales = ['en', 'es', 'de', 'ar'];

const features: SwitchFeature[] = [
  {
    title: 'Right-to-left mirroring',
    text: 'dir mirrors the layout completely and the arrow keys follow.',
    label: 'Mirrored (focus and use arrows)',
    attrs: [['keymap', 'space,arrows']],
    setup: (el, t) => setButtons(t, el, 'dir', ['ltr', 'rtl', 'auto']),
  },
  {
    title: 'Translatable strings',
    text: 'Every built-in text follows the language; missing keys fall back.',
    label: 'Backup',
    attrs: [
      ['text-alternative', true],
      ['required', true],
    ],
    setup: (el, t) => {
      setButtons(t, el, 'locale', ['en', 'es']);
      setButtons(t, el, 'messages', [{ switchOff: 'Dormant' }]);
    },
  },
  {
    title: 'Locale number formatting',
    text: 'Numbers, including compact notation, follow the locale.',
    label: 'Followers',
    attrs: [['count', '1234567.8']],
    setup: (el, t) => {
      setButtons(t, el, 'locale', locales);
      setButtons(t, el, 'abbreviate', [true, false]);
    },
  },
  {
    title: 'Dates, times and calendars',
    text: 'Scheduled dates follow the locale, calendar and time zone.',
    label: 'Scheduled',
    attrs: future,
    setup: (el, t) => {
      setButtons(t, el, 'calendar', ['gregory', 'buddhist', 'islamic']);
      setButtons(t, el, 'timeZone', ['UTC', 'Asia/Tokyo']);
    },
  },
  {
    title: 'Bidirectional text',
    text: 'The label is isolated so mixed-direction text keeps a stable order.',
    label: 'Wi-Fi (شبكة) 5 GHz',
    attrs: [],
    setup: (el, t) => {
      setButtons(t, el, 'bidi', ['auto', 'ltr', 'rtl']);
      for (const sample of ['Wi-Fi (شبكة) 5 GHz', 'עברית ABC 123'])
        actionButton(t, sample, () => {
          el.textContent = sample;
        });
    },
  },
  {
    title: 'Numbering systems and digits',
    text: 'Digits display natively while the underlying data stays plain.',
    label: 'Devices',
    attrs: [['count', '2024']],
    setup: (el, t) =>
      setButtons(t, el, 'numberingSystem', ['latn', 'arab', 'thai', 'deva']),
  },
  {
    title: 'Plural-aware messages',
    text: 'The message form changes with the count and the language.',
    label: 'Alerts',
    attrs: [['count', '1']],
    setup: (el, t) => {
      el.countForms = { zero: 'no alerts', one: '# alert', other: '# alerts' };
      setButtons(t, el, 'count', [0, 1, 2, 11]);
      setButtons(t, el, 'locale', ['en', 'ar']);
    },
  },
  {
    title: 'Locale switching at run time',
    text: 'Texts, direction and formats change, state stays and an event fires.',
    label: 'Newsletter',
    attrs: [
      ['checked', true],
      ['count', '9876.5'],
      ['text-alternative', true],
    ],
    setup: (el, t) => {
      const out = readout(t);
      el.addEventListener('war-localechange', (event) => {
        const { locale } = (event as CustomEvent<{ locale: string }>).detail;
        el.dir = locale === 'ar' ? 'rtl' : 'ltr';
        out.textContent = `war-localechange: ${locale}`;
      });
      setButtons(t, el, 'locale', locales);
    },
  },
  {
    title: 'Currency and unit localisation',
    text: 'Values show the right symbols and placement.',
    label: 'Premium',
    attrs: [
      ['amount', '19.9'],
      ['currency', 'USD'],
    ],
    setup: (el, t) => {
      setButtons(t, el, 'currency', ['USD', 'EUR', 'JPY', '']);
      setButtons(t, el, 'unit', ['kilometer', 'gigabyte']);
      setButtons(t, el, 'locale', ['en', 'de']);
    },
  },
  {
    title: 'Locale-aware sorting and labels',
    text: 'Group labels sort by the rules of the locale.',
    label: 'Zebra alerts',
    attrs: [['group', 'i18n-sort']],
    setup: (el, t) => {
      for (const label of ['Ärger', 'apple']) {
        const other = t.ownerDocument.createElement('war-switch');
        other.setAttribute('group', 'i18n-sort');
        other.textContent = label;
        t.append(other);
      }
      const out = readout(t);
      for (const locale of ['de', 'sv'])
        actionButton(t, `sort ${locale}`, () => {
          el.locale = locale;
          out.textContent = (el as unknown as { sortedLabels(): string[] })
            .sortedLabels()
            .join(' < ');
        });
    },
  },
  {
    title: 'Pseudo-locale and layout testing',
    text: 'Translated text expands and is bracketed; unmarked text is untranslated.',
    label: 'Layout probe',
    attrs: [
      ['text-alternative', true],
      ['pseudo-locale', true],
    ],
    setup: (el, t) => setButtons(t, el, 'pseudoLocale', [true, false]),
  },
  {
    title: 'Vertical and complex scripts',
    text: 'Vertical writing and tall scripts are not clipped.',
    label: 'ภาษาไทย 縦書き',
    attrs: [['line-height', '1.8']],
    setup: (el: LiveSwitch, t) => {
      setButtons(t, el, 'writingMode', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]);
      setButtons(t, el, 'lineHeight', [1.2, 2.4]);
    },
  },
];

export const switchI18nExample = switchAreaExample('A09', features);
