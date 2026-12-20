import { type TransferStorage } from './transfer-state.js';
import { type TransferKey } from './transfer-model.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListLocaleProperties } from './transfer-list-props-locale.js';

/** Declares the persistence, focus and accessibility properties of the transfer list. */
export class TransferListStateProperties extends TransferListLocaleProperties {
  static override properties: PropertyDeclarations = {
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
  };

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

  declare onStaleItems: ((detail: { keys: TransferKey[] }) => void) | undefined;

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

  constructor() {
    super();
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
  }
}
