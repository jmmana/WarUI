import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { devWarn } from '../../base/dev-warn.js';
import { WarElement } from '../../base/war-element.js';
import { accordionItemStyles } from './accordion-styles.js';
import { sanitizeHtml } from './sanitize.js';

export type WarAccordionItemSubtitlePosition = 'below' | 'inline';
export type WarAccordionItemIconPosition = 'start' | 'end';
export type WarAccordionItemIndicatorPosition = 'start' | 'end' | 'none';
export type WarAccordionItemFooterAlign =
  'start' | 'center' | 'end' | 'space-between';

export type WarAccordionItemMount = 'eager' | 'lazy' | 'unmount';
export type WarAccordionLoadState = 'idle' | 'loading' | 'error' | 'ready';
/** Loads panel text; abort the signal to stop work when the item closes. */
export type WarAccordionLoader = (signal: AbortSignal) => Promise<string>;
export type WarAccordionContentRenderer = (
  item: WarAccordionItem,
) => TemplateResult | Node | string;

let sequence = 0;
const ownSlots = new Set([
  'header',
  'title',
  'subtitle',
  'icon',
  'badge',
  'panel',
  'footer',
]);

/**
 * One header and panel pair of a `war-accordion-list`.
 *
 * @tag war-accordion-item
 *
 * @slot header - Header content; replaces the `header` text.
 * @slot title - Title line inside the header.
 * @slot subtitle - Secondary line inside the header.
 * @slot icon - Header icon.
 * @slot badge - Header badge.
 * @slot panel - Panel content.
 * @slot footer - Footer shown at the bottom of the open panel.
 * @csspart trigger - Header button.
 * @csspart panel - Panel region.
 * @fires war-accordion-item-toggle - Header activation, handled by the parent accordion.
 */
export class WarAccordionItem extends WarElement {
  static override properties = {
    value: { type: String, reflect: true },
    header: { type: String },
    subtitle: { type: String },
    content: { type: String },
    footer: { type: String },
    expanded: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    disabled: { type: Boolean, reflect: true },
    locked: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    headingLevel: { type: Number, attribute: 'heading-level' },
    subtitlePosition: { type: String, attribute: 'subtitle-position' },
    iconPosition: { type: String, attribute: 'icon-position' },
    indicatorPosition: { type: String, attribute: 'indicator-position' },
    iconDecorative: { attribute: 'icon-decorative' },
    footerAlign: { type: String, attribute: 'footer-align' },
    showFooterDivider: { type: Boolean, attribute: 'show-footer-divider' },
    mount: { type: String },
    contentHtml: { attribute: 'content-html' },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    pending: { type: Boolean, reflect: true },
    loadState: { state: true },
    loaded: { state: true },
    spinnerVisible: { state: true },
  };
  static override styles = [WarElement.styles, accordionItemStyles];

  /** Stable identifier of the item; generated when omitted. */
  declare value: string;
  /** Header text, used when no header slot content is given. */
  declare header: string;
  /** Subtitle text, used when no subtitle slot content is given. */
  declare subtitle: string;
  /** Panel text, rendered as text and never as HTML. */
  declare content: string;
  /** Footer text, used when no footer slot content is given. */
  declare footer: string;
  /** Whether the panel is visible. */
  declare expanded: boolean;
  /** Opens the item when the accordion first reads it. */
  declare defaultOpen: boolean;
  /** Blocks user activation. */
  declare disabled: boolean;
  /** Set by the accordion when the open item cannot be collapsed. */
  declare locked: boolean;
  /** Stays focusable and readable but cannot be toggled by the user. */
  declare readOnly: boolean;
  /** ARIA heading level of the header. */
  declare headingLevel: number;
  declare subtitlePosition: WarAccordionItemSubtitlePosition;
  declare iconPosition: WarAccordionItemIconPosition;
  declare indicatorPosition: WarAccordionItemIndicatorPosition;
  /** `"false"` exposes the icon to assistive technology. */
  declare iconDecorative: 'true' | 'false';
  declare footerAlign: WarAccordionItemFooterAlign;
  declare showFooterDivider: boolean;
  /**
   * `eager` renders the panel up front, `lazy` on the first open and keeps it,
   * `unmount` removes it again when the item closes.
   */
  declare mount: WarAccordionItemMount;
  /** Untrusted HTML shown in the panel after sanitizing. */
  declare contentHtml: string;
  /** Loads the panel text on first open. */
  loader?: WarAccordionLoader;
  /** Builds the panel content on demand. */
  renderContent?: WarAccordionContentRenderer;
  /** Template cloned into the panel. */
  template?: HTMLTemplateElement;
  /** Milliseconds to wait before the loading spinner appears. */
  declare loadingDelay: number;
  /** Set while an asynchronous guard decides on a toggle. */
  declare pending: boolean;
  declare loadState: WarAccordionLoadState;
  declare protected loaded: string;
  declare protected spinnerVisible: boolean;

