import { type Placement } from '@floating-ui/dom';
import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { FocusRestoreController } from '../controllers/focus-restore.js';
import { FocusTrapController } from '../controllers/focus-trap.js';
import {
  OverlayController,
  type OverlayOptions,
} from '../controllers/overlay/overlay-controller.js';
import { lockScroll } from '../controllers/overlay/scroll-lock.js';

export type PresentationMode = 'modal' | 'inline' | 'popover';

export interface CommandPaletteItem {
  id: string;
  label: string;
}

/** An element, a CSS selector, or a callback that returns the anchor element. */
export type PaletteAnchor =
  | HTMLElement
  | string
  | (() => HTMLElement | null | undefined)
  | null
  | undefined;

const ANCHOR_ATTRIBUTES = [
  'role',
  'aria-haspopup',
  'aria-expanded',
  'aria-controls',
  'aria-activedescendant',
] as const;

/** Boolean attribute that defaults to true and is switched off with ="false". */
const flag = {
  converter: {
    fromAttribute: (value: string | null) => value !== null && value !== 'false',
  },
};

let nextId = 0;

function setOrRemove(
  element: HTMLElement,
  name: string,
  value: string | undefined,
): void {
  if (value === undefined) element.removeAttribute(name);
  else element.setAttribute(name, value);
}

/**
 * Command palette presentation modes: modal (default), inline and popover.
 * Renders into light DOM so ARIA references to an external anchor resolve.
 *
 * Open state is uncontrolled unless the `open` property or attribute is set by
 * the consumer. In controlled mode the component only emits `war-open-change`
 * and waits for the consumer to update `open`.
 */
export class WarCommandPalette extends LitElement {
  static override properties = {
    mode: { type: String },
    open: { type: Boolean, noAccessor: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    closeOnSelect: { ...flag, attribute: 'close-on-select' },
    closeOnEscape: { ...flag, attribute: 'close-on-escape' },
    ariaLabel: { attribute: 'aria-label' },
    items: { attribute: false },
    height: { type: Number },
    bordered: flag,
    autoFocus: { type: Boolean, attribute: 'auto-focus' },
    anchor: { attribute: 'anchor' },
    placement: { type: String },
    offset: { type: Number },
    matchAnchorWidth: { type: Boolean, attribute: 'match-anchor-width' },
    openOnFocus: { ...flag, attribute: 'open-on-focus' },
    openOnType: { ...flag, attribute: 'open-on-type' },
    closeOnOutsideClick: { ...flag, attribute: 'close-on-outside-click' },
  };

  declare mode: PresentationMode;
  declare defaultOpen: boolean;
  declare closeOnSelect: boolean;
  declare closeOnEscape: boolean;
  declare ariaLabel: string | null;
  declare items: CommandPaletteItem[];
  declare height: number;
  declare bordered: boolean;
  declare autoFocus: boolean;
  declare anchor: PaletteAnchor;
  declare placement: Placement;
  declare offset: number;
  declare matchAnchorWidth: boolean;
  declare openOnFocus: boolean;
  declare openOnType: boolean;
  declare closeOnOutsideClick: boolean;

  private isOpen = false;
  private controlled = false;
  private seeded = false;
  private query = '';
  private activeIndex = 0;
  private scrollPending = false;
  private modalActive = false;
  private programmatic = false;
  private unlock?: () => void;
  private unwatch?: () => void;
  private bound?: HTMLElement;
  private readonly saved = new Map<string, string | null>();
  private readonly uid = `war-command-palette-${++nextId}`;
  private readonly restore = new FocusRestoreController(this);
  private readonly trap = new FocusTrapController(this, () =>
    Array.from(
      this.querySelector(':scope > dialog')?.querySelectorAll<HTMLElement>(
        'input, button, [tabindex]',
      ) ?? [],
    ),
  );
  private readonly overlayOptions: OverlayOptions = {
    mode: 'popover',
    panel: () => this.panelElement(),
    anchor: () => this.resolveAnchor() ?? this,
  };
  private readonly overlay = new OverlayController(this, this.overlayOptions);

  constructor() {
    super();
    this.mode = 'modal';
    this.defaultOpen = false;
    this.closeOnSelect = true;
    this.closeOnEscape = true;
    this.ariaLabel = null;
    this.items = [];
    this.height = 360;
    this.bordered = true;
    this.autoFocus = false;
    this.anchor = undefined;
    this.placement = 'bottom-start';
    this.offset = 4;
    this.matchAnchorWidth = false;
    this.openOnFocus = true;
    this.openOnType = true;
    this.closeOnOutsideClick = true;
    this.addEventListener('war-before-close', this.onBeforeClose);
    this.addEventListener('war-close', this.onOverlayClose);
  }

  /** Current open state. Assigning it switches the palette to controlled mode. */
  get open(): boolean {
    return this.isOpen;
  }

  set open(value: boolean) {
    this.controlled = true;
    this.commit(value);
  }

  /** ID of the dialog (modal) or popover panel, usable for aria-controls on a trigger. */
  get panelId(): string {
    return `${this.uid}-panel`;
  }

  show(): void {
    this.request(true);
  }

  hide(): void {
    this.request(false);
  }

  toggle(): void {
    this.request(!this.isOpen);
  }

  override connectedCallback(): void {
    if (!this.seeded) {
      this.seeded = true;
      if (!this.controlled && this.defaultOpen) this.commit(true);
    }
    super.connectedCallback();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unbindAnchor();
    this.unwatch?.();
    this.unwatch = undefined;
    if (this.modalActive) {
      this.modalActive = false;
      this.unlock?.();
      this.unlock = undefined;
    }
  }

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  protected override willUpdate(): void {
    Object.assign(this.overlayOptions, {
      placement: this.placement,
      offset: this.offset,
      dismissEscape: this.closeOnEscape,
      dismissPointer: this.closeOnOutsideClick,
    });
  }

  protected override firstUpdated(): void {
    if (this.mode === 'inline' && this.autoFocus) this.focusSearch();
  }

  protected override updated(): void {
    this.bindAnchor();
    this.syncModal();
    this.syncPopover();
    this.syncAnchorAria();
    if (this.scrollPending) {
      this.scrollPending = false;
      this.querySelector('[role="option"][aria-selected="true"]')
        ?.scrollIntoView?.({ block: 'nearest' });
    }
  }

  protected override render(): TemplateResult {
    if (this.mode === 'inline') return this.renderInline();
    if (this.mode === 'popover') return this.renderPopover();
    return this.renderModal();
  }

  // ---- open state -------------------------------------------------------

  private commit(value: boolean): void {
    if (this.isOpen === value) return;
    const previous = this.isOpen;
    this.isOpen = value;
    this.requestUpdate('open', previous);
  }

  private request(next: boolean): void {
    if (this.mode === 'inline' || next === this.isOpen) return;
    if (!this.controlled) this.commit(next);
    this.emit('war-open-change', { open: next });
  }

  private emit(name: string, detail: object): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
  }

