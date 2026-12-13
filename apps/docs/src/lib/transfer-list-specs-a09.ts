import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA09: Record<string, TransferSpec> = {
  'TRAN-A09-F01': [
    'Externalized string bundle with default English locale',
    "With 'Show message keys' on, every visible string and ARIA label is replaced by its key. Editing a value in the side panel updates the matching label immediately without remounting the component.",
    { props: { showMessageKeys: true, showMoveAll: true } },
  ],
  'TRAN-A09-F02': [
    'Runtime locale switching',
    'Choosing a new locale swaps all strings within one frame. Direction flips for ar and he. Checked and transferred items remain unchanged. onLocaleChange logs the previous and next locale.',
    { props: { locale: 'en', messages: { sourceTitle: 'Pool' } } },
  ],
  'TRAN-A09-F03': [
    'ICU pluralized selection counters',
    'Moving the slider checks that many items. The counter text changes plural category according to CLDR rules for the active locale, and the raw ICU source is shown when toggled.',
    {
      props: {
        locale: 'pl',
        messages: {
          selectedCount:
            '{count, plural, one {# element} few {# elementy} many {# elementów} other {# elementu}}',
        },
        announceCounts: true,
      },
    },
  ],
  'TRAN-A09-F04': [
    'Locale-aware number formatting in counters',
    "The separator and digits change per locale. The override forces a digit set regardless of locale. Compact mode shows '1,2 Mio.' in German.",
    {
      props: {
        locale: 'de',
        numberFormatOptions: { maximumFractionDigits: 0 },
        announceCounts: true,
      },
    },
  ],
  'TRAN-A09-F05': [
    'Partial per-instance message overrides',
    'Only the overridden keys change in the second instance. Switching locale applies the matching locale-scoped override or falls back to the global one.',
    {
      props: {
        locale: 'es',
        messageOverrides: {
          '*': { moveToTarget: 'Add selection' },
          es: { moveToTarget: 'Anadir seleccion' },
        },
      },
    },
  ],
  'TRAN-A09-F06': [
    'RTL layout mirroring',
    'In RTL the source panel is on the right and the target on the left. Checkboxes sit at inline-start, and the search icon moves to the right edge of the input.',
    { props: { dir: 'rtl', inheritDir: false } },
  ],
  'TRAN-A09-F07': [
    'Mirrored transfer arrow buttons',
    'Icons flip with direction so they always point toward their destination. With mirrorIcons off, custom icons are not flipped and a console note explains the choice.',
    { props: { dir: 'rtl', showMoveAll: true, mirrorIcons: true } },
  ],
  'TRAN-A09-F08': [
    'Direction-aware keyboard navigation',
    'The log shows each key press translated to a logical action (focusNextPanel, transferToTarget). Physical arrows map to the visually matching action in each direction.',
    { props: { dir: 'rtl', defaultValue: ['delete'] } },
  ],
  'TRAN-A09-F09': [
    'Logical-property theming tokens',
    'The asymmetric styles mirror on direction change. Enabling legacy physical tokens shows the broken layout and a deprecation warning.',
    { props: { theme: 'dense' } },
  ],
  'TRAN-A09-F10': [
    'Locale-aware collation sorting',
    'The list reorders immediately in both panels according to the selected collation. Each change logs the comparator configuration.',
    {
      items: transferPeople,
      props: {
        locale: 'sv',
        sortBy: 'label',
        collatorOptions: { numeric: true },
      },
    },
  ],
  'TRAN-A09-F11': [
    'Locale-aware search and filtering',
    'Matches update as the user types and follow the chosen sensitivity. Highlights cover the correct original characters even when normalization changes string length, as with \u00df and ss.',
    {
      items: transferPeople,
      props: {
        searchable: true,
        searchLocale: 'tr',
        searchSensitivity: 'base',
      },
    },
  ],
  'TRAN-A09-F12': [
    'Bidi-safe item text isolation',
    'With isolation off, the stray RLO item visibly reverses neighbouring text. With isolation on, each label renders independently in its own detected direction.',
    {
      props: {
        itemDir: 'auto',
        isolateItemText: true,
        stripBidiControls: true,
      },
    },
  ],
  'TRAN-A09-F13': [
    'Per-item language tagging',
    'With tagging on, each item element carries its lang attribute, and Han-unified characters render with the correct regional glyphs (zh-Hant vs ja).',
    {
      items: [
        { key: 'a', label: 'Bonjour', lang: 'fr' },
        { key: 'b', label: 'Hola', lang: 'es' },
      ],
      props: { itemLang: 'lang' },
    },
  ],
  'TRAN-A09-F14': [
    'Localized screen reader announcements',
    'Each action appends a localized sentence to the transcript and live region. Verbose mode includes item names joined with locale list formatting.',
    { props: { locale: 'de', announcementVerbosity: 'verbose' } },
  ],
  'TRAN-A09-F15': [
    'Locale fallback chain with missing-key diagnostics',
    'Strings that fell back are outlined, with a tooltip naming the resolving locale. The exported report lists each key and the locale that resolved it.',
    {
      props: {
        locale: 'de-AT',
        fallbackLocales: ['en'],
        showFallbackOverlay: true,
      },
    },
  ],
  'TRAN-A09-F16': [
    'Community translation packs with lazy loading',
    'Selecting a locale shows a localized loading state in the panel header, then swaps strings. A failure keeps the previous locale and shows a recoverable error.',
    {
      props: {
        locale: 'en',
        localeLoader: (l: string) =>
          Promise.resolve({ sourceTitle: l.toUpperCase() }),
      },
    },
  ],
  'TRAN-A09-F17': [
    'Pseudo-localization test mode',
    "Every string appears as '[\u015c\u00e9\u013c\u00e9\u00e7\u0163\u00e9\u00f0 ~~~]'. Any plain-English text stands out as un-externalized. With forceRtl on, the layout mirrors.",
    {
      props: {
        locale: 'qps-ploc',
        pseudoOptions: { expansion: 0.4, forceRtl: false },
        showMoveAll: true,
      },
    },
  ],
  'TRAN-A09-F18': [
    'Text expansion and long-word layout resilience',
    'At narrow widths, labels wrap or truncate according to the settings. Truncated text shows a tooltip, buttons keep their minimum touch size, and nothing overlaps.',
    {
      props: {
        itemOverflow: 'ellipsis',
        labelOverflow: 'ellipsis',
        hyphenate: true,
        minPanelWidth: 180,
      },
    },
  ],
  'TRAN-A09-F19': [
    'Locale list formatting in selection summaries',
    "The summary rebuilds with locale-correct conjunctions. Items over the limit are summarized with a pluralized and number-formatted 'more' count.",
    {
      props: {
        showSelectionSummary: true,
        summaryMaxItems: 2,
        defaultSelectedKeys: { source: ['read', 'write', 'delete'] },
        locale: 'en',
      },
    },
  ],
  'TRAN-A09-F20': [
    'Mixed-direction contexts and drag-and-drop in RTL',
    "Dragging between panels follows the visual layout. Insertion markers and auto-scroll respect each panel's resolved direction, and onDrop reports logical indices that do not depend on direction.",
    {
      props: {
        panelDir: { source: 'rtl', target: 'ltr' },
        dropIndicatorPosition: 'inline-start',
        dragDrop: true,
      },
    },
  ],
};
