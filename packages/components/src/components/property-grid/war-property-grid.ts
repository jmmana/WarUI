import { html, type PropertyValues } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/property-grid';
import { defineFeatures, featureModule } from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { PropertyGridOptions } from './property-grid-options.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import type * as Grid from './features/grid.js';
import { propertyGridStyles } from './property-grid-styles.js';
import type {
  WarPropertyDescriptorEntry,
  WarPropertyDescriptors,
  WarPropertyEditor,
  WarPropertyGridView,
} from './property-grid-types.js';
registerMessages('propertyGrid', 'en', en);
export type * from './property-grid-types.js';
/**
 * Two-column editor of the properties of an object. Spanish texts:
 * `@warlockcode/warui/locales/es`.
 * @tag war-property-grid
 * @cssprop --war-property-grid-row-height - Minimum height of a row.
 * @cssprop --war-property-grid-indent - Indentation of each nesting level.
 * @slot empty - Shown when there is nothing to edit.
 * @csspart toolbar - Search box and buttons.
 * @csspart search - Search box.
 * @csspart grid - The rows.
 * @csspart category - Heading row of a category.
 * @csspart row - One property row (also `changed`, `invalid`, `active`).
 * @csspart name - Name cell.
 * @csspart value - Value cell.
 * @csspart editor - The input of a property.
 * @csspart reset - Reset button of a changed property.
 * @csspart revert - Button that puts the original value back.
 * @csspart badge - Count of changed properties of a category.
 * @csspart reset-category - Button that resets a category.
 * @csspart error - Validation or loading message.
 * @csspart splitter - Handle that resizes the name column.
 * @csspart description - Panel that explains the active property.
 * @csspart status - Loading and empty messages.
 * @csspart retry - Retry button.
 * @csspart failures - List of the failing objects.
 * @csspart variant - Selector of a schema branch.
 * @fires {CustomEvent<{key: string, pinned: boolean}>} war-pin-change - A property was pinned or unpinned from its row menu.
 * @fires {CustomEvent<{url: string, path: string}>} war-help-link-click - Cancelable; a link of a help text was activated.
 * @fires {CustomEvent<{path: string, removed: string[]}>} war-content-sanitized - Something was taken out of HTML help.
 * @fires {CustomEvent<{size: number}>} war-description-panel-resize - The panel is being resized.
 * @fires {CustomEvent<{size: number}>} war-description-panel-resize-end - A resize ended.
 * @fires {CustomEvent<{collapsed: boolean}>} war-description-panel-collapsed-change - The panel was asked to close or open.
 * @fires {CustomEvent<{path: string}>} war-tooltip-open - The tooltip of an info button opened.
 * @fires {CustomEvent<{path: string}>} war-tooltip-close - It closed.
 * @fires {CustomEvent<{state: WarPropertySortState}>} war-state-restored - A saved view was applied.
 * @fires {CustomEvent<WarPropertyChangeDetail>} war-change - Cancelable; a value is about to change.
 * @fires {CustomEvent<{value: unknown, path: WarPropertyPath, key: string, oldValue: unknown, newValue: unknown, source: WarPropertyChangeSource, targets: object[], oldValues: unknown[]}>} war-value-change - A value changed; `value` is the new root (or the new `objects`).
 * @fires {CustomEvent<{key: string, editorName: string, source: 'explicit' | 'type'}>} war-editor-resolved - A row got its editor, or another one.
 * @fires {CustomEvent<{category: string}>} war-category-expanded - The user or `expandCategory` opened a category.
 * @fires {CustomEvent<{category: string}>} war-category-collapsed - A category was closed.
 * @fires {CustomEvent<{sortMode: WarPropertySortMode, oldMode: WarPropertySortModeName, newMode: WarPropertySortModeName, source: 'toolbar' | 'api', direction?: 'asc' | 'desc'}>} war-sort-mode-change - The order changed.
 * @fires {CustomEvent<{oldMode: WarPropertySortModeName, newMode: WarPropertySortModeName, source: 'toolbar' | 'api'}>} war-sort-mode-changing - Cancelable, from `setSortMode` and the toolbar.
 * @fires {CustomEvent<{shown: string[], hidden: string[]}>} war-visibility-change - Properties appeared or went away.
 * @fires {CustomEvent<{key: string}>} war-row-expanded - The user opened a nested row.
 * @fires {CustomEvent<{key: string}>} war-row-collapsed - The user closed it.
 * @fires {CustomEvent<WarPropertyOperationFailure>} war-history-operation-failed - `setValueAsync` refused a write.
 * @fires {CustomEvent<WarPropertyHistoryConflict>} war-history-conflict - An undo or redo would overwrite an outside change; cancelable.
 * @fires {CustomEvent<WarPropertyGuardRequest>} war-before-data-replace - `replaceData` is about to bind; cancelable.
 * @fires {CustomEvent<WarPropertySourceConflict>} war-conflict - `updateSource` found a property edited here and changed there too.
 * @fires {CustomEvent<WarPropertyCollectionChange>} war-collection-change - An item was added, removed, moved or replaced.
 * @fires {CustomEvent<{key: string, index: number, value: unknown}>} war-item-added - An item joined an array.
 * @fires {CustomEvent<{key: string, index: number, value: unknown}>} war-item-removed - An item left an array.
 * @fires {CustomEvent<{key: string, fromIndex: number, toIndex: number}>} war-item-moved - An item changed places.
 * @fires {CustomEvent<{category: string, target: string, paths: string[], skipped: string[]}>} war-category-reset - A category went back.
 * @fires {CustomEvent<{target: string, paths: string[], skipped: string[]}>} war-grid-reset - `resetAll` or the toolbar button put the grid back.
 * @fires {CustomEvent<{modifiedFilter: string}>} war-filter-change - The toolbar or `setModifiedFilter` turned the filter.
 * @fires {CustomEvent<{path: string, previousValue: unknown, value: unknown}>} war-property-revert - A property went back to its original value.
 * @fires {CustomEvent<{keys: string[]}>} war-property-reset - `reset`, `resetProperty`, `resetAll` or a reset button put values back.
 * @fires {CustomEvent<{key: string, valid: boolean, messages: string[]}>} war-validation-change - A value was checked.
 * @fires {CustomEvent<{descriptors: WarPropertyResolvedDescriptor[]}>} war-descriptors-resolved - With `inferDescriptors`, the rows changed.
 * @fires {CustomEvent<{diagnostics: WarPropertyDescriptorDiagnostic[]}>} war-descriptor-diagnostics - Mistakes were found in the descriptors.
 * @fires {CustomEvent<{applied: number[]}>} war-partial-apply - Some objects refused.
 * @fires {CustomEvent<{canUndo: boolean, canRedo: boolean, past: number, future: number, labels: string[], index: number, length: number, reason: WarPropertyHistoryReason}>} war-history-change - The undo steps changed.
 * @fires {CustomEvent<{entries: WarPropertyHistoryEntry[]}>} war-history-branch-discarded - A new edit dropped the redo steps, oldest first.
 * @fires {CustomEvent<{count: number, past: number, future: number}>} war-history-evicted - Steps over `history.limit` were dropped.
 * @fires {CustomEvent<{from: string, to: string}>} war-variant-change - A branch is picked.
 * @fires {CustomEvent<{error: unknown}>} war-descriptor-load-error - A provider failed.
 * @fires {CustomEvent<{selectedProperty: string}>} war-selection-change - The user focused another property.
 * @fires {CustomEvent<{paths: string[]}>} war-dirty-paths-change - The set of dirty paths changed.
 * @fires {CustomEvent<{path: string, nonDefault: boolean}>} war-non-default-change - A property left or reached its default.
 * @fires {CustomEvent<{paths: string[]}>} war-changes-accepted - `acceptChanges` took values as saved.
 * @fires {CustomEvent<{added: string[], removed: string[]}>} war-properties-change - `addProperty` or `removeProperty` changed the object.
 * @fires {CustomEvent<{error: unknown}>} war-sort-error - A comparator threw; its rows stay as declared.
 * @fires {CustomEvent<{keys: string[]}>} war-metadata-recomputed - Descriptor functions ran again.
 * @fires {CustomEvent<{paths: string[]}>} war-defaults-change - Computed defaults changed.
 * @fires {CustomEvent<{scope: string, paths: string[]}>} war-before-reset - Cancelable.
 * @fires {CustomEvent<{reset: string[], skipped: string[]}>} war-reset-result - A reset ended.
 * @fires {CustomEvent<{locale: string, oldLocale: string, newLocale: string}>} war-locale-change - `locale` changed.
 * @fires {CustomEvent<{nameWidth: number}>} war-name-width-change - The user resized the name column.
 * @fires {CustomEvent<{dirty: boolean}>} war-dirty-change - `isDirty` became true or false.
 */
