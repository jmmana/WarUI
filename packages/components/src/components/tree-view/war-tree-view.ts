import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { en } from '@warlockcode/warui-core/i18n/messages/tree-view';
import {
  featureModule,
  getFeatureController,
  loadFeature,
} from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import type { TreeViewRow } from './tree-view-data.js';
import type { MoveFeature, VirtualModule } from './tree-view-host.js';
import { TreeViewEditing } from './tree-view-editing.js';
import { getCurrentKey, renderNodeRow } from './tree-view-rows.js';
import { treeViewFeatures } from './tree-view-features.js';
import { treeViewStyles } from './tree-view-styles.js';

registerMessages('treeView', 'en', en);

export type * from './tree-view-types.js';
export type * from './tree-view-edit-types.js';

const PLAIN_ROWS = 500; // Drawn while the virtual renderer is on its way.

/**
 * A WAI-ARIA tree with selection, checkboxes, lazy loading, filtering, virtual
 * rendering, moving (`move-mode`) and renaming (`editable`). Data is `items`
 * (nested, or flat with `parent-field`) or a nested list in the light DOM.
 * Slots `icon-{key}` and `label-{key}` replace one icon or label. Spanish
 * texts: `@warlockcode/warui/locales/es`.
 * @tag war-tree-view
 *
 * @csspart tree - The `tree` and scroll container.
 * @csspart node - One row (also `selected`, `disabled`).
 * @csspart expander - Arrow that opens and closes.
 * @csspart checkbox - Check box of a node (also `checkbox-space`, without one).
 * @csspart checked-count - Checked descendants (`checked-count`).
 * @csspart check-reason - Why a check is locked, for screen readers.
 * @csspart icon - Icon of a node.
 * @csspart label - Label (also `link`).
 * @csspart match - Matched text while filtering.
 * @csspart status - Loading text of a node.
 * @csspart error - Load error of a node.
 * @csspart retry - Retry button.
 * @csspart empty - Message of a tree with nothing to show.
 * @csspart move-bar - The move buttons above the tree (`move-mode`).
 * @csspart move-action - One of those buttons.
 * @csspart move-status - What is being moved.
 * @csspart editor - What takes the place of a label while it is renamed.
 * @csspart editor-input - The text box.
 * @csspart editor-error - Why the name is not accepted.
 * @csspart editor-counter - Characters used (`maxLength`).
 * @csspart editor-busy - Checking or saving.
 * @csspart editor-retry - Checks again.
 * @csspart node-state - Mark of a node: read only, saving or failed.
 * @cssprop --war-tree-view-indent - Indentation per level.
 * @cssprop --war-tree-view-row-height - Height of a row.
 * @cssprop --war-tree-view-max-height - Height at which a virtual tree scrolls.
 * @cssprop --war-tree-view-hover - Background of the hovered row.
 * @cssprop --war-tree-view-selected - Background of a selected row.
 * @cssprop --war-tree-view-match - Background of matched text.
 * @cssprop --war-tree-view-mixed-mark - Mark of a mixed box.
 * @fires {CustomEvent<WarTreeExpandedDetail>} war-expanded-change - Cancelable; a node is about to open or close.
 * @fires {CustomEvent<WarTreeSelectionDetail>} war-selection-change - The user changed the selection.
 * @fires {CustomEvent<WarTreeCheckDetail>} war-check-change - The user changed the checks.
 * @fires {CustomEvent<WarTreeActivateDetail>} war-activate - Cancelable; Enter or a click on a node. Canceling follows no link.
 * @fires {CustomEvent<{key: string, count: number}>} war-load - Children arrived.
 * @fires {CustomEvent<{key: string, error: unknown}>} war-load-error - Loading children failed.
 * @fires {CustomEvent<{query: string, matches: number}>} war-filter - The filter was applied.
 * @fires {CustomEvent<WarTreeMove>} war-node-move - Cancelable; a node is about to move.
 * @fires {CustomEvent<WarTreeEditStartDetail>} war-edit-start - Cancelable; an editor is about to open. Handlers are not awaited.
 * @fires {CustomEvent<WarTreeEditDetail>} war-edit-value-change - The text changed.
 * @fires {CustomEvent<WarTreeEditDetail>} war-edit-commit - A new name was written.
 * @fires {CustomEvent<WarTreeEditDetail>} war-edit-cancel - The edit was dropped.
 * @fires {CustomEvent<WarTreeEditDetail>} war-edit-end - Once for each edit, with its `reason`.
 * @fires {CustomEvent<object>} war-edit-refused - A node cannot be renamed.
 * @fires {CustomEvent<object>} war-validation-change - The validity or its message changed.
 * @fires {CustomEvent<object>} war-persist-error - `onEditPersist` failed.
 * @fires {CustomEvent<object>} war-new-node-cancel - A new node was dropped before being named.
 */
export class WarTreeView extends TreeViewEditing {
  static override styles = [WarElement.styles, treeViewStyles];
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override features = treeViewFeatures;

  readonly #internals: ElementInternals | undefined;
  #isFormDisabled = false;
  #hasFormValue = false;
  #hasKeptFocus = false;

  constructor() {
    super();
    this.#internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.#handleMarkup();
  }

