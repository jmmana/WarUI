import { type WarTransferListTemplateResult, type WarTransferListAnnouncements } from './transfer-list-api-types.js';
import { type TransferMessageBundle } from './transfer-i18n.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListAppearanceProperties } from './transfer-list-props-appearance.js';

/** Declares the label, locale, direction and text layout properties of the transfer list. */
export class TransferListLocaleProperties extends TransferListAppearanceProperties {
  static override properties: PropertyDeclarations = {
    filterable: { type: Boolean },
    filterLabel: { attribute: 'filter-label' },
    filterPlaceholder: { attribute: 'filter-placeholder' },
    filterAnnouncement: { attribute: 'filter-announcement' },
    reorderShortcuts: { type: Boolean, attribute: 'reorder-shortcuts' },
    groupLabel: { attribute: false },
    locale: { reflect: false },
    showMessageKeys: { type: Boolean, attribute: 'show-message-keys' },
    onMissingMessage: { attribute: false },
    pluralRules: { attribute: false },
    numberFormatOptions: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    compactCounts: { type: Boolean, attribute: 'compact-counts' },
    messageOverrides: { attribute: false },
    inheritDir: { type: Boolean, attribute: 'inherit-dir' },
    icons: { attribute: false },
    mirrorIcons: { type: Boolean, attribute: 'mirror-icons' },
    keyboardMap: { attribute: false },
    searchSensitivity: { attribute: 'search-sensitivity' },
    searchLocale: { attribute: 'search-locale' },
    collatorOptions: { attribute: false },
    itemDir: { attribute: 'item-dir' },
    isolateItemText: { type: Boolean, attribute: 'isolate-item-text' },
    stripBidiControls: { type: Boolean, attribute: 'strip-bidi-controls' },
    itemLang: { attribute: 'item-lang' },
    getItemLang: { attribute: false },
    announcementMessages: { attribute: false },
    announcementVerbosity: { attribute: 'announcement-verbosity' },
    fallbackLocales: { attribute: false },
    showFallbackOverlay: { type: Boolean, attribute: 'show-fallback-overlay' },
    localeLoader: { attribute: false },
    pseudoOptions: { attribute: false },
    labelOverflow: { attribute: 'label-overflow' },
    hyphenate: { type: Boolean },
    itemOverflow: { attribute: 'item-overflow' },
    minPanelWidth: { type: Number, attribute: 'min-panel-width' },
    showSelectionSummary: {
      type: Boolean,
      attribute: 'show-selection-summary',
    },
    summaryMaxItems: { type: Number, attribute: 'summary-max-items' },
    listFormatOptions: { attribute: false },
    panelDir: { attribute: false },
  };

  declare filterable: boolean | undefined;

  declare filterLabel: string | undefined;

  declare filterPlaceholder: string | undefined;

  declare filterAnnouncement: string | undefined;

  declare reorderShortcuts: boolean;

  declare groupLabel: ((group: string) => string) | undefined;

  declare locale: string | undefined;

  declare onLocaleChange:
    | ((detail: {
        previous: string | undefined;
        next: string | undefined;
      }) => void)
    | undefined;

  declare onKeyAction:
    | ((detail: { action: string; key: string; side: string }) => void)
    | undefined;

  declare showMessageKeys: boolean;

  declare onMissingMessage:
    ((key: string, locale: string | undefined) => void) | undefined;

  declare pluralRules:
    ((n: number, locale: string | undefined) => string) | undefined;

  declare numberFormatOptions: Intl.NumberFormatOptions | undefined;

  declare numberingSystem: string | undefined;

  declare compactCounts: boolean;

  declare messageOverrides:
    Record<string, Partial<Record<string, string>>> | undefined;

  declare inheritDir: boolean;

  declare icons: Partial<Record<string, string | WarTransferListTemplateResult>> | undefined;

  declare mirrorIcons: boolean;

  declare keyboardMap: { nextPanel?: string; prevPanel?: string } | undefined;

  declare searchSensitivity: 'base' | 'accent' | 'case' | 'variant' | undefined;

  declare searchLocale: string | undefined;

  declare collatorOptions: Intl.CollatorOptions | undefined;

  declare itemDir: 'auto' | 'ltr' | 'rtl' | undefined;

  declare isolateItemText: boolean;

  declare stripBidiControls: boolean;

  declare itemLang: string;

  declare getItemLang: ((item: unknown) => string | undefined) | undefined;

  declare announcementMessages: WarTransferListAnnouncements;

  declare announcementVerbosity: 'off' | 'normal' | 'verbose';

  declare fallbackLocales: readonly string[] | undefined;

  declare showFallbackOverlay: boolean;

  declare localeLoader:
    | ((
        locale: string,
      ) => Promise<TransferMessageBundle | { default: TransferMessageBundle }>)
    | undefined;

  declare pseudoOptions: { expansion?: number; forceRtl?: boolean } | undefined;

  declare labelOverflow: 'wrap' | 'ellipsis';

  declare hyphenate: boolean;

  declare itemOverflow: 'wrap' | 'ellipsis' | 'middle' | undefined;

  declare minPanelWidth: number | undefined;

  declare showSelectionSummary: boolean;

  declare summaryMaxItems: number;

  declare listFormatOptions: Intl.ListFormatOptions | undefined;

  declare panelDir:
    | { source?: 'ltr' | 'rtl' | 'auto'; target?: 'ltr' | 'rtl' | 'auto' }
    | undefined;

  constructor() {
    super();
    this.reorderShortcuts = true;
    this.showMessageKeys = false;
    this.compactCounts = false;
    this.inheritDir = true;
    this.mirrorIcons = true;
    this.isolateItemText = true;
    this.stripBidiControls = false;
    this.itemLang = 'lang';
    this.announcementVerbosity = 'normal';
    this.showFallbackOverlay = false;
    this.labelOverflow = 'wrap';
    this.hyphenate = false;
    this.showSelectionSummary = false;
    this.summaryMaxItems = 3;
  }
}