  constructor() {
    super();
    this.value = '';
    this.header = '';
    this.subtitle = '';
    this.content = '';
    this.footer = '';
    this.expanded = false;
    this.defaultOpen = false;
    this.disabled = false;
    this.locked = false;
    this.readOnly = false;
    this.headingLevel = 3;
    this.subtitlePosition = 'below';
    this.iconPosition = 'start';
    this.indicatorPosition = 'end';
    this.iconDecorative = 'true';
    this.footerAlign = 'start';
    this.showFooterDivider = false;
    this.mount = 'eager';
    this.contentHtml = '';
    this.loadingDelay = 0;
    this.pending = false;
    this.loadState = 'idle';
    this.loaded = '';
    this.spinnerVisible = true;
  }

  #opened = false;
  #mounted?: boolean;
  #controller?: AbortController;
  #cloned?: { source: HTMLTemplateElement; node: Node };
  #sanitized?: { source: string; node: Node };

  /** Starts loading, or loads again after an error. */
  retry(): void {
    void this.#load();
  }

  async #load(): Promise<void> {
    if (!this.loader) return;
    this.#controller?.abort();
    const controller = (this.#controller = new AbortController());
    this.loadState = 'loading';
    this.spinnerVisible = this.loadingDelay <= 0;
    if (!this.spinnerVisible)
      setTimeout(() => {
        if (this.#controller === controller) this.spinnerVisible = true;
      }, this.loadingDelay);
    try {
      const text = await this.loader(controller.signal);
      if (controller.signal.aborted) return;
      this.loaded = text;
      this.loadState = 'ready';
      this.emit('content-load', { value: this.value });
    } catch (error) {
      if (controller.signal.aborted) return;
      this.loadState = 'error';
      this.emit('content-error', { value: this.value, error });
    }
  }

  #shouldRender(): boolean {
    return (
      this.mount === 'eager' ||
      this.expanded ||
      (this.mount === 'lazy' && this.#opened)
    );
  }

  #body() {
    if (this.loader && this.loadState === 'loading')
      return this.spinnerVisible
        ? html`<div class="spinner" part="spinner" role="status">
            <span class="ring" aria-hidden="true"></span
            ><span class="sr-only">Loading</span>
          </div>`
        : nothing;
    if (this.loader && this.loadState === 'error')
      return html`<div class="error" part="error" role="alert">
        <span>Could not load this section.</span>
        <button type="button" part="retry" @click=${() => this.retry()}>
          Retry
        </button>
      </div>`;
    if (this.loader && this.loadState === 'ready')
      return html`<div part="content">${this.loaded}</div>`;
    if (this.renderContent) return this.renderContent(this);
    if (this.template) {
      if (this.#cloned?.source !== this.template)
        this.#cloned = {
          source: this.template,
          node: this.template.content.cloneNode(true),
        };
      return this.#cloned.node;
    }
    if (this.contentHtml) {
      if (this.#sanitized?.source !== this.contentHtml)
        this.#sanitized = {
          source: this.contentHtml,
          node: sanitizeHtml(this.contentHtml),
        };
      return this.#sanitized.node;
    }
    return html`<slot name="panel">${this.content}</slot>`;
  }

