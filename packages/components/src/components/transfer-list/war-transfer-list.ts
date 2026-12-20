import type { PropertyDeclarations } from 'lit';
import { TransferListValueProperties } from './transfer-list-props-value.js';
import { TransferListLoadingProperties } from './transfer-list-props-loading.js';
import { TransferListItemProperties } from './transfer-list-props-items.js';
import { TransferListLayoutProperties } from './transfer-list-props-layout.js';
import { TransferListDragProperties } from './transfer-list-props-drag.js';
import { TransferListSearchProperties } from './transfer-list-props-search.js';
import { TransferListActionProperties } from './transfer-list-props-actions.js';
import { TransferListStateProperties } from './transfer-list-props-state.js';
import { TransferListLocaleProperties } from './transfer-list-props-locale.js';
import { TransferListAppearanceProperties } from './transfer-list-props-appearance.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { TransferKey } from './transfer-model.js';
import { transferListStyles } from './transfer-styles.js';
import { transferTokenInventory } from './transfer-theme.js';
import { transferRegisterLocale, type TransferMessageBundle } from './transfer-i18n.js';
import { defineFeatures } from '../../base/features.js';
import { getTransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds } from './transfer-list-model.js';
import { getMessageKeys } from './transfer-list-messages.js';
import { handleEndDrag } from './transfer-list-drag-drop.js';
import { handleScrollToIndex, handleScrollToKey } from './transfer-list-scrolling.js';

export type {
  WarTransferListTemplateResult,
  WarTransferListAnnouncements,
  TransferSide,
  TransferTrigger,
  TransferDirection,
  TransferBucket,
  TransferChangeDetail,
  TransferBeforeDetail,
  TransferResult,
  TransferTestIdPart,
  TransferMiddlewareContext,
  TransferMiddleware,
  TransferPluginContext,
  TransferListPlugin,
  TransferApi,
  TransferCustomButton,
} from './transfer-list-api-types.js';
export {
  TRANSFER_API_VERSION,
  TRANSFER_TEST_ID_PARTS,
  TRANSFER_WARNING_CODES,
  transferWarningUrl,
  transferApiMethods,
} from './transfer-list-api-types.js';
export type {
  TransferSelection,
  TransferViewState,
  TransferValidity,
  TransferValidatorContext,
  TransferValidatorResult,
  TransferValidator,
  TransferAsyncValidator,
  TransferFilterState,
  TransferDropContext,
  TransferDropVerdict,
  TransferColumn,
  TransferWorkerLike,
  TransferLoadRequest,
  TransferDataSource,
  TransferChip,
  TransferSortField,
  TransferProviderQuery,
  TransferProvider,
  TransferFilterContext,
  TransferBeforeHook,
} from './transfer-list-data-types.js';

/**
 * A dual-list transfer control: move items between a source and one or more
 * target lists by checkbox, click, keyboard, button or API.
 *
 * @tag war-transfer-list
 * @fires {CustomEvent} war-change - A transfer was committed.
 * @fires {CustomEvent} war-selectionchange - The checked keys changed.
 * @fires {CustomEvent} war-beforetransfer - Cancelable; a transfer is about to happen.
 * @fires {CustomEvent} war-aftertransfer - A transfer was committed.
 * @fires {CustomEvent} war-limitreached - A min or max target count stopped a move.
 * @fires {CustomEvent} war-dataerror - The items had duplicate or invalid keys.
 * @csspart pane - One list pane.
 * @csspart list - The listbox.
 * @csspart item - One option.
 * @csspart buttons - The transfer button group.
 */
export class WarTransferList extends TransferListValueProperties {
  static formAssociated = true;

  /** Loaded when history is on; `transfer-list/full` loads it up front. */
  static override features = defineFeatures({
    history: {
      props: { history: false },
      load: () => import('./features/history.js'),
    },
  });

  static override styles = [WarElement.styles, ...transferListStyles];

