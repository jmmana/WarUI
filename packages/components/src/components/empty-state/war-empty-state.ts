import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import {
  clamp,
  enumOr,
  toneStyles,
  WAR_TONES,
  WAR_SIZES,
  WAR_APPEARANCES,
  WAR_SHAPES,
  type WarTone,
  type WarSize,
  type WarAppearance,
  type WarShape,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';

const presets = {
  'first-use': [
    'Welcome',
    'Create your first item to get started.',
    'Create item',
    'create',
  ],
  'no-results': [
    'No results',
    'Try a different search or clear the filters.',
    'Clear filters',
    'clear-filters',
  ],
  completed: ['All done', 'There is nothing left to do.', '', ''],
  error: [
    'Something went wrong',
    'Try again or contact support.',
    'Retry',
    'retry',
  ],
  forbidden: [
    'Access needed',
    'Request access to continue.',
    'Request access',
    'request-access',
  ],
  offline: [
    'You are offline',
    'Check your connection and try again.',
    'Retry',
    'retry',
  ],
  'coming-soon': [
    'Coming soon',
    'Subscribe for updates.',
    'Subscribe',
    'subscribe',
  ],
} as const;

export type WarEmptyStateType = keyof typeof presets;
type PresetAction = (typeof presets)[WarEmptyStateType][3];
export interface WarEmptyStateActionDetail {
  action: Exclude<PresetAction, ''> | 'custom';
  source: 'user' | 'connection';
}

const images = {
  'no-data': 'M3 8h18v12H3z M7 8V4h10v4 M9 13h6',
  'no-results': 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M14 15l6 6',
  offline:
    'M3 8a15 15 0 0 1 18 0 M6 12a10 10 0 0 1 12 0 M9 16a5 5 0 0 1 6 0 M12 20h.01 M3 3l18 18',
} as const;
const icons = {
  ...images,
  check: 'M4 12l5 5L20 6',
  error: 'M12 4L2 21h20z M12 10v4 M12 17h.01',
} as const;
const text = (value: unknown): string =>
  typeof value === 'string' ? value : '';

/**
 * A message and optional actions for an empty or unavailable view.
 * @tag war-empty-state
 * @slot image - Illustration. Use empty alt text for decorative images.
 * @slot actions - Buttons or links that override the preset action.
 * @fires war-action - A preset or slotted action, or one retry when the connection returns.
 * @csspart base - Message container.
 * @csspart image - Illustration container.
 * @csspart actions - Action container.
 */
export class WarEmptyState extends WarElement {
  static override properties = {
    title: { type: String },
    description: { type: String },
    type: { type: String },
    illustration: { type: String },
    icon: { type: String },
    tone: { type: String, reflect: true },
    appearance: { type: String, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    query: { type: String },
    details: { type: String },
    helpUrl: { type: String, attribute: 'help-url' },
    date: { type: String },
    online: { attribute: false },
    loading: { type: Boolean },
    variant: { type: String, reflect: true },
    for: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    align: { type: String, reflect: true },
    maxWidth: { type: Number, attribute: 'max-width' },
    sticky: { type: Boolean, reflect: true },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    responsive: { type: Boolean, reflect: true },
    delay: { type: Number },
    transition: { type: Boolean, reflect: true },
    filled: { type: Boolean },
    showSkeleton: { state: true },
    connectionOnline: { state: true },
  };

  static override styles = [
    WarElement.styles,
    toneStyles('empty-state'),
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      section {
        text-align: center;
        overflow-wrap: anywhere;
        padding: var(--war-space-md);
      }
      section {
        display: grid;
        gap: var(--war-empty-state-gap, var(--war-space-sm));
        justify-items: center;
      }
      :host([variant='page']) section {
        min-block-size: 65vh;
        min-block-size: 65svh;
        align-content: center;
        padding: var(--war-space-xl);
      }
      :host([variant='inline']) section,
      :host([for='table']) section {
        padding: var(--war-space-sm);
      }
      :host([layout='horizontal']) section {
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
      }
      :host([layout='horizontal']) .image {
        grid-row: span 3;
      }
      :host([size='xs']) section,
      :host([size='sm']) section {
        font-size: var(--war-font-size-sm);
        padding: var(--war-space-xs);
      }
      :host([size='lg']) section,
      :host([size='xl']) section {
        font-size: var(--war-font-size-lg);
        padding: var(--war-space-lg);
      }
      :host([align='start']) section {
        justify-items: start;
        text-align: start;
      }
      :host([align='end']) section {
        justify-items: end;
        text-align: end;
      }
      :host([appearance='outlined']) section {
        border-style: dashed;
      }
      [role='status'] {
        max-inline-size: var(--war-empty-state-max-width, 65ch);
        text-wrap: pretty;
      }
      :host([sticky]) {
        position: sticky;
        inset-block-start: var(--war-empty-state-sticky-offset, 0px);
      }
      :host([responsive]) {
        container-type: inline-size;
      }
      @container (max-width: 24rem) {
        :host([responsive][layout='horizontal']) section {
          grid-template-columns: minmax(0, 1fr);
        }
        :host([responsive]) .actions {
          flex-direction: column;
        }
        :host([responsive]) svg {
          max-inline-size: 2rem;
        }
      }
      .skeleton {
        inline-size: min(18ch, 100%);
        block-size: 1em;
        background: var(--war-color-border-subtle);
        border-radius: var(--war-radius-md);
      }
      :host([transition]) section {
        min-block-size: 7rem;
      }
      :host([transition]) [role='status'],
      :host([transition]) .skeleton,
      :host([transition]) .filled {
        animation: appear 160ms ease-out;
      }
      @keyframes appear {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([transition]) [role='status'],
        :host([transition]) .skeleton,
        :host([transition]) .filled {
          animation: none;
        }
      }
      @media print {
        :host([sticky]) {
          position: static;
        }
      }
      h2,
      p {
        margin-block: 0 var(--war-space-sm);
      }
      bdi {
        unicode-bidi: isolate;
      }
      .image {
        color: var(--war-empty-state-stroke, var(--war-color-on-surface));
      }
      svg {
        inline-size: var(--war-indicator-size-xl, 3rem);
        block-size: auto;
      }
      :host([size='xs']) svg {
        inline-size: var(--war-indicator-size-xs, 1rem);
      }
      :host([size='sm']) svg {
        inline-size: var(--war-indicator-size-sm, 1.5rem);
      }
      :host([size='md']) svg {
        inline-size: var(--war-indicator-size-md, 2rem);
      }
      :host([size='lg']) svg {
        inline-size: var(--war-indicator-size-lg, 2.5rem);
      }
      :host([shape='rounded']) section {
        border-radius: var(--war-radius-md);
      }
      :host([shape='pill']) section,
      :host([shape='circle']) section {
        border-radius: var(--war-radius-full);
      }
      :host([appearance]) section {
        background: var(--war-empty-state-fill);
        color: var(--war-empty-state-text);
        border: 1px solid var(--war-empty-state-stroke);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: var(--war-space-sm);
      }
      ::slotted(img) {
        max-inline-size: 100%;
        block-size: auto;
      }
      @media (forced-colors: active) {
        svg {
          color: CanvasText;
        }
      }
    `,
  ];

  /** Overrides the preset heading. */
  declare title: string;
  /** Overrides the preset supporting message. */
  declare description: string;
  /** Content preset. Empty or unknown values show custom copy. */
  declare type: WarEmptyStateType | '';
  /** Decorative built-in illustration. */
  declare illustration: keyof typeof images | '';
  /** Decorative compact icon. Takes precedence over the built-in illustration. */
  declare icon: keyof typeof icons | '';
  /** Semantic colour role. */
  declare tone: WarTone | undefined;
  /** Surface treatment. */
  declare appearance: WarAppearance | undefined;
  /** Illustration scale. */
  declare size: WarSize | undefined;
  /** Surface corner treatment. */
  declare shape: WarShape | undefined;
  /** Query displayed as literal text when there are no results. */
  declare query: string;
  /** Expandable error details. */
  declare details: string;
  /** Optional HTTP(S) or relative link for error help. */
  declare helpUrl: string;
  /** ISO date for the coming-soon preset. */
  declare date: string;
  /** Connection override. When undefined, uses the browser connection state. */
  declare online: boolean | undefined;
  /** Replaces the preset with a loading message and suppresses actions. */
  declare loading: boolean;
  declare private connectionOnline: boolean;

  /** Page or inline spacing. */
  declare variant: 'page' | 'inline' | undefined;
  /** Compact layout for a host-provided table row and cell. */
  declare for: 'table' | undefined;
  /** Image placement relative to the copy. */
  declare layout: 'vertical' | 'horizontal' | undefined;
  /** Logical alignment of the content. */
  declare align: 'start' | 'center' | 'end' | undefined;
  /** Maximum readable width in characters. */
  declare maxWidth: number | undefined;
  /** Keep the message visible within its scroll container. */
  declare sticky: boolean;
  /** Sticky inset in pixels from block start. */
  declare stickyOffset: number | undefined;
  /** Adjust illustration and actions in narrow containers. */
  declare responsive: boolean;
  /** Milliseconds before the loading skeleton appears. */
  declare delay: number;
  /** Enable state transitions when motion is allowed. */
  declare transition: boolean;
  /** Show populated content from the default slot. */
  declare filled: boolean;
  declare private showSkeleton: boolean;
  private loadingTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    this.title = '';
    this.description = '';
    this.type = '';
    this.illustration = '';
    this.icon = '';
    this.query = '';
    this.details = '';
    this.helpUrl = '';
    this.date = '';
    this.loading = false;
    this.connectionOnline = true;
    this.sticky = false;
    this.responsive = false;
    this.delay = 0;
    this.transition = false;
    this.filled = false;
    this.showSkeleton = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.readConnection();
    if (this.loading) this.updateSkeleton();
    this.addEventListener('click', this.onSlotClick);
    view?.addEventListener('online', this.readConnection);
    view?.addEventListener('offline', this.readConnection);
    this.disposables.add(() => {
      clearTimeout(this.loadingTimer);
      this.removeEventListener('click', this.onSlotClick);
      view?.removeEventListener('online', this.readConnection);
      view?.removeEventListener('offline', this.readConnection);
    });
  }

  private readonly readConnection = (): void => {
    this.connectionOnline =
      this.ownerDocument.defaultView?.navigator.onLine ?? true;
  };

  private get resolvedOnline(): boolean {
    return typeof this.online === 'boolean'
      ? this.online
      : this.connectionOnline;
  }

  private updateSkeleton(): void {
    clearTimeout(this.loadingTimer);
    const delay = clamp(this.delay, 0, 5000);
    this.showSkeleton = this.loading === true && delay === 0;
    if (this.loading === true && delay > 0 && this.isConnected) {
      this.loadingTimer = setTimeout(() => {
        this.showSkeleton = true;
      }, delay);
    }
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    this.variant = enumOr(this.variant, ['page', 'inline'] as const, undefined);
    this.for = enumOr(this.for, ['table'] as const, undefined);
    this.layout = enumOr(
      this.layout,
      ['horizontal', 'vertical'] as const,
      undefined,
    );
    this.align = enumOr(
      this.align,
      ['start', 'center', 'end'] as const,
      undefined,
    );
    if (changed.has('stickyOffset')) {
      if (this.stickyOffset === undefined)
        this.style.removeProperty('--war-empty-state-sticky-offset');
      else
        this.style.setProperty(
          '--war-empty-state-sticky-offset',
          `${clamp(this.stickyOffset, 0, 1000)}px`,
        );
    }
    if (changed.has('loading') || changed.has('delay')) this.updateSkeleton();
    this.tone = enumOr(this.tone, WAR_TONES, undefined);
    this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    this.size = enumOr(this.size, WAR_SIZES, undefined);
    this.shape = enumOr(this.shape, WAR_SHAPES, undefined);
    if (
      this.hasUpdated &&
      this.isConnected &&
      this.type === 'offline' &&
      !this.hidden &&
      !this.loading &&
      this.ownerDocument.visibilityState !== 'hidden' &&
      this.resolvedOnline &&
      (changed.has('online') || changed.has('connectionOnline'))
    ) {
      const wasOnline = changed.has('online')
        ? changed.get('online')
        : this.online;
      const browserWasOnline = changed.has('connectionOnline')
        ? changed.get('connectionOnline')
        : this.connectionOnline;
      if ((wasOnline ?? browserWasOnline) === false)
        this.action('retry', 'connection');
    }
  }

  private action(
    action: WarEmptyStateActionDetail['action'],
    source: WarEmptyStateActionDetail['source'],
  ): void {
    this.emit<WarEmptyStateActionDetail>('action', { action, source });
  }

  private readonly onSlotClick = (event: MouseEvent): void => {
    if (
      this.loading ||
      !event
        .composedPath()
        .some(
          (node) =>
            node instanceof Element &&
            node.parentElement === this &&
            node.getAttribute('slot') === 'actions',
        )
    )
      return;
    const control = event
      .composedPath()
      .find(
        (node): node is Element =>
          node instanceof Element &&
          node.matches('button, a[href], war-button'),
      );
    if (
      control &&
      !event.defaultPrevented &&
      !control.hasAttribute('disabled') &&
      control.getAttribute('aria-disabled') !== 'true'
    )
      this.action('custom', 'user');
  };

  private get safeHelp(): string {
    const value = text(this.helpUrl).trim();
    if (!value) return '';
    try {
      const url = new URL(value, this.ownerDocument.baseURI);
      return url.protocol === 'http:' || url.protocol === 'https:'
        ? url.href
        : '';
    } catch {
      return '';
    }
  }

  private get formattedDate(): string {
    const value = text(this.date);
    if (!/^\d{4}-\d{2}-\d{2}(?:T.+)?$/.test(value)) return '';
    const date = new Date(value);
    if (!Number.isFinite(date.valueOf())) return '';
    const locale =
      this.lang ||
      this.closest('[lang]')?.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang;
    const options =
      value.length === 10
        ? ({ dateStyle: 'long', timeZone: 'UTC' } as const)
        : ({ dateStyle: 'long', timeStyle: 'short' } as const);
    try {
      return new Intl.DateTimeFormat(locale || undefined, options).format(date);
    } catch {
      return new Intl.DateTimeFormat(undefined, options).format(date);
    }
  }

  protected override render() {
    const preset =
      typeof this.type === 'string' && Object.hasOwn(presets, this.type)
        ? presets[this.type as WarEmptyStateType]
        : undefined;
    const [heading, message, label, action] = preset ?? ['', '', '', ''];
    const title = text(this.title) || heading;
    const description = text(this.description) || message;
    const query = this.type === 'no-results' ? text(this.query) : '';
    const help = this.type === 'error' ? this.safeHelp : '';
    const details = this.type === 'error' ? text(this.details) : '';
    const date = this.type === 'coming-soon' ? this.formattedDate : '';
    const icon = enumOr(
      this.icon,
      ['check', 'error', 'no-data', 'no-results', 'offline'],
      undefined,
    );
    const image = enumOr(
      this.illustration,
      ['no-data', 'no-results', 'offline'],
      undefined,
    );
    const art = icon ? icons[icon] : image ? images[image] : undefined;

    const styles = styleMap({
      '--war-empty-state-max-width':
        this.maxWidth === undefined
          ? undefined
          : `${clamp(this.maxWidth, 12, 100, 65)}ch`,
    });
    return html`<section
      part="base"
      aria-busy=${String(this.loading === true)}
      style=${styles}
    >
      ${
        this.loading === true
          ? html`<p role="status">Loading…</p>
              ${this.showSkeleton ? html`<div class="skeleton" aria-hidden="true"></div>` : nothing}`
          : this.filled === true
            ? html`<div class="filled"><slot></slot></div>`
            : html` <div class="image" part="image">
                  <slot name="image"
                    >${
                      art
                        ? html` <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.5"
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d=${art}></path>
                          </svg>`
                        : nothing
                    }</slot
                  >
                </div>
                <div role="status">
                  ${title ? html`<h2 part="title">${title}</h2>` : nothing}
                  ${description ? html`<p part="description">${description}</p>` : nothing}
                  ${query ? html`<p><bdi>${query}</bdi></p>` : nothing}
                  ${date ? html`<p><time datetime=${this.date}>${date}</time></p>` : nothing}
                </div>
                ${
                  details
                    ? html`<details>
                        <summary>Details</summary>
                        <p>${details}</p>
                      </details>`
                    : nothing
                }
                <div part="actions" class="actions">
                  <slot name="actions">
                    ${action ? html`<button type="button" @click=${() => this.action(action, 'user')}>${label}</button>` : nothing}
                    ${help ? html`<a href=${help}>Get help</a>` : nothing}
                  </slot>
                </div>`
      }
    </section>`;
  }
}

defineWarElement('empty-state', WarEmptyState);
declare global {
  interface HTMLElementTagNameMap {
    'war-empty-state': WarEmptyState;
  }
  interface HTMLElementEventMap {
    'war-action': CustomEvent<WarEmptyStateActionDetail>;
  }
}