export class WarPropertyGrid extends PropertyGridOptions {
  static readonly formAssociated = true;

  static override styles = [WarElement.styles, propertyGridStyles];
  static override features = defineFeatures({
    grid: {
      props: {
        value: undefined,
        defaultValue: undefined,
        objects: undefined,
        targets: undefined,
        store: undefined,
      },
      load: () => import('./features/grid.js'),
    },
    editors: { props: {}, load: () => import('./features/editors.js') },
    collections: { props: {}, load: () => import('./features/collections.js') },
    diagnostics: { props: {}, load: () => import('./features/diagnostics.js') },
    toolbar: {
      props: { toolbar: false },
      load: () => import('./features/toolbar.js'),
    },
  });

  static override properties = {
    value: { attribute: false, hasChanged: () => true },
    objects: { attribute: false },
    descriptors: { attribute: false },
    editors: { attribute: false },
    view: { type: String, reflect: true },
    search: { type: String },
    toolbar: { type: Boolean, reflect: true },
    density: { type: String, reflect: true },
    nameWidth: { type: Number, attribute: 'name-width' },
    hideDescription: { type: Boolean, attribute: 'hide-description' },
    updateStrategy: { type: String, attribute: 'update-strategy' },
    label: { type: String },
    name: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    hasFailed: { state: true },
    isFormDisabled: { state: true },
  };
  /** Several objects edited at once; when set, `value` is not used. */
  declare objects: readonly object[] | undefined;
  declare descriptors:
    WarPropertyDescriptors | readonly WarPropertyDescriptorEntry[] | undefined;
  /** Custom editors by the `type` name of a descriptor. */
  declare editors: Readonly<Record<string, WarPropertyEditor>> | undefined;
  declare view: WarPropertyGridView;
  /** Shows only the properties that match this text. */
  declare search: string;
  /** Shows the search box and the view, expand, undo and reset buttons. */
  declare toolbar: boolean;
  declare density: 'comfortable' | 'compact';
  /** Width of the name column, in percent. */
  declare nameWidth: number;
  declare hideDescription: boolean;
  /** `mutate` writes into the object; the default copies, as controlled does. */
  declare updateStrategy: 'copy' | 'copyOnWrite' | 'mutate';
  /** Accessible name of the grid. */
  declare label: string;
  declare name: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare protected isFormDisabled: boolean;
  // Optional call: DOM test environments without ElementInternals can still construct the class.
  readonly #internals = this.attachInternals?.();