  // ---- items ------------------------------------------------------------

  private visibleItems(): CommandPaletteItem[] {
    const query = this.query.trim().toLowerCase();
    return query
      ? this.items.filter((item) => item.label.toLowerCase().includes(query))
      : this.items;
  }

  private currentIndex(): number {
    const count = this.visibleItems().length;
    return count ? Math.min(this.activeIndex, count - 1) : -1;
  }

  private activeItem(): CommandPaletteItem | undefined {
    return this.visibleItems()[this.currentIndex()];
  }

  private optionId(index: number): string {
    return `${this.uid}-option-${index}`;
  }

  private activeOptionId(): string | undefined {
    const index = this.currentIndex();
    return index < 0 ? undefined : this.optionId(index);
  }

  private navigate(index: number, query = this.query): void {
    const before = this.activeItem();
    this.query = query;
    const count = this.visibleItems().length;
    this.activeIndex = count ? Math.max(0, Math.min(index, count - 1)) : 0;
    this.scrollPending = true;
    this.requestUpdate();
    const after = this.activeItem();
    if (after && after !== before) this.emit('war-active-item-change', { item: after });
  }

  private select(item: CommandPaletteItem): void {
    this.emit('war-select', { item });
    if (this.closeOnSelect) this.request(false);
  }

  private readonly onOwnInput = (event: Event): void => {
    this.navigate(0, (event.target as HTMLInputElement).value);
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    const listening = this.mode === 'inline' || this.isOpen;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!listening) this.request(true);
      else this.navigate(this.currentIndex() + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Enter' && listening) {
      const item = this.activeItem();
      if (item) {
        event.preventDefault();
        this.select(item);
      }
    }
  };

  private focusSearch(): void {
    this.querySelector<HTMLInputElement>(`[id="${this.uid}-input"]`)?.focus();
  }

  // ---- modal ------------------------------------------------------------

  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
    if (this.closeOnEscape) this.request(false);
  };

  private syncModal(): void {
    const dialog = this.querySelector<HTMLDialogElement>(':scope > dialog');
    const want = this.mode === 'modal' && this.isOpen && dialog !== null;
    if (want && !this.modalActive) {
      this.modalActive = true;
      this.restore.capture();
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      this.unlock = lockScroll(this.ownerDocument);
      this.trap.activate();
      this.ownerDocument.defaultView?.requestAnimationFrame(() => {
        if (this.modalActive) this.focusSearch();
      });
    } else if (!want && this.modalActive) {
      this.modalActive = false;
      this.trap.deactivate();
      this.unlock?.();
      this.unlock = undefined;
      if (dialog?.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
      this.restore.restore(this.ownerDocument.body);
    }
  }

  // ---- popover ----------------------------------------------------------

  private panelElement(): HTMLElement | undefined {
    return (
      this.querySelector<HTMLElement>(':scope > [data-part="panel"]') ??
      undefined
    );
  }

  private resolveAnchor(): HTMLElement | undefined {
    const anchor = this.anchor;
    let element: unknown;
    try {
      if (typeof anchor === 'function') element = anchor();
      else if (typeof anchor === 'string')
        element = anchor ? this.ownerDocument.querySelector(anchor) : null;
      else element = anchor;
    } catch {
      element = undefined;
    }
    return element instanceof HTMLElement ? element : undefined;
  }

  private syncPopover(): void {
    const want = this.mode === 'popover' && this.isOpen;
    if (!want) {
      this.closeOverlay();
      return;
    }
    if (!this.overlay.isOpen && this.overlay.open()) {
      const anchor = this.resolveAnchor();
      if (anchor) this.watch(anchor);
      if (!(anchor instanceof HTMLInputElement)) this.focusSearch();
    }
    this.applyWidth();
  }

  private closeOverlay(): void {
    this.unwatch?.();
    this.unwatch = undefined;
    if (!this.overlay.isOpen) return;
    this.programmatic = true;
    try {
      this.overlay.close('api');
    } finally {
      this.programmatic = false;
    }
  }

  private applyWidth(): void {
    const panel = this.panelElement();
    if (!panel) return;
    const anchor = this.resolveAnchor() ?? this;
    panel.style.width = this.matchAnchorWidth
      ? `${anchor.getBoundingClientRect().width}px`
      : '';
  }

  private watch(anchor: HTMLElement): void {
    this.unwatch?.();
    const mutations = new MutationObserver(() => {
      if (!anchor.isConnected) this.onAnchorGone();
    });
    mutations.observe(anchor.ownerDocument, { childList: true, subtree: true });
    const resize =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => this.applyWidth());
    resize?.observe(anchor);
    this.unwatch = () => {
      mutations.disconnect();
      resize?.disconnect();
    };
  }

  private onAnchorGone(): void {
    this.closeOverlay();
    if (this.isOpen) {
      this.commit(false);
      this.emit('war-open-change', { open: false });
    }
  }

  /** In controlled mode the overlay's own dismissal is vetoed and reported instead. */
  private readonly onBeforeClose = (event: Event): void => {
    if (event.target !== this || this.programmatic || !this.controlled) return;
    event.preventDefault();
    this.request(false);
  };

  /** The overlay dismissed itself (Escape or outside click) in uncontrolled mode. */
  private readonly onOverlayClose = (event: Event): void => {
    if (event.target !== this || this.programmatic) return;
    this.unwatch?.();
    this.unwatch = undefined;
    if (this.isOpen) {
      this.commit(false);
      this.emit('war-open-change', { open: false });
    }
  };

  // ---- anchor wiring ----------------------------------------------------

  private bindAnchor(): void {
    const next = this.mode === 'popover' ? this.resolveAnchor() : undefined;
    if (next === this.bound) return;
    this.unbindAnchor();
    if (!next) return;
    this.bound = next;
    for (const name of ANCHOR_ATTRIBUTES)
      this.saved.set(name, next.getAttribute(name));
    next.addEventListener('keydown', this.onKeydown);
    if (next instanceof HTMLInputElement) {
      next.addEventListener('focus', this.onAnchorFocus);
      next.addEventListener('input', this.onAnchorInput);
      if (next.value !== this.query) this.query = next.value;
    } else {
      next.addEventListener('click', this.onAnchorClick);
    }
  }

  private unbindAnchor(): void {
    const element = this.bound;
    if (!element) return;
    element.removeEventListener('keydown', this.onKeydown);
    element.removeEventListener('focus', this.onAnchorFocus);
    element.removeEventListener('input', this.onAnchorInput);
    element.removeEventListener('click', this.onAnchorClick);
    for (const [name, value] of this.saved) setOrRemove(element, name, value ?? undefined);
    this.saved.clear();
    this.bound = undefined;
  }

  private readonly onAnchorFocus = (): void => {
    if (this.openOnFocus) this.request(true);
  };

  private readonly onAnchorInput = (event: Event): void => {
    this.navigate(0, (event.target as HTMLInputElement).value);
    if (this.openOnType) this.request(true);
  };

  private readonly onAnchorClick = (): void => {
    this.toggle();
  };

  private syncAnchorAria(): void {
    const anchor = this.bound;
    if (!anchor) return;
    const input = anchor instanceof HTMLInputElement;
    if (input && !this.saved.get('role')) anchor.setAttribute('role', 'combobox');
    anchor.setAttribute('aria-haspopup', 'listbox');
    anchor.setAttribute('aria-expanded', String(this.isOpen));
    setOrRemove(anchor, 'aria-controls', this.isOpen ? `${this.uid}-list` : undefined);
    setOrRemove(
      anchor,
      'aria-activedescendant',
      this.isOpen && input ? this.activeOptionId() : undefined,
    );
  }

  // ---- templates --------------------------------------------------------

  private renderSearch(): TemplateResult {
    const expanded = this.mode === 'inline' || this.isOpen;
    return html`<input
      id=${`${this.uid}-input`}
      type="search"
      role="combobox"
      aria-label="Search commands"
      aria-autocomplete="list"
      aria-expanded=${expanded ? 'true' : 'false'}
      aria-controls=${`${this.uid}-list`}
      aria-activedescendant=${ifDefined(this.activeOptionId())}
      style="box-sizing:border-box;width:100%;padding:8px 10px;margin:0 0 4px"
      .value=${this.query}
      @input=${this.onOwnInput}
      @keydown=${this.onKeydown}
    />`;
  }

  private renderList(): TemplateResult {
    const items = this.visibleItems();
    const active = this.currentIndex();
    return html`<ul
      id=${`${this.uid}-list`}
      role="listbox"
      aria-label="Commands"
      style="list-style:none;margin:0;padding:4px;overflow:auto;flex:1 1 auto;min-height:0;min-width:0"
      @mousedown=${(event: Event) => event.preventDefault()}
    >
      ${items.map(
        (item, index) => html`<li
          id=${this.optionId(index)}
          role="option"
          aria-selected=${index === active ? 'true' : 'false'}
          style=${`padding:6px 10px;border-radius:4px;cursor:default;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${
            index === active ? 'background:Highlight;color:HighlightText;' : ''
          }`}
          @click=${() => this.select(item)}
        >
          ${item.label}
        </li>`,
      )}
    </ul>`;
  }

  private renderModal(): TemplateResult {
    return html`<dialog
      id=${this.panelId}
      role="dialog"
      aria-modal="true"
      aria-label=${this.ariaLabel ?? 'Command palette'}
      style="padding:8px;width:min(560px,90vw);box-sizing:border-box"
      @cancel=${this.onCancel}
    >
      <div style="display:flex;flex-direction:column;max-height:70vh;min-width:0">
        ${this.renderSearch()} ${this.renderList()}
      </div>
    </dialog>`;
  }

  private renderInline(): TemplateResult {
    const border = this.bordered ? 'border:1px solid #c8c8c8;border-radius:8px;' : '';
    return html`<div
      data-part="inline"
      style=${`display:flex;flex-direction:column;box-sizing:border-box;min-width:0;padding:8px;height:${this.height}px;${border}`}
    >
      ${this.renderSearch()} ${this.renderList()}
    </div>`;
  }

  private renderPopover(): TemplateResult {
    const ownSearch = !(this.resolveAnchor() instanceof HTMLInputElement);
    return html`<div
      id=${this.panelId}
      data-part="panel"
      hidden
      style="display:flex;flex-direction:column;margin:0;box-sizing:border-box;padding:4px;overflow:auto;max-height:var(--war-overlay-available-height,320px);border:1px solid #c8c8c8;border-radius:6px;background:Canvas;color:CanvasText"
    >
      ${ownSearch ? this.renderSearch() : nothing} ${this.renderList()}
    </div>`;
  }
}

if (!customElements.get('war-command-palette'))
  customElements.define('war-command-palette', WarCommandPalette);

declare global {
  interface HTMLElementTagNameMap {
    'war-command-palette': WarCommandPalette;
  }
}