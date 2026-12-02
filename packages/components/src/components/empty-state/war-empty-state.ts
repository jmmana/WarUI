import { css, html, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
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
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.readConnection();
    this.addEventListener('click', this.onSlotClick);
    view?.addEventListener('online', this.readConnection);
    view?.addEventListener('offline', this.readConnection);
    this.disposables.add(() => {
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

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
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

    return html`<section part="base" aria-busy=${String(this.loading === true)}>
      ${
        this.loading === true
          ? html`<p role="status">Loading…</p>`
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
