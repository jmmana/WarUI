import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import {
  accordionEnglish,
  type WarAccordionMessages,
  type WarAccordionMessageLocales,
} from './accordion-messages.js';
export type { TemplateResult as WarAccordionTemplateResult } from 'lit';
import {
  html,
  nothing,
  type PropertyValues,
  type TemplateResult as WarAccordionTemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import { WarElement } from '../../base/war-element.js';
import { accordionItemStyles } from './accordion-styles.js';
import { sanitizeHtml } from './sanitize.js';
import type { WarAccordionHeaderTextOverflow } from './accordion-intl.js';

export type WarAccordionItemSubtitlePosition = 'below' | 'inline';
export type WarAccordionItemIconPosition = 'start' | 'end';
export type WarAccordionItemIndicatorPosition = 'start' | 'end' | 'none';
export type WarAccordionTrigger = 'click' | 'dblclick' | 'hover';
export type WarAccordionTriggerZone = 'header' | 'indicator' | 'custom';
export type WarAccordionItemFooterAlign =
  'start' | 'center' | 'end' | 'space-between';

export interface WarAccordionSlotContext {
  expanded: boolean;
  disabled: boolean;
  itemValue: string;
}
export type WarAccordionSlotRenderer = (
  context: WarAccordionSlotContext,
) => unknown;
export type WarAccordionItemMount = 'eager' | 'lazy' | 'unmount';
export type WarAccordionLoadState = 'idle' | 'loading' | 'error' | 'ready';
/** Loads panel text; abort the signal to stop work when the item closes. */
export type WarAccordionLoader = (signal: AbortSignal) => Promise<string>;
export type WarAccordionContentRenderer = (
  item: WarAccordionItem,
) => WarAccordionTemplateResult | Node | string;

let sequence = 0;
const ownSlots = new Set([
  'headerActions',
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
    messageLocales: { attribute: false },
    contentDir: { attribute: 'content-dir' },
    countText: { attribute: false },
    headerTextOverflow: { attribute: 'header-text-overflow', reflect: true },
    headerMaxLines: { type: Number, attribute: 'header-max-lines' },
    idPrefix: { attribute: 'id-prefix' },
    position: { type: Number },
    setSize: { type: Number },
    headerWrap: { attribute: 'header-wrap', reflect: true },
    regionLabel: {},
    toggleLabel: {},
    regionRole: { type: Boolean },
    messages: { attribute: false },
    headerTabIndex: { type: Number, attribute: false },
    hiddenUntilFound: { type: Boolean, attribute: 'hidden-until-found' },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    grabbed: { type: Boolean, reflect: true },
    sticky: { type: Boolean, reflect: true },
    instant: { type: Boolean },
    testIdsEnabled: { attribute: false },
    testIdPrefix: { attribute: 'test-id-prefix' },
    testId: { attribute: 'test-id' },
    errorCount: { type: Number, attribute: 'error-count', reflect: true },
    selectionMode: { attribute: false },
    selected: { type: Boolean, reflect: true },
    selectable: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'selectable',
    },
    selectionPosition: { attribute: false },
    selectLabel: { attribute: false },
    handleLabel: { attribute: false },
    keepMounted: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'keep-mounted',
    },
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
    trigger: { type: String },
    triggerElement: { attribute: false },
    toggleIgnoreSelector: { type: String, attribute: 'toggle-ignore-selector' },
    triggerZone: { type: String, attribute: 'trigger-zone' },
    hoverDelay: { type: Number, attribute: 'hover-delay' },
    duration: { type: Number },
    easing: { type: String },
    accent: { type: String, reflect: true },
    ready: { type: Boolean, reflect: true },
    mount: { type: String },
    animationStrategy: {
      type: String,
      attribute: 'animation-strategy',
      reflect: true,
    },
    contentRendering: { type: String, attribute: 'content-rendering' },
    contentHtml: { attribute: 'content-html' },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    pending: { type: Boolean, reflect: true },
    loadState: { state: true },
    loaded: { state: true },
    spinnerVisible: { state: true },
  };
  declare idPrefix: string;
  declare position: number;
  declare setSize: number;
  declare messageLocales: WarAccordionMessageLocales;
  declare contentDir: string;
  declare countText: string;
  declare headerTextOverflow: WarAccordionHeaderTextOverflow;
  declare headerMaxLines: number;
  declare headerWrap: 'wrap' | 'truncate';
  declare regionLabel: string;
  declare toggleLabel: string;
  declare regionRole: boolean;
  declare messages: WarAccordionMessages;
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
  /** `dblclick` and `hover` change how a pointer toggles; keys always work. */
  declare trigger: WarAccordionTrigger;
  /** `indicator` makes only the indicator button toggle the item. */
  declare toggleIgnoreSelector: string;
  declare triggerElement?: HTMLElement;
  declare triggerZone: WarAccordionTriggerZone;
  /** Milliseconds a mouse must rest on the header in hover mode. */
  declare hoverDelay: number;
  /** Transition duration in ms for this item; overrides the accordion. */
  declare duration?: number;
  /** CSS easing for this item; overrides the accordion. */
  declare easing?: string;
  /** Status color of the item: `info`, `success`, `warning` or `danger`. */
  declare accent: string;
  /** Set after the first frame; transitions stay off until then. */
  declare ready: boolean;
  /**
   * `eager` renders the panel up front, `lazy` on the first open and keeps it,
   * `unmount` removes it again when the item closes.
   */
  declare mount: WarAccordionItemMount;
  declare animationStrategy: 'height' | 'compositor';
  scrollIntoViewOnExpand = false;
  #animation?: Animation;
  declare contentRendering?: 'eager' | 'lazy' | 'lazy-unmount';
  get isMounted(): boolean {
    return this.#mounted ?? false;
  }
  #panelDefaults?: Node[];
  #prepared = false;
  #closing = false;
  #revision = 0;
  #loading?: Promise<void>;

  /** Prepare content without changing expansion or focus. */
  async prefetch(): Promise<void> {
    if (this.#prepared) return this.#loading;
    this.#prepared = true;
    this.emit('prefetch-start', { value: this.value });
    if (this.loader && this.loadState === 'idle') this.#loading = this.#load();
    this.requestUpdate();
    await this.updateComplete;
    await this.#loading;
  }

  /** Discard closed content and its loaded/template state. */
  purge(): void {
    if (this.expanded) return;
    this.#prepared = false;
    this.#opened = false;
    this.#controller?.abort();
    this.#loading = undefined;
    this.loadState = 'idle';
    this.loaded = '';
    this.#cloned = undefined;
    this.#sanitized = undefined;
    if (this.#panelDefaults) {
      for (const node of this.querySelectorAll(':scope > [slot="panel"]'))
        node.remove();
      for (const node of this.#panelDefaults) this.append(node.cloneNode(true));
    }
    this.requestUpdate();
  }
  /** Untrusted HTML shown in the panel after sanitizing. */
  declare contentHtml: string;
  /** Loads the panel text on first open. */
  loader?: WarAccordionLoader;
  /** Builds the panel content on demand. */
  renderContent?: WarAccordionContentRenderer;
  /** Custom header content; receives the item state so labels can react to it. */
  renderHeader?: WarAccordionSlotRenderer;
  /** Custom indicator content; receives the item state. */
  renderIndicator?: WarAccordionSlotRenderer;
  /** Template cloned into the panel. */
  template?: HTMLTemplateElement;
  /** Milliseconds to wait before the loading spinner appears. */
  declare loadingDelay: number;
  /** Set while an asynchronous guard decides on a toggle. */
  declare pending: boolean;
  declare loadState: WarAccordionLoadState;
  declare protected loaded: string;
  declare protected spinnerVisible: boolean;

  declare headerTabIndex: number;
  declare hiddenUntilFound: boolean;
  declare dragHandle: boolean;
  declare grabbed: boolean;
  declare sticky: boolean;
  /** Skips transitions for this item (test mode). */
  declare instant: boolean;
  declare testIdsEnabled: boolean;
  declare testIdPrefix: string;
  declare testId: string;
  declare errorCount: number;
  declare selectionMode: 'none' | 'single' | 'multiple';
  declare selected: boolean;
  declare selectable: boolean;
  declare selectionPosition: 'start' | 'end';
  declare selectLabel: string;
  declare handleLabel: string;
  declare keepMounted: boolean;
  constructor() {
    super();
    this.idPrefix = '';
    this.position = 0;
    this.setSize = 0;
    this.messageLocales = {};
    this.contentDir = '';
    this.countText = '';
    this.headerTextOverflow = 'wrap';
    this.headerMaxLines = 2;
    this.headerWrap = 'wrap';
    this.regionLabel = '';
    this.toggleLabel = '';
    this.regionRole = true;
    this.messages = accordionEnglish;
    this.addEventListener('click', (event) => {
      const path = event.composedPath();
      if (path.find((node) => node instanceof WarAccordionItem) !== this)
        return;
      if (
        path.some(
          (node) =>
            node instanceof Element &&
            (node.getAttribute('part') === 'trigger' ||
              [
                'header',
                'title',
                'subtitle',
                'badge',
                'icon',
                'headerActions',
              ].includes(node.getAttribute('slot') ?? '')),
        )
      )
        this.#click(event);
    });
    this.addEventListener('keydown', this.#customKey);
    this.headerTabIndex = 0;
    this.hiddenUntilFound = false;
    this.dragHandle = false;
    this.grabbed = false;
    this.sticky = false;
    this.instant = false;
    this.testIdsEnabled = false;
    this.testIdPrefix = 'war-accordion';
    this.testId = '';
    this.errorCount = 0;
    this.selectionMode = 'none';
    this.selected = false;
    this.selectable = true;
    this.selectionPosition = 'start';
    this.selectLabel = '';
    this.handleLabel = '';
    this.keepMounted = true;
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
    this.trigger = 'click';
    this.triggerZone = 'header';
    this.toggleIgnoreSelector = '';
    this.hoverDelay = 150;
    this.accent = '';
    this.ready = false;
    this.mount = 'eager';
    this.animationStrategy = 'height';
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
      (this.hiddenUntilFound && this.keepMounted) ||
      this.#prepared ||
      this.#closing ||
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
            ><span
              class="sr-only"
              lang=${this.messageLocales.loading || nothing}
              >${this.messages.loading}</span
            >
          </div>`
        : nothing;
    if (this.loader && this.loadState === 'error')
      return html`<div class="error" part="error" role="alert">
        <span lang=${this.messageLocales.error || nothing}
          >${this.messages.error}</span
        >
        <button type="button" part="retry" @click=${() => this.retry()}>
          <span lang=${this.messageLocales.retry || nothing}
            >${this.messages.retry}</span
          >
        </button>
        <slot name="headerActions"></slot>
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

  readonly #fallbackId = `war-accordion-item-${++sequence}`;
  get #id(): string {
    return this.idPrefix || this.#fallbackId;
  }

  /** Moves focus to the header button. */
  override focus(options?: FocusOptions): void {
    (this.#customTrigger() ?? this.renderRoot.querySelector('button'))?.focus(
      options,
    );
  }

  /** Resolves when the open or close transition of the panel has ended. */
  transitionEnd(): Promise<void> {
    if (this.#animation)
      return this.#animation.finished.then(
        () => undefined,
        () => undefined,
      );
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    if (!panel) return Promise.resolve();
    const style = getComputedStyle(panel);
    const total =
      parseFloat(style.transitionDuration) + parseFloat(style.transitionDelay);
    if (!this.ready || !(total > 0)) return Promise.resolve();
    return new Promise((resolve) => {
      const done = (): void => {
        clearTimeout(timer);
        panel.removeEventListener('transitionend', done);
        resolve();
      };
      const timer = setTimeout(done, total * 1000 + 50);
      panel.addEventListener('transitionend', done);
    });
  }

  #indicatorChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    slot.parentElement?.classList.toggle(
      'custom',
      slot.assignedNodes().length > 0,
    );
  };

  #hoverTimer?: number;

  #enter = (event: PointerEvent): void => {
    if (this.trigger !== 'hover' || event.pointerType !== 'mouse') return;
    window.clearTimeout(this.#hoverTimer);
    this.#hoverTimer = window.setTimeout(() => {
      if (!this.expanded) this.#activate();
    }, this.hoverDelay);
  };

  #leave = (): void => window.clearTimeout(this.#hoverTimer);

  #customTrigger(): HTMLElement | undefined {
    if (this.triggerZone !== 'custom') return undefined;
    return (
      this.triggerElement ??
      this.querySelector<HTMLElement>(
        '[warAccordionTrigger], [war-accordion-trigger], [data-war-accordion-trigger]',
      ) ??
      undefined
    );
  }

  #ignored(event: Event): boolean {
    for (const node of event.composedPath()) {
      if (!(node instanceof Element)) continue;
      if (node === this || node.classList.contains('heading')) break;
      if (
        node.hasAttribute('data-war-accordion-ignore') ||
        node.getAttribute('slot') === 'headerActions'
      )
        return true;
      if (this.toggleIgnoreSelector) {
        try {
          if (node.matches(this.toggleIgnoreSelector)) return true;
        } catch {
          devWarn('war-accordion-item', 'Invalid toggleIgnoreSelector.');
        }
      }
      if (
        node !== this.#customTrigger() &&
        node.matches(
          'input, textarea, select, [contenteditable], button:not([part="trigger"]), a[href]',
        )
      )
        return true;
    }
    return false;
  }

  #customKey = (event: KeyboardEvent): void => {
    const trigger = this.#customTrigger();
    if (
      event.isComposing ||
      this.#ignored(event) ||
      !trigger ||
      !event.composedPath().includes(trigger)
    )
      return;
    if (
      !(trigger instanceof HTMLButtonElement) &&
      (event.key === 'Enter' || event.key === ' ')
    ) {
      event.preventDefault();
      this.#activate();
    }
  };

  #wireTrigger = (): void => {
    if (this.triggerZone !== 'custom') return;
    const matches = this.querySelectorAll(
      '[warAccordionTrigger], [war-accordion-trigger], [data-war-accordion-trigger]',
    );
    const trigger = this.#customTrigger();
    if (!trigger) {
      devWarn('war-accordion-item', 'Custom trigger missing; using header.');
      return;
    }
    if (matches.length > 1)
      devWarn(
        'war-accordion-item',
        'Multiple custom triggers; using the first.',
      );
    if (!(trigger instanceof HTMLButtonElement)) {
      trigger.setAttribute('role', 'button');
      trigger.tabIndex = 0;
      devWarn(
        'war-accordion-item',
        'Use a native button for the custom trigger.',
      );
    }
    trigger.id ||= `${this.#id}-custom`;
    trigger.setAttribute('aria-expanded', String(this.expanded));
    trigger.setAttribute('aria-controls', `${this.#id}-panel`);
    trigger.setAttribute(
      'aria-disabled',
      String(this.disabled || this.locked || this.readOnly),
    );
  };

  #handledClicks = new WeakSet<Event>();
  #click = (event: MouseEvent): void => {
    if (this.#handledClicks.has(event)) return;
    this.#handledClicks.add(event);
    if (this.#ignored(event)) return;
    const custom = this.#customTrigger();
    if (custom && !event.composedPath().includes(custom)) return;
    // A double-click trigger still toggles from the keyboard (detail is 0).
    if (this.trigger === 'dblclick' && event.detail > 0) return;
    this.#activate();
  };

  #transition = (event: TransitionEvent): void => {
    if (event.propertyName !== 'grid-template-rows') return;
    this.emit(
      event.type === 'transitionrun' ? 'transition-start' : 'transition-end',
      {
        value: this.value,
        expanded: this.expanded,
      },
    );
  };

  protected override firstUpdated(): void {
    this.#panelDefaults = [
      ...this.querySelectorAll(':scope > [slot="panel"]'),
    ].map((node) => node.cloneNode(true));
    requestAnimationFrame(() => (this.ready = true));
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
    if (changed.has('contentRendering') && this.contentRendering)
      this.mount =
        this.contentRendering === 'lazy-unmount'
          ? 'unmount'
          : this.contentRendering;
    if (changed.has('expanded')) {
      const revision = ++this.#revision;
      if (!this.expanded && changed.get('expanded') === true) {
        this.#closing = true;
        void this.updateComplete
          .then(() => this.transitionEnd())
          .then(() => {
            if (revision !== this.#revision) return;
            this.emit('collapse-end', { value: this.value });
            this.#closing = false;
            if (this.mount === 'unmount') this.purge();
            this.requestUpdate();
          });
      } else this.#closing = false;
    }
    if (this.expanded) this.#opened = true;
    if (changed.has('expanded') && this.loader) {
      if (this.expanded && this.loadState === 'idle')
        this.#loading = this.#load();
      if (!this.expanded && this.loadState === 'loading') {
        this.#controller?.abort();
        this.loadState = 'idle';
      }
    }
  }

  protected override updated(changed: PropertyValues): void {
    const testId = this.#tid('item');
    if (testId === undefined) this.removeAttribute('data-testid');
    else this.setAttribute('data-testid', testId);
    this.setAttribute('data-state', this.expanded ? 'open' : 'closed');
    this.toggleAttribute('data-disabled', this.disabled);
    this.toggleAttribute('data-closing', this.#closing);
    const mounted = this.#shouldRender();
    if (this.#mounted !== undefined && mounted !== this.#mounted)
      this.emit(mounted ? 'content-mount' : 'content-unmount', {
        value: this.value,
      });
    if (mounted && !this.#mounted) {
      this.emit('content-mounted', { value: this.value });
      this.emit('mounted', { value: this.value });
    }
    this.#mounted = mounted;
    if (changed.has('footerAlign')) {
      const align = this.footerAlign;
      this.style.setProperty(
        '--war-accordion-footer-justify',
        align === 'start' || align === 'end' ? `flex-${align}` : align,
      );
    }
    if (changed.has('duration') || changed.has('easing')) {
      const set = (name: string, value: string | undefined): void => {
        if (value === undefined) this.style.removeProperty(name);
        else this.style.setProperty(name, value);
      };
      set(
        '--war-accordion-duration',
        this.duration === undefined ? undefined : `${this.duration}ms`,
      );
      set(
        '--war-accordion-expand-duration',
        this.duration === undefined ? undefined : `${this.duration}ms`,
      );
      set('--war-accordion-easing', this.easing);
    }
    this.toggleAttribute(
      'data-instant',
      WarUITestMode.instantTransitions || this.instant,
    );
    this.#syncFooter();
    this.#wireTrigger();
    if (changed.has('expanded')) {
      this.#animation?.cancel();
      this.#animation = undefined;
      if (this.expanded) this.emit('expand-start', { value: this.value });
      if (changed.get('expanded') !== undefined) {
        this.setAttribute('data-animating', '');
        const revision = this.#revision;
        void this.updateComplete
          .then(() => this.transitionEnd())
          .then(() => {
            if (revision !== this.#revision) return;
            this.removeAttribute('data-animating');
            if (this.expanded) this.emit('expand-end', { value: this.value });
          });
      }
      const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
      if (
        this.animationStrategy === 'compositor' &&
        this.ready &&
        !WarUITestMode.instantTransitions &&
        !this.instant &&
        !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
        panel?.animate
      ) {
        const frames = [
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0 0)' },
        ];
        this.#animation = panel.animate(
          this.expanded ? frames : [...frames].reverse(),
          {
            duration: this.duration ?? 200,
            easing: this.easing ?? 'ease',
            fill: 'none',
          },
        );
      }
      if (this.expanded && this.scrollIntoViewOnExpand) {
        void this.transitionEnd().then(() => {
          if (this.expanded && this.isConnected)
            this.scrollIntoView?.({ block: 'nearest' });
        });
      }
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.getRootNode();
    if (
      !this.closest('war-accordion-list') &&
      !(
        root instanceof ShadowRoot &&
        root.host.localName === 'war-accordion-list'
      )
    )
      devWarn(
        'war-accordion-item',
        'war-accordion-item must be used inside war-accordion-list; it needs the list for mode, keyboard and ARIA context.',
      );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    ++this.#revision;
    this.#animation?.cancel();
    this.#controller?.abort();
    clearTimeout(this.#hoverTimer);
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

  #tid(part: string): string | undefined {
    return this.testIdsEnabled
      ? `${this.testIdPrefix}-${part}-${this.testId || this.value}`
      : undefined;
  }
  #state() {
    return {
      'data-state': this.expanded ? 'open' : 'closed',
      'data-disabled': this.disabled ? '' : undefined,
      'data-orientation': this.getAttribute('data-orientation') ?? 'vertical',
    };
  }
  #context(): WarAccordionSlotContext {
    return {
      expanded: this.expanded,
      disabled: this.disabled,
      itemValue: this.value,
    };
  }
  #handleKey = (event: KeyboardEvent): void => {
    if (
      ![' ', 'Enter', 'Escape', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(
        event.key,
      )
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('war-accordion-handle-key', {
        detail: { key: event.key },
        bubbles: true,
        composed: true,
      }),
    );
  };

  #selectBox(position: 'start' | 'end') {
    if (
      this.selectionMode === 'none' ||
      !this.selectable ||
      this.selectionPosition !== position
    )
      return nothing;
    return html`<input
      class="select-box"
      part="select"
      type=${this.selectionMode === 'single' ? 'radio' : 'checkbox'}
      .checked=${this.selected}
      ?disabled=${this.disabled}
      aria-label=${this.selectLabel || `Select ${this.header}`}
      @click=${(event: Event) => event.stopPropagation()}
      @change=${(event: Event) =>
        this.dispatchEvent(
          new CustomEvent('war-accordion-select', {
            detail: { selected: (event.target as HTMLInputElement).checked },
            bubbles: true,
            composed: true,
          }),
        )}
    />`;
  }

  focusHandle(): void {
    this.renderRoot?.querySelector<HTMLElement>('.drag-handle')?.focus();
  }

  override render() {
    const indicator = html`<span class="indicator" aria-hidden="true"
      ><slot name="indicator" @slotchange=${this.#indicatorChange}
        >${this.renderIndicator?.(this.#context())}</slot
      ></span
    >`;
    const custom = this.#customTrigger();
    const zone = this.triggerZone === 'indicator' || !!custom;
    const text = html`<span
      dir=${this.contentDir || nothing}
      class="text ${this.subtitlePosition === 'inline' ? 'inline' : ''}"
    >
      <slot name="header" @slotchange=${this.#wireTrigger}>
        <slot name="title"
          >${
            this.renderHeader
              ? this.renderHeader(this.#context())
              : html`<span class="title">${this.header}</span>`
          }</slot
        >
        <slot name="subtitle"
          >${
            this.subtitle
              ? html`<span class="subtitle">${this.subtitle}</span>`
              : nothing
          }</slot
        >
      </slot>
    </span>`;
    const start = html`${this.indicatorPosition === 'start' ? indicator : nothing}
    ${this.iconPosition === 'start' ? this.#icon() : nothing}`;
    const end = html`<span aria-hidden="true">${this.countText}</span>${
        this.errorCount > 0
          ? html`<span
              class="error-badge"
              part="error-badge"
              id="${this.#id}-errors"
              >${this.errorCount === 1 ? '1 error' : `${this.errorCount} errors`}</span
            >`
          : nothing
      }<slot name="metadata"></slot
      ><slot name="badge"></slot>
      ${this.iconPosition === 'end' ? this.#icon() : nothing}
      ${this.indicatorPosition === 'end' ? indicator : nothing}`;
    return html`${unsafeHTML(`<style>:host{--war-accordion-header-lines:${Math.max(1, Math.floor(this.headerMaxLines) || 1)}}</style>`)}
      <span
        id="${this.#id}-count"
        class="sr-only"
        lang=${this.messageLocales.itemCount || nothing}
        >${this.countText}</span
      >
      <span class="full-title" role="tooltip">${this.header}</span>
      <div
        class="heading ${zone ? 'zone' : ''}"
        data-testid=${ifDefined(this.#tid('header'))}
        role="heading"
        aria-level=${this.headingLevel}
      >
        ${zone ? html`${text}` : nothing} ${this.#selectBox('start')}
        ${
          this.dragHandle
            ? html`<button
                type="button"
                class="drag-handle"
                part="drag-handle"
                aria-label=${this.handleLabel || `Reorder ${this.header}`}
                aria-pressed=${this.grabbed ? 'true' : 'false'}
                @keydown=${this.#handleKey}
              >
                <span aria-hidden="true">${'\u22EE\u22EE'}</span>
              </button>`
            : nothing
        }
        <button
          @click=${this.#click}
          ?hidden=${!!custom}
          type="button"
          part="trigger"
          data-testid=${ifDefined(this.#tid('trigger'))}
          data-state=${this.#state()['data-state']}
          data-disabled=${ifDefined(this.#state()['data-disabled'])}
          data-orientation=${this.#state()['data-orientation']}
          tabindex=${this.headerTabIndex}
          id="${this.#id}-trigger"
          aria-describedby=${[this.countText ? `${this.#id}-count` : '', this.errorCount > 0 ? `${this.#id}-errors` : ''].filter(Boolean).join(' ') || nothing}
          aria-controls="${this.#id}-panel"
          aria-expanded=${this.expanded ? 'true' : 'false'}
          aria-label=${this.getAttribute('aria-label') ?? (this.toggleLabel || (zone ? this.header : '') || nothing)}
          title=${this.headerWrap === 'truncate' || this.headerTextOverflow !== 'wrap' ? this.header : nothing}
          aria-posinset=${this.position || nothing}
          aria-setsize=${this.setSize || nothing}
          aria-busy=${this.pending ? 'true' : nothing}
          aria-disabled=${this.locked || this.readOnly ? 'true' : nothing}
          ?disabled=${this.disabled}
          @dblclick=${(event: MouseEvent) => !this.#ignored(event) && this.trigger === 'dblclick' && this.#activate()}
          @pointerenter=${this.#enter}
          @pointerleave=${this.#leave}
        >
          ${zone ? indicator : html`${start}${text}${end}`}
        </button>
        ${this.#selectBox('end')}
        <slot name="headerActions"></slot>
      </div>
      <div
        class="panel"
        part="panel"
        data-testid=${ifDefined(this.#tid('panel'))}
        data-state=${this.#state()['data-state']}
        data-disabled=${ifDefined(this.#state()['data-disabled'])}
        data-orientation=${this.#state()['data-orientation']}
        role=${this.regionRole ? 'region' : nothing}
        aria-label=${this.regionLabel || nothing}
        id="${this.#id}-panel"
        aria-busy=${this.loader && this.loadState === 'loading' ? 'true' : nothing}
        aria-labelledby=${this.regionLabel ? nothing : custom?.id || `${this.#id}-trigger`}
        hidden=${this.expanded || this.#closing ? nothing : this.hiddenUntilFound && this.keepMounted && typeof document !== 'undefined' && 'onbeforematch' in document.documentElement ? 'until-found' : ''}
        ?inert=${!this.expanded}
        @beforematch=${() => {
          if (!this.hiddenUntilFound || !this.keepMounted || this.disabled)
            return;
          this.emit('accordion-item-find', { value: this.value });
        }}
        @transitionrun=${this.#transition}
        @transitionend=${this.#transition}
      >
        <div class="panel-inner">
          <div class="panel-content" dir=${this.contentDir || nothing}>
            ${this.#shouldRender() ? this.#body() : nothing}
            <div class="footer ${this.showFooterDivider ? 'divider' : ''}">
              <slot name="footer" @slotchange=${this.#syncFooter}
                >${this.footer}</slot
              >
            </div>
          </div>
        </div>
      </div>`;
  }
}

defineWarElement('accordion-item', WarAccordionItem);
