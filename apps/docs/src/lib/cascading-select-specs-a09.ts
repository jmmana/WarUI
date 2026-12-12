import type { CascadingSpec } from './cascading-select-specs.js';

const open = [['open', true]] as const;
const localised = [
  {
    value: 'r',
    labels: { en: 'Red', es: 'Rojo', ar: 'أحمر' },
    children: [
      { value: 'd', labels: { en: 'Dark', es: 'Oscuro', ar: 'داكن' } },
    ],
  },
];
const lang = (l: string) => (e: Record<string, unknown>) => {
  (e as unknown as { setLocale(x: string): void }).setLocale(l);
};

export const cascadingSpecsA09: Record<string, CascadingSpec> = {
  'CASC-A09-F01': [
    'RTL column mirroring',
    'Columns and arrows mirror in right-to-left layouts.',
    { attributes: [...open, ['dir', 'rtl'], ['mirror-arrows', true]] },
  ],
  'CASC-A09-F02': [
    'Mirrored keys and hover paths',
    'Right and Left swap meaning in RTL.',
    { attributes: [...open, ['dir', 'rtl']] },
  ],
  'CASC-A09-F03': [
    'Translatable strings',
    'Built-in strings follow the locale and can be overridden.',
    {
      attributes: [...open, ['show-search', true], ['locale', 'es']],
      actions: {
        Override: (e) =>
          (e as unknown as { setMessages(m: object): void }).setMessages({
            search: 'Encontrar',
          }),
      },
    },
  ],
  'CASC-A09-F04': [
    'Locale-aware option ordering',
    'Options are sorted with the locale collation and numeric order.',
    {
      options: [
        { value: 'b', label: 'item 10' },
        { value: 'a', label: 'item 2' },
        { value: 'c', label: 'Álamo' },
        { value: 'd', label: 'Zebra' },
      ],
      attributes: [
        ...open,
        ['sort', true],
        ['numeric-sort', true],
        ['locale', 'es'],
      ],
    },
  ],
  'CASC-A09-F05': [
    'Locale-aware search matching',
    'Search folds accents and can use a custom normaliser.',
    {
      attributes: [...open, ['show-search', true]],
      actions: { 'Search “medellin”': (e) => e.search('medellin') },
    },
  ],
  'CASC-A09-F06': [
    'Bidirectional labels and separators',
    'Labels can be forced or auto-detected for direction.',
    {
      options: [
        { value: 'a', label: 'English then עברית' },
        { value: 'b', label: 'مرحبا' },
      ],
      attributes: [...open, ['auto-detect-dir', true]],
    },
  ],
  'CASC-A09-F07': [
    'Plural-aware messages',
    'Counts use plural rules of the locale.',
    {
      attributes: [['show-search', true]],
      actions: { Open: (e) => e.show(), 'Search “o”': (e) => e.search('o') },
      state: (e) => `live: ${String(e['live'])}`,
    },
  ],
  'CASC-A09-F08': [
    'Localised option labels',
    'Options carry labels per locale with fallbacks.',
    {
      options: localised,
      attributes: [...open, ['locale', 'es']],
      actions: {
        English: lang('en'),
        Español: lang('es'),
        Français: lang('fr'),
      },
    },
  ],
  'CASC-A09-F09': [
    'Numbering systems',
    'Counts render in the chosen numbering system.',
    {
      attributes: [['numbering-system', 'arab']],
      actions: { Open: (e) => e.show() },
      state: (e) => `live: ${String(e['live'])}`,
    },
  ],
  'CASC-A09-F10': [
    'Text expansion and width',
    'Columns can size to their content and wrap long labels.',
    {
      options: [
        { value: 'a', label: 'A very long label that keeps going and going' },
      ],
      attributes: [...open, ['column-width', 'auto'], ['label-wrap', true]],
    },
  ],
  'CASC-A09-F11': [
    'Separator conventions',
    'The path separator follows the locale.',
    {
      props: {
        value: ['co', 'ant', 'med'],
        localeSeparators: { ja: '＞', en: '/' },
      },
      actions: { Japanese: lang('ja'), English: lang('en') },
    },
  ],
  'CASC-A09-F12': [
    'Language switching keeps the value',
    'Switching language relabels options without changing the value.',
    {
      options: localised,
      props: { value: ['r', 'd'] },
      events: ['war-localechange'],
      actions: { English: lang('en'), Español: lang('es') },
    },
  ],
};