  constructor() {
    super();
    this.value = undefined;
    this.objects = undefined;
    this.descriptors = undefined;
    this.editors = undefined;
    this.view = 'categorized';
    this.search = '';
    this.toolbar = false;
    this.density = 'comfortable';
    this.nameWidth = 40;
    this.hideDescription = false;
    this.updateStrategy = 'copy';
    this.label = '';
    this.name = '';
    this.disabled = false;
    this.readOnly = false;
    this.hasFailed = false;
    this.isFormDisabled = false;
  }
  /** Adds an editor by name; with `types`, only for those types. */
  registerEditor(
    name: string,
    editor: WarPropertyEditor,
    types?: readonly string[],
  ): void {
    this.editors = {
      ...this.editors,
      [name]: types ? Object.assign(editor.bind(null), { types }) : editor,
    };
  }
  /** True once a frozen or sealed object was bound: it is copied, never written. */
  get isFrozenAware(): boolean {
    return (
      featureModule<typeof Grid>(this, 'grid')?.isFrozenBound(this) ?? false
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  /** Form reset: every property goes back to the value the grid was given. */
  formResetCallback(): void {
    void this.reset();
  }

  formDisabledCallback(disabled: boolean): void {
    this.isFormDisabled = disabled;
  }

  /** The language of the grid: its `locale`, else the one of the page. */
  protected getLocale(): string {
    return (
      this.locale ||
      resolveLocale(WarUIConfig.get().locale, closestAttribute(this, 'lang'))
    );
  }

  /** Only with the grid code here, which every caller has checked. */
  protected createContext(): Grid.GridContext {
    const grid = featureModule<typeof Grid>(this, 'grid')!;
    return grid.createContext(this, this.#internals);
  }

  /** The objects edited at once. */
  #getList(): readonly object[] {
    return (this.targets?.length ? this.targets : this.objects) ?? [];
  }

  /** Submits the edited object (or objects) as JSON. */
  #updateFormValue(): void {
    const value = this.targets ?? this.objects ?? this.getValue();
    let text: string | null = null;
    try {
      if (value && !this.disabled && !this.isFormDisabled)
        text = JSON.stringify(value);
    } catch {
      text = null; // A circular object cannot be submitted.
    }
    setInternalsFormValue(this.#internals, text);
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.heldValue ??= this.defaultValue;
    // Asked here too, so that a failed download shows Retry.
    const given = 'value defaultValue objects targets store'
      .split(' ')
      .some((name) => changed.has(name));
    const needed =
      given && (this.store || this.getValue() || this.#getList().length);
    if (needed && !this.feature('grid')) void this.loadGrid();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.#updateFormValue();
    this.feature<typeof Grid>('grid')?.focusPendingRow(this);
  }
  override render() {
    const text = (key: string) =>
      this.showMessageKeys
        ? key
        : ((this.messages?.[key] as string) ??
          lookupMessage(key, this.getLocale()));
    if (!this.store && !this.getValue() && !this.#getList().length)
      return html`<slot name="empty"
        ><p part="status">${text('propertyGridEmpty')}</p></slot
      >`;
    if (this.feature('grid'))
      return this.renderFeature('grid', this.createContext());
    return this.hasFailed
      ? html`<div part="error" role="alert">
          ${text('propertyGridLoadError')}
          <button part="retry" type="button" @click=${() => this.loadGrid()}>
            ${text('propertyGridRetry')}
          </button>
        </div>`
      : html`<p part="status" role="status">${text('propertyGridLoading')}</p>`;
  }
}
defineWarElement('property-grid', WarPropertyGrid);
declare global {
  interface HTMLElementTagNameMap {
    'war-property-grid': WarPropertyGrid;
  }
}
