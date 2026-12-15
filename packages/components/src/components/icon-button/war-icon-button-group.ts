import { css, html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarIconButton } from './war-icon-button.js';
import { en as iconButtonEnglish } from '@warlockcode/warui-core/i18n/messages/icon-button';
import { registerMessages } from '../../base/messages.js';

registerMessages('icon-button', 'en', iconButtonEnglish);

/** One data-driven button of `war-icon-button-group`. */
export interface WarIconButtonItem {
  id: string;
  label: string;
  icon?: string;
  toggle?: boolean;
  active?: boolean;
  disabled?: boolean;
  /** Higher stays visible longer when the group overflows. */
  priority?: number;
}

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
    css`
      :host {
        display: inline-flex;
        position: relative;
        max-inline-size: 100%;
      }
      [part='items'] {
        display: inline-flex;
        flex-direction: inherit;
        gap: var(--war-space-xs);
      }
      :host([orientation='vertical']),
      :host([orientation='vertical']) [part='items'] {
        flex-direction: column;
      }
      :host([attached]),
      :host([attached]) [part='items'] {
        gap: 0;
      }
      :host([attached]:not([orientation='vertical']))
        ::slotted(:not(:first-child)),
      :host([attached]:not([orientation='vertical'])) .item:not(:first-child) {
        margin-inline-start: calc(-1 * var(--war-border-width));
        --war-icon-button-radius: 0;
      }
      :host([attached][orientation='vertical']) ::slotted(:not(:first-child)),
      :host([attached][orientation='vertical']) .item:not(:first-child) {
        margin-block-start: calc(-1 * var(--war-border-width));
        --war-icon-button-radius: 0;
      }
      [hidden] {
        display: none !important;
      }
      [part='menu'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-end: 0;
        z-index: 10;
        display: grid;
        min-inline-size: 8rem;
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid
          var(--war-color-outline, currentColor);
        border-radius: var(--war-radius-md);
      }
      [part='menu'] button {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: var(--war-space-xs) var(--war-space-sm);
        text-align: start;
        cursor: pointer;
      }
    `,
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

  private isDisabled(b: WarIconButton): boolean {
    return b.disabled || b.hasAttribute('hidden');
  }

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

  protected override updated(changed: PropertyValues<this>): void {
    if (!this.hasAttribute('role') || changed.has('toolbar'))
      this.setAttribute('role', this.toolbar ? 'toolbar' : 'group');
    if (changed.has('label')) {
      if (this.label) this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
    }
    if (this.toolbar)
      this.setAttribute('aria-orientation', this.orientation ?? 'horizontal');
    else this.removeAttribute('aria-orientation');
    this.layout();
    this.syncTabStops();
  }

  /** Hides the lowest-priority buttons that do not fit (or exceed `overflow-limit`), keeping order. */
  layout(): void {
    const all = this.buttons;
    for (const b of all) b.removeAttribute('data-overflow');
    let visible = all.length;
    const limit = Number(this.overflowLimit);
    if (this.overflow === 'menu') {
      if (Number.isFinite(limit) && limit >= 0)
        visible = Math.min(limit, all.length);
      else if (this.clientWidth > 0) {
        const room = this.clientWidth - 40;
        let used = 0;
        visible = 0;
        for (const b of all) {
          used += b.offsetWidth;
          if (used > room && visible > 0) break;
          visible++;
        }
        if (visible === all.length && used <= this.clientWidth)
          visible = all.length;
      }
    }
    const keep = new Set(
      all
        .map((b, i) => ({ b, i, p: Number(b.getAttribute('priority')) || 0 }))
        .sort((x, y) => y.p - x.p || x.i - y.i)
        .slice(0, visible)
        .map((x) => x.b),
    );
    let hidden = 0;
    for (const b of all)
      if (!keep.has(b)) {
        b.setAttribute('data-overflow', '');
        hidden++;
      }
    for (const b of all)
      b.toggleAttribute('hidden', b.hasAttribute('data-overflow'));
    if (hidden !== this.hiddenCount) {
      this.hiddenCount = hidden;
      this.emit('overflow-change', { hidden });
    }
  }

  private syncTabStops(): void {
    if (!this.toolbar) {
      for (const b of this.buttons) b.removeAttribute('tab-stop');
      return;
    }
    const usable = this.buttons.filter((b) => !this.isDisabled(b));
    const stop =
      this.current && usable.includes(this.current as WarIconButton)
        ? this.current
        : usable[0];
    for (const b of this.buttons)
      b.setAttribute('tab-stop', b === stop ? 'auto' : 'none');
  }

  private readonly onFocusIn = (event: Event): void => {
    const target = (event.target as HTMLElement).closest?.('war-icon-button');
    if (
      this.toolbar &&
      target &&
      this.buttons.includes(target as WarIconButton)
    ) {
      this.current = target as HTMLElement;
      this.syncTabStops();
    }
  };

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.moreOpen) {
      this.moreOpen = false;
      return;
    }
    if (!this.toolbar) return;
    const usable = this.buttons.filter((b) => !this.isDisabled(b));
    const at = usable.findIndex(
      (b) => b === (event.target as HTMLElement).closest('war-icon-button'),
    );
    if (at < 0) return;
    const vertical = this.orientation === 'vertical';
    let rtl = false;
    try {
      rtl = this.matches(':dir(rtl)');
    } catch {
      rtl = this.closest('[dir]')?.getAttribute('dir') === 'rtl';
    }
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    let to = at;
    if (event.key === next) to = at + 1;
    else if (event.key === prev) to = at - 1;
    else if (event.key === 'Home') to = 0;
    else if (event.key === 'End') to = usable.length - 1;
    else return;
    if (to >= usable.length) to = this.wrap ? 0 : usable.length - 1;
    if (to < 0) to = this.wrap ? usable.length - 1 : 0;
    event.preventDefault();
    const target = usable[to]!;
    this.current = target;
    this.syncTabStops();
    target.focus();
  };

  private readonly onSlot = (): void => {
    this.layout();
    this.syncTabStops();
  };

  protected override render() {
    const items = this.items ?? [];
    const hiddenButtons = this.buttons.filter((b) =>
      b.hasAttribute('data-overflow'),
    );
    return html`<span part="items"
        >${repeat(
          items,
          (i) => i.id,
          (i) =>
            html`<war-icon-button
              class="item"
              .label=${i.label}
              .icon=${i.icon ?? ''}
              ?toggle=${i.toggle}
              .active=${i.active ?? false}
              ?disabled=${i.disabled}
              priority=${i.priority ?? 0}
              @war-icon-button-click=${() => this.emit('item-click', { id: i.id })}
              @war-icon-button-toggle=${(e: Event) =>
                this.emit('item-toggle', {
                  id: i.id,
                  active: (e as CustomEvent<{ active: boolean }>).detail.active,
                })}
            ></war-icon-button>`,
        )}<slot @slotchange=${this.onSlot}></slot></span
      >${
        this.overflow === 'menu' && this.hiddenCount > 0
          ? html`<war-icon-button
              part="more"
              icon="menu"
              .label=${this.i18n.message('iconButtonMore')}
              aria-haspopup="menu"
              aria-expanded=${String(this.moreOpen)}
              @war-icon-button-click=${() => (this.moreOpen = !this.moreOpen)}
            ></war-icon-button>`
          : nothing
      }${
        this.moreOpen
          ? html`<div part="menu" role="menu">
              ${hiddenButtons.map(
                (b) =>
                  html`<button
                    type="button"
                    role="menuitem"
                    ?disabled=${b.disabled}
                    @click=${() => {
                      this.moreOpen = false;
                      b.click();
                    }}
                  >
                    ${b.label}
                  </button>`,
              )}
            </div>`
          : nothing
      }`;
  }
}

defineWarElement('icon-button-group', WarIconButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'war-icon-button-group': WarIconButtonGroup;
  }
}
