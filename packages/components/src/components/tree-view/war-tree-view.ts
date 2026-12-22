import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/tree-view';
import {
  defineFeatures,
  featureModule,
  getFeatureController,
  loadFeature,
} from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import type { TreeViewRow } from './tree-view-data.js';
import type {
  ChecksFeature,
  FilterFeature,
  TreeViewHost,
} from './tree-view-host.js';
import { TreeViewInteraction } from './tree-view-interaction.js';
import { getCurrentKey, renderNodeRow } from './tree-view-rows.js';
import { treeViewStyles } from './tree-view-styles.js';

registerMessages('treeView', 'en', en);

export type * from './tree-view-types.js';

/** Rows drawn while the virtual renderer is on its way. */
const PLAIN_ROWS = 500;

type VirtualModule = {
  renderRows: (
    host: TreeViewHost,
    rows: readonly TreeViewRow[],
    focused: number,
    draw: (row: TreeViewRow) => unknown,
  ) => unknown;
};

/**
 * A tree of nodes that open and close, following the WAI-ARIA tree pattern,
 * with selection, checkboxes, lazy loading, filtering, virtual rendering and
 * moving nodes. Data is `items` (nested, or flat with `parent-field`) or a
 * nested list in the light DOM. Slots `icon-{key}` and `label-{key}` replace
 * the icon or the label of one node. Spanish texts:
 * `@warlockcode/warui/locales/es`.
 * @tag war-tree-view
 *
 * @csspart tree - The `tree` and scroll container.
 * @csspart node - One row (also `selected`, `disabled`).
 * @csspart expander - Arrow that opens and closes.
 * @csspart checkbox - Check box of a node.
 * @csspart icon - Icon of a node.
 * @csspart label - Label (also `link`).
 * @csspart match - Matched text while filtering.
 * @csspart status - Loading text of a node.
 * @csspart error - Load error of a node.
 * @csspart retry - Retry button.
 * @csspart empty - Message of a tree with nothing to show.
 * @cssprop --war-tree-view-indent - Indentation per level.
 * @cssprop --war-tree-view-row-height - Height of a row.
 * @cssprop --war-tree-view-max-height - Height at which a virtual tree scrolls.
 * @cssprop --war-tree-view-hover - Background of the hovered row.
 * @cssprop --war-tree-view-selected - Background of a selected row.
 * @cssprop --war-tree-view-match - Background of matched text.
 * @fires {CustomEvent<WarTreeExpandedDetail>} war-expanded-change - Cancelable; a node is about to open or close.
 * @fires {CustomEvent<WarTreeSelectionDetail>} war-selection-change - The user changed the selection.
 * @fires {CustomEvent<WarTreeCheckDetail>} war-check-change - The user changed the checks.
 * @fires {CustomEvent<WarTreeActivateDetail>} war-activate - Cancelable; Enter or a click on a node. Canceling follows no link.
 * @fires {CustomEvent<{key: string, count: number}>} war-load - Children arrived.
 * @fires {CustomEvent<{key: string, error: unknown}>} war-load-error - Loading children failed.
 * @fires {CustomEvent<{query: string, matches: number}>} war-filter - The filter was applied.
 * @fires {CustomEvent<WarTreeMove>} war-node-move - Cancelable; a node is about to move.
 */
export class WarTreeView extends TreeViewInteraction {
  static override styles = [WarElement.styles, treeViewStyles];
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override features = defineFeatures({
    checkboxes: {
      props: {
        checkboxes: false,
        checkedKeys: undefined,
        defaultCheckedKeys: undefined,
      },
      load: () => import('./features/checkboxes.js'),
    },
    filter: {
      props: { filter: '' },
      load: () => import('./features/filter.js'),
    },
    virtual: {
      props: { virtual: false },
      load: () => import('./features/virtual.js'),
    },
    reorder: {
      props: { reorderable: false },
      load: () => import('./features/reorder.js'),
    },
    markup: { props: {}, load: () => import('./features/markup.js') },
  });

  readonly #internals: ElementInternals | undefined;
  readonly #live = new LiveRegionController(this);
  #isFormDisabled = false;
  #hasFormValue = false;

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
    if (this.querySelector(':scope > ul, :scope > ol'))
      void this.need('markup');
  }

  override message(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    return lookupMessage(key, locale).replace(
      /\{(\w+)\}/g,
      (all, name: string) => String(values[name] ?? all),
    );
  }

  override announce(text: string): void {
    this.#live.announce(text);
  }

  override willUpdate(changed: Map<string, unknown>): void {
    const dataChanged = this.data.sync(this);
    if (this.expandedKeys && (changed.has('expandedKeys') || dataChanged))
      this.data.setExpandedKeys(this.expandedKeys);
    if (!this.hasUpdated && this.defaultSelectedKeys)
      this.ownSelection = new Set(this.defaultSelectedKeys.map(String));
    // Keep the focus inside the tree when the focused row is about to go.
    if (this.renderRoot?.querySelector?.('.row:focus')) this.wantsFocus = true;
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    if (this.wantsFocus) {
      this.wantsFocus = false;
      const row = this.getRowElement(this.focusedKey);
      row?.focus({ preventScroll: false });
      row?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
    this.#syncForm();
    if (
      this.visibleRows().length > PLAIN_ROWS &&
      !featureModule(this, 'virtual')
    )
      void this.need('virtual');
  }

  formResetCallback(): void {
    this.ownSelection = new Set(this.defaultSelectedKeys?.map(String));
    getFeatureController<ChecksFeature>(this, 'checkboxes')?.reset();
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#isFormDisabled = disabled;
    this.requestUpdate();
  }

  #syncForm(): void {
    // Reading every checked key costs time: only for a tree that is in a form.
    if (!this.name && !this.required && !this.#hasFormValue) return;
    this.#hasFormValue = !!this.name || this.required;
    const checks = getFeatureController<ChecksFeature>(this, 'checkboxes');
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
        this as TreeViewHost,
        rows,
        rows.findIndex((row) => row.key === current),
        draw,
      );
    return repeat(rows.slice(0, PLAIN_ROWS), (row) => row.key, draw);
  }

  #handleRetry(): void {
    this.hasFeatureFailed = false;
    for (const name of ['checkboxes', 'filter', 'virtual', 'reorder'] as const)
      if (this[name === 'reorder' ? 'reorderable' : name])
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
      <div
        part="tree"
        role=${rows.length ? 'tree' : nothing}
        aria-label=${
          rows.length ? this.label || this.message('treeView.label') : nothing
        }
        aria-multiselectable=${
          rows.length && (this.selectionMode === 'multiple' || this.checkboxes)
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
      ${rows.length ? nothing : html`<div part="empty">${this.message(empty)}</div>`}`;
  }
}

defineWarElement('tree-view', WarTreeView);

declare global {
  interface HTMLElementTagNameMap {
    'war-tree-view': WarTreeView;
  }
}
