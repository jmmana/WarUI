import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { WarElement } from '../../base/war-element.js';
import { defineWarElement } from '../../base/registration.js';
import { RovingTabindexController } from '../../controllers/roving-tabindex.js';
import { WarCheckbox } from './war-checkbox.js';

/**
 * Fieldset-style grouping of checkboxes with legend, shared state
 * and roving tabindex between the checkboxes.
 * @tag war-checkbox-group
 * @attr {string} name - Prefix used for descendant field names.
 * @attr {string} legend - Group caption.
 * @attr {boolean} disabled - Disable all descendant checkboxes.
 * @attr {boolean} required - Require at least one checked box.
 * @attr {'horizontal'|'vertical'} orientation - Layout direction.
 * @slot - war-checkbox children.
 * @fires {CustomEvent<{values:string[]}>} war-change - Fires when any child changes.
 * @csspart group - Fieldset-like wrapper.
 * @csspart legend - Legend text.
 */
export class WarCheckboxGroup extends WarElement {
  static override properties = {
    name: { reflect: true },
    legend: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    orientation: { reflect: true },
    _values: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      [part='group'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.375rem);
        border: none;
        margin: 0;
        padding: 0;
        min-inline-size: 0;
      }
      :host([orientation='horizontal']) [part='group'] {
        flex-direction: row;
        flex-wrap: wrap;
        gap: var(--war-space-md, 1rem);
      }
      [part='legend'] {
        font: inherit;
        font-weight: var(--war-font-weight-semibold, 600);
        padding-block-end: var(--war-space-xs, 0.375rem);
      }
      [part='legend']:empty {
        display: none;
      }
      ::slotted(war-checkbox) {
        flex: none;
      }
    `,
  ];

  declare name: string;
  declare legend: string;
  declare disabled: boolean;
  declare required: boolean;
  declare orientation: 'horizontal' | 'vertical';
  declare private _values: string[];

  private readonly roving = new RovingTabindexController(this, {
    items: () => this.checkboxes(),
    orientation: 'vertical',
  });

  #childObserver?: MutationObserver;

  constructor() {
    super();
    this.name = '';
    this.legend = '';
    this.disabled = false;
    this.required = false;
    this.orientation = 'vertical';
    this._values = [];
  }

  /** Returns the light-DOM child checkboxes (WarCheckbox or any subclass). */
  checkboxes(): WarCheckbox[] {
    return [...this.children].filter(
      (child): child is WarCheckbox => child instanceof WarCheckbox,
    );
  }

  /** Returns the checked values of all children. */
  get values(): readonly string[] {
    return this.checkboxes().filter((box) => box.checked).map((box) => box.value);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has('disabled') || changed.has('name')) {
      this.#applyGroupState();
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-change', this.#handleChildChangeSync);
    this.#childObserver = new MutationObserver(() => {
      this.#applyGroupState();
      this.requestUpdate();
    });
    this.#childObserver.observe(this, { childList: true, subtree: false });
    this.#applyGroupState();
  }

  override disconnectedCallback(): void {
    this.removeEventListener('war-change', this.#handleChildChangeSync);
    this.#childObserver?.disconnect();
    this.#childObserver = undefined;
    super.disconnectedCallback();
  }

  #applyGroupState(): void {
    for (const box of this.checkboxes()) {
      if (this.disabled) box.disabled = true;
      if (this.name) box.name = this.name;
    }
  }

  #handleChildChangeSync = (): void => {
    void this.#handleChildChange();
  };

  #handleChildChange = async (): Promise<void> => {
    // Wait for the child to finish applying its new checked state before
    // reading values so group-change reflects the post-toggle state.
    await Promise.resolve();
    this._values = [...this.values];
    this.emit('group-change', { values: this._values });
  };

  override render() {
    return html`
      <fieldset
        part="group"
        role="group"
        aria-labelledby=${ifDefined(this.legend ? 'legend' : undefined)}
        ?disabled=${this.disabled}
      >
        ${this.legend
          ? html`<legend part="legend" id="legend">${this.legend}</legend>`
          : ''}
        <slot @slotchange=${this.#handleSlotChange}></slot>
      </fieldset>
    `;
  }

  #handleSlotChange = (): void => {
    this.#applyGroupState();
  };
}

defineWarElement('checkbox-group', WarCheckboxGroup);
