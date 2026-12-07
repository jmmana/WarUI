import { css, html, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  buildToggleGroupSummary,
  clearGroupSelection,
  getSelectedValues,
  setGroupValue,
  setGroupValues,
  toggleValue,
  type WarGroupChangeDetail,
  type WarToggleGroupSource,
  type WarToggleGroupSummary,
} from './toggle-group-helpers.js';
import type {
  WarToggleButton,
  WarToggleChangeDetail,
} from './war-toggle-button.js';

/**
 * Coordinates `war-toggle-button` children: exclusive or multiple selection, attached layout,
 * orientation, equal widths and group-wide disabled/read-only.
 *
 * @tag war-toggle-group
 * @slot - `war-toggle-button` elements.
 * @fires war-group-change - Selection changed: `{ value, values, pressedCount, totalCount, source }`.
 * @attr {boolean} exclusive - Only one button can be pressed.
 * @attr {boolean} allow-empty - With `false`, an exclusive group keeps one button pressed.
 * @attr {boolean} attached - Seamless segmented layout.
 * @attr {string} orientation - `horizontal` or `vertical`.
 * @attr {boolean} equal-width - Equal width for every button.
 * @attr {boolean} disabled - Disables every button.
 * @attr {boolean} read-only - Locks every button.
 * @attr {string} label - Accessible name of the group.
 */