  static override properties: PropertyDeclarations = {
    ...TransferListValueProperties.properties,
    ...TransferListLoadingProperties.properties,
    ...TransferListItemProperties.properties,
    ...TransferListLayoutProperties.properties,
    ...TransferListDragProperties.properties,
    ...TransferListSearchProperties.properties,
    ...TransferListActionProperties.properties,
    ...TransferListStateProperties.properties,
    ...TransferListLocaleProperties.properties,
    ...TransferListAppearanceProperties.properties,
  };

  readonly internals: ElementInternals | undefined;

  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
  }

  /** Every message key of the bundle. */
  getMessageKeys(): string[] { return getMessageKeys(); }

  static registerLocale(locale: string, messages: TransferMessageBundle): void {
    transferRegisterLocale(locale, messages);
  }

  override connectedCallback(): void {
    const internals = getTransferListInternals(this);
    super.connectedCallback();
    this.addEventListener('focusout', internals.onFocusOut);
    this.addEventListener('keydown', internals.onHostKey);
    this.addEventListener('keydown', internals.markKbd, true);
    this.addEventListener('pointerdown', internals.markPointer, true);
    if (typeof matchMedia === 'function') {
      internals.schemeQuery = matchMedia('(prefers-color-scheme: dark)');
      internals.schemeQuery.addEventListener?.('change', internals.onScheme);
    }
    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      internals.themeObserver = new MutationObserver(() => this.requestUpdate());
      internals.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-war-theme'],
        subtree: true,
      });
    }
    internals.formEl = this.closest('form');
    internals.formEl?.addEventListener('submit', internals.onSubmit);
    if (this.persist && this.stateKey) void this.restoreState();
    if (typeof ResizeObserver !== 'undefined') {
      internals.resize = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? this.clientWidth;
        const narrow =
          this.responsive && width > 0 && width < this.collapseBreakpoint;
        if (narrow !== internals.narrow) {
          internals.narrow = narrow;
          this.requestUpdate();
        }
      });
      internals.resize.observe(this);
    }
  }

  override disconnectedCallback(): void {
    const internals = getTransferListInternals(this);
    internals.ready = false;
    internals.warned2.clear();
    this.removeEventListener('focusout', internals.onFocusOut);
    this.removeEventListener('keydown', internals.onHostKey);
    this.removeEventListener('keydown', internals.markKbd, true);
    this.removeEventListener('pointerdown', internals.markPointer, true);
    internals.schemeQuery?.removeEventListener?.('change', internals.onScheme);
    internals.themeObserver?.disconnect();
    internals.formEl?.removeEventListener('submit', internals.onSubmit);
    internals.formEl = null;
    clearTimeout(internals.aTimer);
    internals.resize?.disconnect();
    handleEndDrag(getTransferListHost(this));
    for (const timer of internals.timers.values()) clearTimeout(timer);
    internals.timers.clear();
    super.disconnectedCallback();
  }

  override focus(options?: FocusOptions): void {
    const side = getIds(getTransferListHost(this))[0] ?? 'target';
    const pane = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"]`,
    );
    const el =
      pane?.querySelector<HTMLElement>('.item') ??
      pane?.querySelector<HTMLElement>('.list');
    if (el) el.focus(options);
    else super.focus(options);
  }

  static get tokenInventory(): typeof transferTokenInventory {
    return transferTokenInventory;
  }

  protected override scheduleUpdate(): void | Promise<unknown> {
    const internals = getTransferListInternals(this);
    if (internals.tx > 0 && internals.txGate) return internals.txGate;
    return super.scheduleUpdate();
  }

  /** Scrolls a pane so the row at an index is mounted and aligned. */
  async scrollToIndex(index: number, side = 'source', align: 'start' | 'center' | 'end' = this.scrollAlign,): Promise<void> { return handleScrollToIndex(getTransferListHost(this), index, side, align); }

  async scrollToKey(key: TransferKey, side = 'source', align: 'start' | 'center' | 'end' = this.scrollAlign,): Promise<boolean> { return handleScrollToKey(getTransferListHost(this), key, side, align); }
}

defineWarElement('transfer-list', WarTransferList);

declare global {
  interface HTMLElementTagNameMap {
    'war-transfer-list': WarTransferList;
  }
}
