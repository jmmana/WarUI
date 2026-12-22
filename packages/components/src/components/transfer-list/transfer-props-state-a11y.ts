import { type PropertyDeclarations } from 'lit';

import { type TransferStorage } from './transfer-state.js';

import { TransferThemeEventProps } from './transfer-props-theme-events.js';

/** Persisted state, accessibility and locale properties of the transfer list. */
export abstract class TransferStateA11yProps extends TransferThemeEventProps {
  static override properties: PropertyDeclarations = {
    validateOn: { attribute: 'validate-on' },
    showErrorsWhen: { attribute: 'show-errors-when' },
    initialValue: { attribute: false },
    dirtyCompare: { attribute: false },
    resetScope: { attribute: 'reset-scope' },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    history: { type: Boolean },
    maxHistory: { type: Number, attribute: 'max-history' },
    coalesceMs: { type: Number, attribute: 'coalesce-ms' },
    showHistoryControls: { type: Boolean, attribute: 'show-history-controls' },
    undoShortcut: { type: Boolean, attribute: 'undo-shortcut' },
    stateKey: { attribute: 'state-key' },
    persist: { type: Boolean },
    persistFields: { attribute: false },
    storage: { attribute: false },
    scrollAnchor: { attribute: 'scroll-anchor' },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    stateVersion: { type: Number, attribute: 'state-version' },
    migrate: { attribute: false },
    reconcile: {},
    restoreValidation: { type: Boolean, attribute: 'restore-validation' },
    stateTtl: { type: Number, attribute: 'state-ttl' },
    storeKeysOnly: { type: Boolean, attribute: 'store-keys-only' },
    stateTransform: { attribute: false },
    clearOnSubmit: { type: Boolean, attribute: 'clear-on-submit' },
    stateLoading: { type: Boolean, attribute: 'state-loading', reflect: true },
    sourceLabel: { attribute: 'source-label' },
    targetLabel: { attribute: 'target-label' },
    sourceLabelledBy: { attribute: 'source-labelledby' },
    targetLabelledBy: { attribute: 'target-labelledby' },
    buttonLabelTemplate: { attribute: false },
    showButtonText: { type: Boolean, attribute: 'show-button-text' },
    focusMemory: { type: Boolean, attribute: 'focus-memory' },
    initialFocus: { attribute: 'initial-focus' },
    navPageSize: { type: Number, attribute: 'nav-page-size' },
    wrapFocus: { type: Boolean, attribute: 'wrap-focus' },
    selectionFollowsFocus: {
      type: Boolean,
      attribute: 'selection-follows-focus',
    },
    typeAhead: { type: Boolean, attribute: 'type-ahead' },
    typeAheadTimeout: { type: Number, attribute: 'type-ahead-timeout' },
    typeAheadMatcher: { attribute: false },
    itemTextValue: { attribute: false },
    focusAfterTransfer: { attribute: 'focus-after-transfer' },
    announcementPoliteness: { attribute: 'announcement-politeness' },
    announceCounts: { type: Boolean, attribute: 'announce-counts' },
    focusVisibleOnly: {
      type: Boolean,
      attribute: 'focus-visible-only',
      reflect: true,
    },
    minTargetSize: { type: Number, attribute: 'min-target-size' },
    focusableWhenDisabled: {
      type: Boolean,
      attribute: 'focusable-when-disabled',
    },
    prefersContrast: { attribute: 'prefers-contrast', reflect: true },
    reducedMotion: { attribute: 'reduced-motion', reflect: true },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    highlightMoved: { type: Boolean, attribute: 'highlight-moved' },
    itemMoveButton: { type: Boolean, attribute: 'item-move-button' },
    doubleClickToMove: { type: Boolean, attribute: 'double-click-to-move' },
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
  };

  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';
  declare showErrorsWhen: 'touched' | 'dirty' | 'submitted' | 'always';
  declare initialValue: unknown;
  declare dirtyCompare: ((a: unknown, b: unknown) => boolean) | undefined;
  declare resetScope: 'value' | 'all';
  declare readOnly: boolean;
  declare history: boolean;
  declare maxHistory: number;
  declare coalesceMs: number;
  declare showHistoryControls: boolean;
  declare undoShortcut: boolean;
  declare stateKey: string | undefined;
  declare persist: boolean;
  declare persistFields: readonly string[] | undefined;
  declare storage: TransferStorage | undefined;
  declare scrollAnchor: 'offset' | 'key';
  declare restoreScroll: boolean;
  declare stateVersion: number;
  declare migrate:
    | ((
        data: Record<string, unknown>,
        from: number,
        to: number,
      ) => Record<string, unknown> | Promise<Record<string, unknown>>)
    | undefined;
  declare reconcile: 'drop' | 'keep';
  declare restoreValidation: boolean;
  declare stateTtl: number | undefined;
  declare storeKeysOnly: boolean;
  declare stateTransform:
    | {
        serialize?: (text: string) => string;
        deserialize?: (text: string) => string;
      }
    | undefined;
  declare clearOnSubmit: boolean;
  declare stateLoading: boolean;
  declare sourceLabel: string | undefined;
  declare targetLabel: string | undefined;
  declare sourceLabelledBy: string | undefined;
  declare targetLabelledBy: string | undefined;
  declare buttonLabelTemplate:
    ((ctx: { id: string; title: string; label: string }) => string) | undefined;
  declare showButtonText: boolean;
  declare focusMemory: boolean;
  declare initialFocus: 'first' | 'selected' | 'none';
  declare navPageSize: number | undefined;
  declare wrapFocus: boolean;
  declare selectionFollowsFocus: boolean;
  declare typeAhead: boolean;
  declare typeAheadTimeout: number;
  declare typeAheadMatcher:
    ((text: string, buffer: string) => boolean) | undefined;
  declare itemTextValue: ((item: unknown) => string) | undefined;
  declare focusAfterTransfer:
    'origin-next' | 'origin-previous' | 'moved' | 'trigger';
  declare announcementPoliteness: 'polite' | 'assertive';
  declare announceCounts: boolean;
  declare focusVisibleOnly: boolean;
  declare minTargetSize: number;
  declare focusableWhenDisabled: boolean;
  declare prefersContrast: 'auto' | 'more' | 'less';
  declare reducedMotion: 'system' | 'auto' | 'always' | 'never';
  declare animationDuration: number;
  declare highlightMoved: boolean;
  declare itemMoveButton: boolean;
  declare doubleClickToMove: boolean;
  declare filterable: boolean | undefined;
  declare filterLabel: string | undefined;
  declare filterPlaceholder: string | undefined;
  declare filterAnnouncement: string | undefined;
  declare reorderShortcuts: boolean;
  declare groupLabel: ((group: string) => string) | undefined;
  declare locale: string | undefined;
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

