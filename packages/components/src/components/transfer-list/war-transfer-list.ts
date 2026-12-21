import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { type TransferKey } from './transfer-model.js';
import { transferListStyles } from './transfer-styles.js';
import { defineFeatures } from '../../base/features.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getValue } from './transfer-value.js';
import { emitTransferEvent } from './transfer-events.js';
import { willUpdate, updated } from './transfer-lifecycle.js';
import { syncShownErrors } from './transfer-validation-run.js';
import { applyMarkSubmitted } from './transfer-form-state.js';
import { applyUndo, applyRedo } from './transfer-history-actions.js';
import { applyRestoreState } from './transfer-persist.js';
import { closeDrag } from './transfer-dnd-pointer.js';
import { renderTransferList } from './transfer-render-pane.js';
import { TransferListLoadMethods } from './transfer-list-load-methods.js';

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
export class WarTransferList extends TransferListLoadMethods {
  static formAssociated = true;
  /** Loaded when history is on; `transfer-list/full` loads it up front. */
  static override features = defineFeatures({
    history: {
      props: { history: false },
      load: () => import('./features/history.js'),
    },
  });
  static override styles = [WarElement.styles, ...transferListStyles];
  declare onStaleItems: ((detail: { keys: TransferKey[] }) => void) | undefined;
  declare onLocaleChange:
    | ((detail: {
        previous: string | undefined;
        next: string | undefined;
      }) => void)
    | undefined;
  declare onKeyAction:
    | ((detail: { action: string; key: string; side: string }) => void)
    | undefined;
  declare onThemeChange:
    | ((detail: {
        theme: string | undefined;
        resolved: string | undefined;
      }) => void)
    | undefined;
  declare onTransferAnimationEnd:
    ((detail: { count: number }) => void) | undefined;

  readonly internals: ElementInternals | undefined;

  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
  }
  #resize: ResizeObserver | undefined;

  // ---- lifecycle ---------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('focusout', this.#handleFocusOut);
    this.addEventListener('keydown', this.#handleHostKey);
    this.addEventListener('keydown', this.#applyKeyboardMark, true);
    this.addEventListener('pointerdown', this.#applyPointerMark, true);
    if (typeof matchMedia === 'function') {
      this.#schemeQuery = matchMedia('(prefers-color-scheme: dark)');
      this.#schemeQuery.addEventListener?.('change', this.#handleScheme);
    }
    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      this.#themeObserver = new MutationObserver(() => this.requestUpdate());
      this.#themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-war-theme'],
        subtree: true,
      });
    }
    this.#formEl = this.closest('form');
    this.#formEl?.addEventListener('submit', this.#handleSubmit);
    if (this.persist && this.stateKey) void applyRestoreState(getWarTransferListHost(this));
    if (typeof ResizeObserver !== 'undefined') {
      this.#resize = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? this.clientWidth;
        const narrow =
          this.responsive && width > 0 && width < this.collapseBreakpoint;
        if (narrow !== this.isNarrow) {
          this.isNarrow = narrow;
          this.requestUpdate();
        }
      });
      this.#resize.observe(this);
    }
  }
  override disconnectedCallback(): void {
    this.isReady = false;
    this.warned2.clear();
    this.removeEventListener('focusout', this.#handleFocusOut);
    this.removeEventListener('keydown', this.#handleHostKey);
    this.removeEventListener('keydown', this.#applyKeyboardMark, true);
    this.removeEventListener('pointerdown', this.#applyPointerMark, true);
    this.#schemeQuery?.removeEventListener?.('change', this.#handleScheme);
    this.#themeObserver?.disconnect();
    this.#formEl?.removeEventListener('submit', this.#handleSubmit);
    this.#formEl = null;
    clearTimeout(this.aTimer);
    this.#resize?.disconnect();
    closeDrag(getWarTransferListHost(this));
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    return willUpdate(getWarTransferListHost(this), changed);
  }

  override updated(): void {
    return updated(getWarTransferListHost(this));
  }
  #formEl: HTMLFormElement | null = null;
  #handleFocusOut = (ev: FocusEvent): void => {
    const to = ev.relatedTarget as Node | null;
    if (to && (this.contains(to) || this.shadowRoot?.contains(to))) return;
    this.isTouchedInternal = true;
    syncShownErrors(getWarTransferListHost(this), 'blur');
    this.requestUpdate();
    emitTransferEvent(getWarTransferListHost(this), 'blur', 'onBlur', { value: getValue(getWarTransferListHost(this)) });
  };
  #handleSubmit = (): void => applyMarkSubmitted(getWarTransferListHost(this));
  #handleHostKey = (ev: KeyboardEvent): void => {
    if (!this.history || this.undoShortcut === false) return;
    if (!(ev.ctrlKey || ev.metaKey) || this.readOnly || this.disabled) return;
    const k = ev.key.toLowerCase();
    if (k === 'z' && !ev.shiftKey) {
      ev.preventDefault();
      applyUndo(getWarTransferListHost(this));
    } else if ((k === 'z' && ev.shiftKey) || k === 'y') {
      ev.preventDefault();
      applyRedo(getWarTransferListHost(this));
    }
  };

  override focus(options?: FocusOptions): void {
    const side = this.ids[0] ?? 'target';
    const pane = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"]`,
    );
    const el =
      pane?.querySelector<HTMLElement>('.item') ??
      pane?.querySelector<HTMLElement>('.list');
    if (el) el.focus(options);
    else super.focus(options);
  }
  #schemeQuery: MediaQueryList | undefined;
  #themeObserver: MutationObserver | undefined;
  #handleScheme = (): void => this.requestUpdate();
  #applyKeyboardMark = (): void => {
    this.isKeyboard = true;
  };
  #applyPointerMark = (): void => {
    this.isKeyboard = false;
    this.fvCanon = undefined;
  };

  protected override scheduleUpdate(): void | Promise<unknown> {
    if (this.tx > 0 && this.txGate) return this.txGate;
    return super.scheduleUpdate();
  }

  protected override render(): WarTransferListTemplateResult {
    return renderTransferList(getWarTransferListHost(this));
  }
}


export {
  type WarTransferListTemplateResult,
  type WarTransferListAnnouncements,
  type TransferSide,
  type TransferTrigger,
  type TransferDirection,
  type TransferBucket,
  type TransferChangeDetail,
  type TransferBeforeDetail,
  type TransferResult,
  type TransferCustomButton,
  type TransferSelection,
  type TransferViewState,
  type TransferValidity,
  type TransferValidatorContext,
  type TransferValidatorResult,
  type TransferValidator,
  type TransferAsyncValidator,
  type TransferFilterState,
  type TransferDropContext,
  type TransferDropVerdict,
  type TransferBeforeHook,
} from './transfer-types.js';
export {
  TRANSFER_API_VERSION,
  TRANSFER_TEST_ID_PARTS,
  type TransferTestIdPart,
  TRANSFER_WARNING_CODES,
  transferWarningUrl,
  type TransferMiddlewareContext,
  type TransferMiddleware,
  type TransferPluginContext,
  type TransferListPlugin,
  type TransferApi,
  transferApiMethods,
} from './transfer-api-types.js';
export {
  type TransferColumn,
  type TransferWorkerLike,
  type TransferLoadRequest,
  type TransferDataSource,
  type TransferChip,
  type TransferSortField,
  type TransferProviderQuery,
  type TransferProvider,
  type TransferFilterContext,
} from './transfer-data-types.js';

defineWarElement('transfer-list', WarTransferList);

declare global {
  interface HTMLElementTagNameMap {
    'war-transfer-list': WarTransferList;
  }
}