export class WarToggleGroup extends WarElement {
  static override properties = {
    exclusive: { type: Boolean, reflect: true },
    allowEmpty: {
      attribute: 'allow-empty',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? null : 'false'),
      },
    },
    attached: { type: Boolean, reflect: true },
    orientation: { reflect: true },
    equalWidth: { type: Boolean, attribute: 'equal-width', reflect: true },
    wrap: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    label: { reflect: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: inline-flex;
        flex-direction: row;
        gap: var(--war-space-xs);
        max-inline-size: 100%;
      }
      :host([wrap]) {
        flex-wrap: wrap;
        row-gap: var(--war-space-xs);
      }
      :host([orientation='vertical']) {
        flex-direction: column;
      }
      :host([equal-width]) {
        display: flex;
      }
      :host([equal-width]) ::slotted(*) {
        flex: 1 1 0;
        min-inline-size: 0;
        --war-toggle-button-inline-size: 100%;
      }
      :host([attached]) {
        gap: 0;
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(*:not(:first-child)) {
        margin-inline-start: calc(-1 * var(--war-border-width));
        --war-toggle-button-radius: 0;
      }
      :host([attached][orientation='vertical']) ::slotted(*:not(:first-child)) {
        margin-block-start: calc(-1 * var(--war-border-width));
        --war-toggle-button-radius: 0;
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(*:first-child:not(:last-child)) {
        --war-toggle-button-radius: var(--war-radius-md) 0 0
          var(--war-radius-md);
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(*:last-child:not(:first-child)) {
        --war-toggle-button-radius: 0 var(--war-radius-md) var(--war-radius-md)
          0;
      }
      :host([attached][orientation='vertical'])
        ::slotted(*:first-child:not(:last-child)) {
        --war-toggle-button-radius: var(--war-radius-md) var(--war-radius-md) 0
          0;
      }
      :host([attached][orientation='vertical'])
        ::slotted(*:last-child:not(:first-child)) {
        --war-toggle-button-radius: 0 0 var(--war-radius-md)
          var(--war-radius-md);
      }
    `,
  ];

  declare exclusive: boolean;
  declare allowEmpty: boolean;
  declare attached: boolean;
  declare orientation: 'horizontal' | 'vertical';
  declare equalWidth: boolean;
  declare wrap: boolean;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare label: string | undefined;

  private syncing = false;
  private readonly lockedBy = new WeakSet<WarToggleButton>();

  constructor() {
    super();
    this.exclusive = false;
    this.allowEmpty = true;
    this.attached = false;
    this.orientation = 'horizontal';
    this.equalWidth = false;
    this.wrap = false;
    this.disabled = false;
    this.readOnly = false;
  }

  /** Current members in DOM order; buttons added or removed later are picked up automatically. */
  get buttons(): WarToggleButton[] {
    return Array.from(
      this.querySelectorAll<WarToggleButton>('war-toggle-button'),
    ).filter((b) => b.closest('war-toggle-group') === this);
  }

  getSelectedValues(): string[] {
    return getSelectedValues(this.buttons);
  }

  summary(): WarToggleGroupSummary {
    return buildToggleGroupSummary(this.buttons, this.exclusive);
  }

  setGroupValue(value: string | undefined): void {
    this.run('api', () => setGroupValue(this.buttons, value));
  }

  setGroupValues(values: readonly string[]): void {
    const list = this.exclusive ? values.slice(0, 1) : values;
    this.run('api', () => setGroupValues(this.buttons, list));
  }

  /** Unpresses every button; returns false when `allow-empty` is false. */
  clearGroupSelection(): boolean {
    if (!this.allowEmpty && this.exclusive) return false;
    this.run('api', () => clearGroupSelection(this.buttons));
    return true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-input', this.onInput);
    this.addEventListener('war-change', this.onChange);
    this.disposables.add(() => {
      this.removeEventListener('war-input', this.onInput);
      this.removeEventListener('war-change', this.onChange);
    });
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'group');
    if (changed.has('label')) {
      if (this.label) this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
    }
    if (changed.has('disabled') || changed.has('readOnly')) this.propagate();
    if (changed.has('exclusive')) this.normalise();
  }

  private propagate(): void {
    for (const b of this.buttons) {
      if (this.disabled) {
        if (!b.disabled) {
          b.disabled = true;
          this.lockedBy.add(b);
        }
      } else if (this.lockedBy.has(b)) {
        b.disabled = false;
        this.lockedBy.delete(b);
      }
      b.readOnly = this.readOnly || b.readOnly;
    }
  }

  /** Keeps a single pressed button (the first) when a multi group becomes exclusive. */
  private normalise(): void {
    if (!this.exclusive) return;
    const pressed = this.buttons.filter((b) => b.pressed);
    if (pressed.length < 2) return;
    this.syncing = true;
    try {
      for (const b of pressed.slice(1)) b.setPressed(false);
    } finally {
      this.syncing = false;
    }
  }

  private readonly onSlotChange = (): void => {
    this.propagate();
    this.normalise();
  };

  private readonly onInput = (event: Event): void => {
    const target = event.target as WarToggleButton;
    if (target.tagName !== 'WAR-TOGGLE-BUTTON') return;
    const { pressed } = (event as CustomEvent<WarToggleChangeDetail>).detail;
    if (this.exclusive && !this.allowEmpty && !pressed) event.preventDefault();
  };

  private readonly onChange = (event: Event): void => {
    if (this.syncing) return;
    const target = event.target as WarToggleButton;
    if (target.tagName !== 'WAR-TOGGLE-BUTTON') return;
    const detail = (event as CustomEvent<WarToggleChangeDetail>).detail;
    if (
      this.exclusive &&
      !this.allowEmpty &&
      !detail.pressed &&
      detail.source !== 'programmatic'
    ) {
      event.preventDefault();
      return;
    }
    const members = this.buttons;
    if (this.exclusive && detail.pressed) {
      this.syncing = true;
      try {
        for (const b of members)
          if (b !== target && b.pressed) b.setPressed(false);
      } finally {
        this.syncing = false;
      }
    }
    const values = members
      .filter((b) => (b === target ? detail.pressed : b.pressed))
      .map(toggleValue);
    this.announce(
      values,
      members.length,
      detail.source === 'programmatic' ? 'programmatic' : 'user',
    );
  };

  /** Runs a batch of programmatic changes and emits one group event. */
  private run(source: WarToggleGroupSource, change: () => void): void {
    this.syncing = true;
    try {
      change();
    } finally {
      this.syncing = false;
    }
    this.announce(this.getSelectedValues(), this.buttons.length, source);
  }

  private announce(
    values: string[],
    total: number,
    source: WarToggleGroupSource,
  ): void {
    this.emit<WarGroupChangeDetail>('group-change', {
      value: values[0],
      values,
      pressedCount: values.length,
      totalCount: total,
      source,
    });
  }

  protected override render() {
    return html`<slot @slotchange=${this.onSlotChange}></slot>`;
  }
}

defineWarElement('toggle-group', WarToggleGroup);

declare global {
  interface HTMLElementTagNameMap {
    'war-toggle-group': WarToggleGroup;
  }
}