  constructor() {
    super();
    this.validateOn = 'change';
    this.showErrorsWhen = 'touched';
    this.resetScope = 'value';
    this.readOnly = false;
    this.history = false;
    this.maxHistory = 100;
    this.coalesceMs = 0;
    this.showHistoryControls = false;
    this.undoShortcut = true;
    this.persist = false;
    this.scrollAnchor = 'offset';
    this.restoreScroll = true;
    this.stateVersion = 1;
    this.reconcile = 'drop';
    this.restoreValidation = false;
    this.storeKeysOnly = false;
    this.clearOnSubmit = false;
    this.stateLoading = false;
    this.showButtonText = false;
    this.focusMemory = true;
    this.initialFocus = 'first';
    this.wrapFocus = false;
    this.selectionFollowsFocus = false;
    this.typeAhead = true;
    this.typeAheadTimeout = 700;
    this.focusAfterTransfer = 'origin-next';
    this.announcementPoliteness = 'polite';
    this.announceCounts = false;
    this.focusVisibleOnly = true;
    this.minTargetSize = 24;
    this.focusableWhenDisabled = false;
    this.prefersContrast = 'auto';
    this.reducedMotion = 'system';
    this.animationDuration = 150;
    this.highlightMoved = false;
    this.itemMoveButton = false;
    this.doubleClickToMove = false;
    this.reorderShortcuts = true;
    this.showMessageKeys = false;
    this.compactCounts = false;
  }
}
