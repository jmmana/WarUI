import { html, type PropertyValues } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/property-grid';
import { defineFeatures, featureModule } from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { PropertyGridApi } from './property-grid-api.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import type * as Grid from './features/grid.js';
import { propertyGridStyles } from './property-grid-styles.js';
import type {
  ChangeRecord,
  WarPropertyBindingMode,
  WarPropertyDescriptors,
  WarPropertyDiscovery,
  WarPropertyEditor,
  WarPropertyGridView,
  WarPropertyPath,
} from './property-grid-types.js';

registerMessages('propertyGrid', 'en', en);

export type * from './property-grid-types.js';

/**
 * Two-column editor of the properties of an object, as in design tools and
 * IDEs. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-property-grid
 *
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
 * @csspart error - Validation or loading message.
 * @csspart splitter - Handle that resizes the name column.
 * @csspart description - Panel that explains the active property.
 * @csspart status - Loading and empty messages.
 * @csspart retry - Retry button.
 * @fires {CustomEvent<WarPropertyChangeDetail>} war-change - Cancelable; a value is about to change.
 * @fires {CustomEvent<{value: unknown, path: WarPropertyPath}>} war-value-change - A value changed; `value` is the new root (or the new `objects`).
 * @fires {CustomEvent<{nameWidth: number}>} war-name-width-change - The user resized the name column.
 */
export class WarPropertyGrid extends PropertyGridApi {
  static readonly formAssociated = true;

  static override styles = [WarElement.styles, propertyGridStyles];

  static override features = defineFeatures({
    grid: {
      props: { value: undefined, defaultValue: undefined, objects: undefined },
      load: () => import('./features/grid.js'),
    },
    editors: { props: {}, load: () => import('./features/editors.js') },
    collections: { props: {}, load: () => import('./features/collections.js') },
    toolbar: {
      props: { toolbar: false },
      load: () => import('./features/toolbar.js'),
    },
  });

  static override properties = {
    value: { attribute: false, hasChanged: () => true },
    defaultValue: { attribute: false },
    onValueChange: { attribute: false },
    onPropertyChange: { attribute: false },
    controlled: { type: Boolean },
    bindingMode: { type: String, attribute: 'binding-mode' },
    pathSyntax: { type: String, attribute: 'path-syntax' },
    discovery: { attribute: false },
    writeVia: { type: String, attribute: 'write-via' },
    emitMode: { type: String, attribute: 'emit-mode' },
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

  /**
   * The object to edit when the grid keeps its own copy (uncontrolled). Read
   * once: later changes do not reset the grid.
   */
  declare defaultValue: object | undefined;
  /**
   * Receives the next root value (or an updater, see `emitMode`) and the
   * change record. With `value`, it makes the grid controlled.
   * @ignore
   */
  declare onValueChange:
    ((value: never, record: ChangeRecord) => void) | undefined;
  /**
   * Receives each change record, before `onValueChange`.
   * @ignore
   */
  declare onPropertyChange: ((record: ChangeRecord) => void) | undefined;
  /**
   * The host owns `value`: the grid only proposes changes, in
   * `war-value-change`, and shows what `value` holds.
   */
  declare controlled: boolean;
  declare bindingMode: WarPropertyBindingMode;
  /** How text paths are read: `a.b[0]` or the JSON Pointer `/a/b/0`. */
  declare pathSyntax: 'dot' | 'jsonPointer';
  /** Which keys become rows. */
  declare discovery: WarPropertyDiscovery | undefined;
  /** `defineProperty` writes data properties without calling inherited setters. */
  declare writeVia: 'setter' | 'defineProperty';
  /** What `onValueChange` receives: the next value or `(previous) => next`. */
  declare emitMode: 'value' | 'updater';
  /** Several objects edited at once; when set, `value` is not used. */
  declare objects: readonly object[] | undefined;
  declare descriptors: WarPropertyDescriptors | undefined;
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
  /**
   * `copyOnWrite` (or `copy`, the default) leaves the given object untouched;
   * `mutate` writes into it. A controlled grid always copies.
   */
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
    this.defaultValue = undefined;
    this.controlled = false;
    this.bindingMode = 'twoWay';
    this.pathSyntax = 'dot';
    this.writeVia = 'setter';
    this.emitMode = 'value';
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

  /** What the lazy code needs from the element. */
  protected createContext(): Grid.GridContext {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    return {
      host: this,
      locale,
      text: (key, values) => lookupMessage(key, locale, values),
      isRtl: () => this.direction === 'rtl',
      isDisabled: this.disabled || this.isFormDisabled,
      emit: (name, detail, options) => this.emit(name, detail, options),
      setInvalid: (message) =>
        setInternalsValidity(
          this.#internals,
          message ? { customError: true } : {},
          message,
        ),
    };
  }

  /** Submits the edited object (or objects) as JSON. */
  #updateFormValue(): void {
    const value = this.objects ?? this.getValue();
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
    const given = ['value', 'defaultValue', 'objects'].some((name) =>
      changed.has(name),
    );
    const needed = given && (this.getValue() || this.objects?.length);
    if (needed && !this.feature('grid')) void this.loadGrid();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.#updateFormValue();
    this.feature<typeof Grid>('grid')?.focusPendingRow(this);
  }

  override render() {
    if (!this.getValue() && !this.objects?.length)
      return html`<slot name="empty"
        ><p part="status">
          ${this.createContext().text('propertyGridEmpty')}
        </p></slot
      >`;
    if (this.feature('grid'))
      return this.renderFeature('grid', this.createContext());
    const { text } = this.createContext();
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