  /** Loads the reader of a nested list once the element holds one. */
  #handleMarkup(): void {
    if (this.querySelector(':scope > ul, :scope > ol'))
      void this.need('markup');
  }

  // A parser may connect the element before it has read the list inside.
  override firstUpdated(): void {
    this.#handleMarkup();
  }

  override willUpdate(changed: Map<string, unknown>): void {
    this.data.formatter = this.labelFormatter;
    const dataChanged = this.data.sync(this);
    if (this.expandedKeys && (changed.has('expandedKeys') || dataChanged))
      this.data.setExpandedKeys(this.expandedKeys);
    if (!this.hasUpdated && this.defaultSelectedKeys)
      this.ownSelection = new Set(this.defaultSelectedKeys.map(String));
    this.#hasKeptFocus = this.#hasRowFocus();
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    this.#syncFocus();
    this.#syncForm();
    if (
      this.visibleRows().length > PLAIN_ROWS &&
      !featureModule(this, 'virtual')
    )
      void this.need('virtual');
  }

  /**
   * Gives the focus where it was asked for, scrolling to it; or back to the
   * tree, without scrolling, when the focused row has just gone.
   */
  #syncFocus(): void {
    const asked = this.wantsFocus;
    this.wantsFocus = false;
    const lost =
      this.#hasKeptFocus &&
      !this.#hasRowFocus() &&
      this.restoreFocus !== 'none';
    if (!asked && !lost) return;
    const key = getCurrentKey(
      this,
      this.visibleRows(),
      this.focusedKey,
      this.selection,
    );
    const row = this.getRowElement(key);
    row?.focus({ preventScroll: true });
    if (asked) row?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  #hasRowFocus(): boolean {
    // The editor of a row is part of the row.
    return !!this.shadowRoot?.activeElement?.closest('.row');
  }

  formResetCallback(): void {
    this.ownSelection = new Set(this.defaultSelectedKeys?.map(String));
    this.getChecks()?.reset();
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#isFormDisabled = disabled;
    this.requestUpdate();
  }

  #syncForm(): void {
    // Reading every key costs time: only for a tree in a form.
    if (!this.name && !this.required && !this.#hasFormValue) return;
    this.#hasFormValue = !!this.name || this.required;
    const checks = this.getChecks();
    const keys = this.checkboxes
      ? (checks?.checkedKeys() ?? [])
      : [...this.selection];
    let value: FormData | null = null;
    if (this.name && !this.disabled && typeof FormData !== 'undefined') {
      value = new FormData();
      for (const key of keys) value.append(this.name, key);
    }
    setInternalsFormValue(this.#internals, value);
    const missing = this.required && !keys.length && !this.disabled;
    const anchor = this.renderRoot.querySelector<HTMLElement>('[part="tree"]');
    setInternalsValidity(
      this.#internals,
      missing ? { valueMissing: true } : {},
      missing ? this.message('treeView.required') : '',
      anchor ?? undefined,
    );
  }

  #renderRows(rows: readonly TreeViewRow[]) {
    const current = getCurrentKey(this, rows, this.focusedKey, this.selection);
    const context = {
      host: this,
      selection: this.selection,
      current,
      isFormDisabled: this.#isFormDisabled,
    };
    const draw = (row: TreeViewRow) => renderNodeRow(context, row);
    const virtual =
      rows.length > PLAIN_ROWS || this.virtual
        ? featureModule<VirtualModule>(this, 'virtual')
        : undefined;
    if (virtual)
      return virtual.renderRows(
        this,
        rows,
        rows.findIndex((row) => row.key === current),
        draw,
      );
    const shown = rows.slice(0, PLAIN_ROWS);
    return (
      (this.checkboxes && this.getChecks()?.renderGroups(shown, draw)) ||
      repeat(shown, (row) => row.key, draw)
    );
  }

  #handleRetry(): void {
    this.hasFeatureFailed = false;
    const wanted = {
      checkboxes: this.checkboxes,
      filter: this.filter,
      virtual: this.virtual,
      reorder: this.reorderable,
      move: this.moveMode,
      editing: this.editable,
    };
    for (const [name, isWanted] of Object.entries(wanted))
      if (isWanted)
        void loadFeature(this, name).then((module) => {
          if (!module) this.hasFeatureFailed = true;
          this.requestUpdate();
        });
    this.requestUpdate();
  }

  override render() {
    const rows = this.visibleRows();
    const empty = this.filter ? 'treeView.noMatches' : 'treeView.empty';
    return html`${
        this.hasFeatureFailed
          ? html`<div part="load-error" role="alert">
              ${this.message('treeView.featureError')}
              <button part="retry" type="button" @click=${this.#handleRetry}>
                ${this.message('treeView.retry')}
              </button>
            </div>`
          : nothing
      }
      ${getFeatureController<MoveFeature>(this, 'move')?.renderBar() ?? nothing}
      <div
        part="tree"
        role=${rows.length ? 'tree' : nothing}
        aria-label=${
          rows.length ? this.label || this.message('treeView.label') : nothing
        }
        aria-multiselectable=${
          rows.length &&
          (this.selectionMode === 'multiple' ||
            (this.checkboxes && (this.getChecks()?.isMultiple() ?? true)))
            ? 'true'
            : nothing
        }
        @click=${this.handleClick}
        @dblclick=${this.handleDoubleClick}
        @keydown=${this.handleKeydown}
        @focusin=${this.handleFocus}
      >
        ${this.#renderRows(rows)}
      </div>
      <slot hidden @slotchange=${this.#handleMarkup}></slot>
      ${rows.length ? nothing : html`<div part="empty">${this.message(empty)}</div>`}`;
  }
}

defineWarElement('tree-view', WarTreeView);

declare global {
  interface HTMLElementTagNameMap {
    'war-tree-view': WarTreeView;
  }
}