  readonly #id = `war-accordion-item-${++sequence}`;

  /** Moves focus to the header button. */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector('button')?.focus(options);
  }

  protected override firstUpdated(): void {
    const stray = [...this.children].filter(
      (child) => !ownSlots.has(child.slot),
    );
    if (stray.length)
      devWarn(
        'war-accordion-item',
        'content outside the named slots is ignored; add slot="panel".',
      );
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (this.expanded) this.#opened = true;
    if (changed.has('expanded') && this.loader) {
      if (this.expanded && this.loadState === 'idle') void this.#load();
      if (!this.expanded && this.loadState === 'loading') {
        this.#controller?.abort();
        this.loadState = 'idle';
      }
    }
  }

  protected override updated(changed: PropertyValues): void {
    const mounted = this.#shouldRender();
    if (this.#mounted !== undefined && mounted !== this.#mounted)
      this.emit(mounted ? 'content-mount' : 'content-unmount', {
        value: this.value,
      });
    this.#mounted = mounted;
    if (changed.has('footerAlign')) {
      const align = this.footerAlign;
      this.style.setProperty(
        '--war-accordion-footer-justify',
        align === 'start' || align === 'end' ? `flex-${align}` : align,
      );
    }
    this.#syncFooter();
  }

  #syncFooter = (): void => {
    const footer = this.renderRoot.querySelector<HTMLElement>('.footer');
    const slot = footer?.querySelector('slot');
    if (footer && slot)
      footer.hidden = !this.footer && slot.assignedNodes().length === 0;
  };

  #activate(): void {
    if (this.disabled || this.locked || this.readOnly) return;
    const unhandled = this.dispatchEvent(
      new CustomEvent('war-accordion-item-toggle', {
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    // A parent accordion cancels the event and decides the state itself.
    if (unhandled) this.expanded = !this.expanded;
  }

  #icon() {
    return html`<span
      aria-hidden=${this.iconDecorative === 'false' ? 'false' : 'true'}
      ><slot name="icon"></slot
    ></span>`;
  }

  override render() {
    const indicator = html`<span class="indicator" aria-hidden="true"></span>`;
    return html`<div
        class="heading"
        role="heading"
        aria-level=${this.headingLevel}
      >
        <button
          type="button"
          part="trigger"
          id="${this.#id}-trigger"
          aria-controls="${this.#id}-panel"
          aria-expanded=${this.expanded ? 'true' : 'false'}
          aria-busy=${this.pending ? 'true' : nothing}
          aria-disabled=${this.locked || this.readOnly ? 'true' : nothing}
          ?disabled=${this.disabled}
          @click=${this.#activate}
        >
          ${this.indicatorPosition === 'start' ? indicator : nothing}
          ${this.iconPosition === 'start' ? this.#icon() : nothing}
          <span
            class="text ${this.subtitlePosition === 'inline' ? 'inline' : ''}"
          >
            <slot name="header">
              <slot name="title"><span>${this.header}</span></slot>
              <slot name="subtitle"
                >${
                  this.subtitle
                    ? html`<span class="subtitle">${this.subtitle}</span>`
                    : nothing
                }</slot
              >
            </slot>
          </span>
          <slot name="badge"></slot>
          ${this.iconPosition === 'end' ? this.#icon() : nothing}
          ${this.indicatorPosition === 'end' ? indicator : nothing}
        </button>
      </div>
      <div
        class="panel"
        part="panel"
        role="region"
        id="${this.#id}-panel"
        aria-labelledby="${this.#id}-trigger"
        ?hidden=${!this.expanded}
      >
        ${this.#shouldRender() ? this.#body() : nothing}
        <div class="footer ${this.showFooterDivider ? 'divider' : ''}">
          <slot name="footer" @slotchange=${this.#syncFooter}
            >${this.footer}</slot
          >
        </div>
      </div>`;
  }
}

defineWarElement('accordion-item', WarAccordionItem);
