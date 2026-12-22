import { type PropertyDeclarations } from 'lit';

import { type TransferBeforeHook } from './transfer-types.js';
import { WarElement } from '../../base/war-element.js';
import { type TransferIssue, type TransferKey } from './transfer-model.js';
import { type TransferMessages } from './transfer-messages.js';

import {
  type TransferClassName,
  type WarTransferTokenOverrides,
} from './transfer-theme.js';
import { type TransferMessageBundle } from './transfer-i18n.js';

import {
  type WarTransferListTemplateResult,
  type WarTransferListAnnouncements,
  type TransferChangeDetail,
  type TransferSelection,
} from './transfer-types.js';
import {
  type TransferTestIdPart,
  type TransferMiddleware,
  type TransferListPlugin,
  type TransferApi,
} from './transfer-api-types.js';

/** Theme, test hooks, plugin and event properties of the transfer list. */
export abstract class TransferThemeEventProps extends WarElement {
  static override properties: PropertyDeclarations = {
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
    dropIndicatorPosition: { attribute: 'drop-indicator-position' },
    theme: { reflect: true },
    size: { reflect: true },
    tokens: { attribute: false },
    classNames: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    animation: { reflect: true },
    animationStagger: { type: Number, attribute: 'animation-stagger' },
    forceState: { attribute: 'force-state', reflect: true },
    testIdPrefix: { attribute: 'test-id-prefix' },
    testIds: { attribute: false },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    idPrefix: { attribute: 'id-prefix' },
    devWarnings: { attribute: 'dev-warnings' },
    onDevWarning: { attribute: false },
    onReady: { attribute: false },
    plugins: { attribute: false },
    middleware: { attribute: false },
    transferTimeout: { type: Number, attribute: 'transfer-timeout' },
    overflowPolicy: { attribute: 'overflow-policy' },
    showCapacity: { type: Boolean, attribute: 'show-capacity' },
    transferPending: {
      type: Boolean,
      reflect: true,
      attribute: 'transfer-pending',
    },
    pendingIndicator: { type: Boolean, attribute: 'pending-indicator' },
    preserveSelectionOnFilter: {
      type: Boolean,
      attribute: 'preserve-selection-on-filter',
    },
    showHiddenSelectionHint: {
      type: Boolean,
      attribute: 'show-hidden-selection-hint',
    },
    moveHiddenSelected: { type: Boolean, attribute: 'move-hidden-selected' },
    messages: { attribute: false },
    beforeTransfer: { attribute: false },
    onValueChange: { attribute: false },
    onSelectionChange: { attribute: false },
    onBeforeTransfer: { attribute: false },
    onAfterTransfer: { attribute: false },
    onLimitReached: { attribute: false },
    onDataError: { attribute: false },
    onMissingKeys: { attribute: false },
    onItemDoubleClick: { attribute: false },
    onItemRemove: { attribute: false },
    onValidityChange: { attribute: false },
    onTransferRejected: { attribute: false },
    onKeyboardTransfer: { attribute: false },
    onDisabledItemClick: { attribute: false },
  };

  declare inheritDir: boolean;
  declare icons:
    Partial<Record<string, string | WarTransferListTemplateResult>> | undefined;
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
  declare dropIndicatorPosition: 'block' | 'inline-start';
  declare theme: string | undefined;
  declare size: 'sm' | 'md' | 'lg';
  declare tokens: WarTransferTokenOverrides | undefined;
  declare classNames: Partial<Record<string, TransferClassName>> | undefined;
  declare unstyled: boolean;
  declare animation: 'none' | 'fade' | 'slide' | 'scale';
  declare animationStagger: number;
  declare forceState: string | undefined;
  declare testIdPrefix: string | undefined;
  declare testIds: Partial<Record<TransferTestIdPart, string>> | undefined;
  declare testMode: boolean;
  declare idPrefix: string | undefined;
  declare devWarnings: 'console' | 'silent' | 'throw';
  declare onDevWarning:
    ((w: { code: string; message: string; url: string }) => void) | undefined;
  declare onReady: ((api: TransferApi) => void) | undefined;
  declare plugins: readonly TransferListPlugin[] | undefined;
  declare middleware:
    | Partial<Record<'validate' | 'transform' | 'commit', TransferMiddleware[]>>
    | undefined;
  declare transferTimeout: number;
  declare overflowPolicy: 'truncate' | 'reject';
  declare showCapacity: boolean;
  declare transferPending: boolean;
  declare pendingIndicator: boolean;
  declare preserveSelectionOnFilter: boolean;
  declare showHiddenSelectionHint: boolean;
  declare moveHiddenSelected: boolean;
  declare messages: Partial<TransferMessages> | undefined;
  declare beforeTransfer: TransferBeforeHook | undefined;
  declare onValueChange:
    ((value: unknown, detail: TransferChangeDetail) => void) | undefined;
  declare onSelectionChange:
    | ((selection: TransferSelection, detail: Record<string, unknown>) => void)
    | undefined;
  declare onBeforeTransfer: TransferBeforeHook | undefined;
  declare onAfterTransfer: ((detail: TransferChangeDetail) => void) | undefined;
  declare onLimitReached:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDataError:
    ((detail: { issues: TransferIssue[] }) => void) | undefined;
  declare onMissingKeys: ((keys: TransferKey[]) => void) | undefined;
  declare onItemDoubleClick:
    ((key: TransferKey, side: string) => void) | undefined;
  declare onItemRemove: ((key: TransferKey) => void) | undefined;
  declare onValidityChange: ((valid: boolean) => void) | undefined;
  declare onTransferRejected:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onKeyboardTransfer:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDisabledItemClick:
    ((key: TransferKey, reason: string | undefined) => void) | undefined;

  constructor() {
    super();
    this.overflowPolicy = 'truncate';
    this.preserveSelectionOnFilter = true;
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
    this.dropIndicatorPosition = 'block';
    this.theme = 'inherit';
    this.transferTimeout = 10000;
    this.testMode = false;
    this.devWarnings = 'console';
    this.size = 'md';
    this.unstyled = false;
    this.animation = 'none';
    this.animationStagger = 20;
    this.transferPending = false;
  }
}
