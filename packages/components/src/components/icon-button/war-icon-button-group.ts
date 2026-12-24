import type { PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { WarIconButton } from './war-icon-button.js';
import { en as iconButtonEnglish } from '@warlockcode/warui-core/i18n/messages/icon-button';
import { registerMessages } from '../../base/messages.js';

import { getIconButtonGroupHost } from './icon-button-group-host.js';
import { ICON_BUTTON_GROUP_LAYOUT_STYLES } from './icon-button-group-styles-layout.js';
import { isDisabled, updated, layout, syncTabStops, onFocusIn, onKey, onSlot } from './icon-button-group-navigation.js';
import { render } from './icon-button-group-render.js';

export type { WarIconButtonItem } from './icon-button-group-types.js';

registerMessages('icon-button', 'en', iconButtonEnglish);

/**
 * Groups `war-icon-button`s: shared borders, orientation, a toolbar with roving focus,
 * overflow into a "more" menu and data-driven items.
 *
 * @tag war-icon-button-group
 * @slot - `war-icon-button` elements.
 * @fires war-item-click - A data-driven item was activated: `{ id }`.
 * @fires war-item-toggle - A data-driven toggle item changed: `{ id, active }`.
 * @fires war-overflow-change - The hidden set changed: `{ hidden: number }`.
 */
export class WarIconButtonGroup extends WarElement {
  static override properties = {
    orientation: { reflect: true },
    attached: { type: Boolean, reflect: true },
    toolbar: { type: Boolean, reflect: true },
    wrap: { type: Boolean, reflect: true },
    label: { reflect: true },
    overflow: { reflect: true },
    overflowLimit: { type: Number, attribute: 'overflow-limit' },
    items: { attribute: false },
    hiddenCount: { state: true },
    moreOpen: { state: true },
  };

  static override styles = [
    WarElement.styles,
    ICON_BUTTON_GROUP_LAYOUT_STYLES,
  ];

  declare orientation: 'horizontal' | 'vertical';

  declare attached: boolean;

  declare toolbar: boolean;

  declare wrap: boolean;

  declare label: string | undefined;

  declare overflow: 'menu' | undefined;

  declare overflowLimit: number | undefined;

  declare items:
    | readonly {
        id: string;
        label: string;
        icon?: string;
        toggle?: boolean;
        active?: boolean;
        disabled?: boolean;
        priority?: number;
      }[]
    | undefined;

  declare private hiddenCount: number;

  declare private moreOpen: boolean;

  private readonly i18n = new LocalizeController(this);

  private current: HTMLElement | undefined;

  private observer: ResizeObserver | undefined;

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.attached = false;
    this.toolbar = false;
    this.wrap = false;
    this.hiddenCount = 0;
    this.moreOpen = false;
  }

  /** Every button in the group: data-driven items first, then slotted ones. */
  get buttons(): WarIconButton[] {
    const own = Array.from(
      this.shadowRoot?.querySelectorAll<WarIconButton>('.item') ?? [],
    );
    const slotted = Array.from(
      this.querySelectorAll<WarIconButton>('war-icon-button'),
    ).filter((b) => b.closest('war-icon-button-group') === this);
    return [...own, ...slotted];
  }

  private isDisabled(b: WarIconButton): boolean { return isDisabled(getIconButtonGroupHost(this), b); }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.onKey);
    this.addEventListener('focusin', this.onFocusIn);
    if (typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => this.layout());
      this.observer.observe(this);
    }
    this.disposables.add(() => {
      this.removeEventListener('keydown', this.onKey);
      this.removeEventListener('focusin', this.onFocusIn);
      this.observer?.disconnect();
    });
  }

  protected override updated(changed: PropertyValues<this>): void { updated(getIconButtonGroupHost(this), changed); }

  /** Hides the lowest-priority buttons that do not fit (or exceed `overflow-limit`), keeping order. */
  layout(): void { layout(getIconButtonGroupHost(this)); }

  private syncTabStops(): void { syncTabStops(getIconButtonGroupHost(this)); }

  private readonly onFocusIn = (event: Event): void => onFocusIn(getIconButtonGroupHost(this), event);

  private readonly onKey = (event: KeyboardEvent): void => onKey(getIconButtonGroupHost(this), event);

  private readonly onSlot = (): void => onSlot(getIconButtonGroupHost(this));

  protected override render() { return render(getIconButtonGroupHost(this)); }
}

// The group draws buttons from `items`, so it registers them itself: by name,
// which a bundler keeps when it drops side-effect imports.
defineWarElement('icon-button', WarIconButton);
defineWarElement('icon-button-group', WarIconButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'war-icon-button-group': WarIconButtonGroup;
  }
}
