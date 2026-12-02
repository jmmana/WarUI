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

export const warEmptyStateTokens = {
  background: '--war-empty-state-background',
  color: '--war-empty-state-color',
  border: '--war-empty-state-border',
  padding: '--war-empty-state-padding',
  gap: '--war-empty-state-gap',
  radius: '--war-empty-state-radius',
  elevation: '--war-empty-state-elevation',
  illustrationColor: '--war-empty-state-illustration-color',
  fontSize: '--war-empty-state-font-size',
  fontWeight: '--war-empty-state-font-weight',
} as const;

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
export interface WarEmptyStatePreset {
  title?: string;
  description?: string;
  type?: WarEmptyStateType;
}
export type WarEmptyStateDataState =
  'loading' | 'error' | 'empty' | 'no-results' | 'filled';
export interface WarEmptyStateBinding {
  items?: readonly unknown[];
  state?: WarEmptyStateDataState;
  filtered?: boolean;
}
export interface WarEmptyStateLink {
  label: string;
  href: string;
}
export interface WarEmptyStateStep {
  label: string;
  done?: boolean;
}
export interface WarEmptyStateActionDetail {
  action:
    | Exclude<PresetAction, ''>
    | 'custom'
    | 'import'
    | 'sample'
    | 'suggestion'
    | 'support'
    | 'dismiss'
    | 'undo'
    | 'tutorial';
  source: 'user' | 'connection' | 'timer';
  context?: unknown;
  value?: string;
  files?: readonly File[];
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
 * @slot empty - Alternate supporting content, with the body slot as a fallback.
 * @slot tooltip - Supplementary tooltip content supplied by the host.
 * @slot title - Alternate heading.
 * @slot body - Alternate supporting content.
 * @slot actions - Buttons or links that override the preset action.
 * @fires war-action - A preset or slotted action, or one retry when the connection returns.
 * @fires war-show - The empty view became visible.
 * @fires war-hide - The empty view was hidden.
 * @fires war-interaction - Action name and source, with no context or files.
 * @csspart base - Message container.
 * @csspart illustration - Illustration container.
 * @csspart action - Action container.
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
    canCreate: { attribute: false },
    createReason: { type: String, attribute: 'create-reason' },
    createDenied: { type: String, attribute: 'create-denied' },
    importEnabled: { type: Boolean, attribute: 'import-enabled' },
    filterCount: { type: Number, attribute: 'filter-count' },
    suggestions: { attribute: false },
    steps: { attribute: false },
    helpLinks: { attribute: false },
    media: { attribute: false },
    support: { attribute: false },
    dismissible: { type: Boolean },
    persistKey: { type: String, attribute: 'persist-key' },
    retryIn: { type: Number, attribute: 'retry-in' },
    undo: { type: Number },
    actionContext: { attribute: false },
    dismissed: { state: true },
    remaining: { state: true },
    undoActive: { state: true },
    mediaOpen: { state: true },
    items: { attribute: false },
    autoShow: { type: Boolean, attribute: 'auto-show' },
    state: { type: String },
    filtered: { type: Boolean },
    audience: { type: String },
    context: { type: String },
    audiencePresets: { attribute: false },
    printMode: { type: String, attribute: 'print-mode', reflect: true },
    boundData: { state: true },
    shown: { state: true },
    registryVersion: { state: true },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    palette: { type: String, reflect: true },
    fontScale: { type: String, attribute: 'font-scale', reflect: true },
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
      section {
        background: var(--war-empty-state-background, var(--war-color-surface));
        color: var(--war-empty-state-color, var(--war-color-on-surface));
        border-color: var(--war-empty-state-border, var(--war-color-border));
        padding: var(
          --war-empty-state-padding,
          var(--war-control-padding-inline, var(--war-space-md))
        );
        border-radius: var(--war-empty-state-radius, 0);
        box-shadow: var(--war-empty-state-elevation, var(--war-elevation-none));
        font-size: var(--war-empty-state-font-size, var(--war-font-size-md));
      }
      :host([appearance]) section {
        background: var(
          --war-empty-state-background,
          var(--war-empty-state-fill)
        );
        color: var(--war-empty-state-color, var(--war-empty-state-text));
        border-color: var(
          --war-empty-state-border,
          var(--war-empty-state-stroke)
        );
      }
      h2 {
        font-weight: var(
          --war-empty-state-font-weight,
          var(--war-font-weight-semibold)
        );
      }
      time {
        font-variant-numeric: tabular-nums;
      }
      .image {
        color: var(
          --war-empty-state-illustration-color,
          var(--war-empty-state-stroke, currentColor)
        );
      }
      :host([density='compact']) section {
        padding: var(--war-empty-state-padding, var(--war-space-xs));
      }
      :host([density='comfortable']) section {
        padding: var(--war-empty-state-padding, var(--war-space-md));
      }
      :host([density='spacious']) section {
        padding: var(--war-empty-state-padding, var(--war-space-xl));
      }
      :host([font-scale='small']) section {
        font-size: var(--war-empty-state-font-size, var(--war-font-size-sm));
      }
      :host([font-scale='large']) section {
        font-size: var(--war-empty-state-font-size, var(--war-font-size-lg));
      }
      :host([theme='high-contrast']) section {
        border: 2px solid var(--war-empty-state-border, var(--war-color-border));
      }
      :host([theme='high-contrast']) :focus-visible {
        outline-width: 3px;
      }
      :host([palette='sequential']) {
        --war-empty-state-palette-art: var(--war-color-primary);
        --war-empty-state-palette-action: var(--war-color-secondary);
      }
      :host([palette='diverging']) {
        --war-empty-state-palette-art: var(--war-color-warning);
        --war-empty-state-palette-action: var(--war-color-info);
      }
      :host([palette='categorical']) {
        --war-empty-state-palette-art: var(--war-color-info);
        --war-empty-state-palette-action: var(--war-color-primary);
      }
      :host([palette]) .image {
        color: var(
          --war-empty-state-illustration-color,
          var(--war-empty-state-palette-art)
        );
      }
      :host([palette]) button {
        border-color: var(--war-empty-state-palette-action);
      }
      :host(:hover) {
        --war-empty-state-hovered: 1;
      }
      :host(:focus-within) {
        --war-empty-state-focused: 1;
      }
      @media print {
        :host([print-mode='hide']) {
          display: none;
        }
        :host([print-mode='message']) .actions,
        :host([print-mode='message']) .guidance {
          display: none;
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
  /** Table layout or the ID of a host that supplies binding events. */
  declare for: string | undefined;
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

  /** Set false to hide or disable the create action. */
  declare canCreate: boolean | undefined;
  /** Explanation shown when creation is restricted. */
  declare createReason: string;
  /** Choose whether a disallowed create action is hidden or disabled. */
  declare createDenied: 'hide' | 'disable';
  /** Offer file import and sample data, forwarding the selection to the host. */
  declare importEnabled: boolean;
  /** Number of filters to include in the clear action label. */
  declare filterCount: number;
  /** Host-provided search alternatives. */
  declare suggestions: readonly string[] | undefined;
  /** Host-provided checklist labels and completion. */
  declare steps: readonly WarEmptyStateStep[] | undefined;
  /** Available help destinations. */
  declare helpLinks: readonly WarEmptyStateLink[] | undefined;
  /** On-demand tutorial video resource. */
  declare media: WarEmptyStateLink | undefined;
  /** Label for a support action. The context is forwarded to the host. */
  declare support: string;
  /** Allow dismissal by the user. */
  declare dismissible: boolean;
  /** Optional local-storage identifier for dismissal. */
  declare persistKey: string;
  /** Delay before one automatic retry, in milliseconds. */
  declare retryIn: number;
  /** Time to offer undo, in milliseconds. */
  declare undo: number;
  /** Host data attached to action events. */
  declare actionContext: unknown;
  declare private dismissed: boolean;
  declare private remaining: number;
  declare private undoActive: boolean;
  declare private mediaOpen: boolean;
  private retryTimer?: ReturnType<typeof setInterval>;
  private undoTimer?: ReturnType<typeof setTimeout>;

  /** Collection whose length controls the state when autoShow is enabled. */
  declare items: readonly unknown[] | undefined;
  declare autoShow: boolean;
  /** Explicit state overrides the collection and host binding. */
  declare state: WarEmptyStateDataState | undefined;
  declare filtered: boolean;
  /** Host-selected audience key. Holds no role or tenant identifiers by default. */
  declare audience: string;
  /** Key of a preset registered with registerPreset. */
  declare context: string;
  /** Host-provided audience overrides. */
  declare audiencePresets:
    Readonly<Record<string, WarEmptyStatePreset>> | undefined;
  /** Choose full output, message without actions, or hide in print. */
  declare printMode: 'full' | 'message' | 'hide' | undefined;
  declare private boundData: WarEmptyStateBinding | undefined;
  declare private shown: boolean;
  declare private registryVersion: number;
  private readonly presetsByContext = new Map<string, WarEmptyStatePreset>();
  private bindingTarget: Element | null = null;
  private visible = false;

  /** Scoped theme. Omit to inherit the surrounding theme. */
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;
  /** Layout density, independent of illustration scale. */
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  /** Named illustration colour scale. */
  declare palette: 'sequential' | 'diverging' | 'categorical' | undefined;
  /** Text scale, independent of illustration size. */
  declare fontScale: 'small' | 'normal' | 'large' | undefined;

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
    this.createReason = '';
    this.createDenied = 'hide';
    this.importEnabled = false;
    this.filterCount = 0;
    this.support = '';
    this.dismissible = false;
    this.persistKey = '';
    this.retryIn = 0;
    this.undo = 0;
    this.dismissed = false;
    this.remaining = 0;
    this.undoActive = false;
    this.mediaOpen = false;
    this.autoShow = false;
    this.filtered = false;
    this.audience = '';
    this.context = '';
    this.shown = true;
    this.registryVersion = 0;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.readConnection();
    if (this.dataState === 'loading') this.updateSkeleton();
    if (this.hasUpdated) {
      this.startActionTimers();
      this.bindTarget();
    }
    this.addEventListener('click', this.onSlotClick);
    view?.addEventListener('online', this.readConnection);
    view?.addEventListener('offline', this.readConnection);
    this.disposables.add(() => {
      this.bindingTarget?.removeEventListener(
        'war-empty-state-data',
        this.onBinding,
      );
      this.bindingTarget = null;
      clearTimeout(this.loadingTimer);
      clearInterval(this.retryTimer);
      clearTimeout(this.undoTimer);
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
    this.showSkeleton = this.dataState === 'loading' && delay === 0;
    if (this.dataState === 'loading' && delay > 0 && this.isConnected) {
      this.loadingTimer = setTimeout(() => {
        this.showSkeleton = true;
      }, delay);
    }
  }

  /** Request that the host clear search and filter selections. */
  clearFilters(): void {
    this.action('clear-filters', 'user');
  }

  /** Restore a dismissed state and clear its stored dismissal. */
  resetDismissal(): void {
    this.dismissed = false;
    this.saveDismissal(false);
  }

  private get dismissalKey(): string {
    const key = text(this.persistKey).trim();
    return key ? `war-empty-state:${key}` : '';
  }

  private saveDismissal(dismissed: boolean): void {
    if (!this.dismissalKey) return;
    try {
      const storage = this.ownerDocument.defaultView?.localStorage;
      if (dismissed) storage?.setItem(this.dismissalKey, 'true');
      else storage?.removeItem(this.dismissalKey);
    } catch {
      // Dismissal remains available when storage is restricted.
    }
  }

  private readDismissal(): boolean {
    try {
      return (
        !!this.dismissalKey &&
        this.ownerDocument.defaultView?.localStorage.getItem(
          this.dismissalKey,
        ) === 'true'
      );
    } catch {
      return false;
    }
  }

  private startActionTimers(): void {
    clearInterval(this.retryTimer);
    clearTimeout(this.undoTimer);
    const retry = clamp(this.retryIn, 0, 3_600_000);
    const undo = clamp(this.undo, 0, 3_600_000);
    this.remaining =
      this.type === 'error' && !this.loading ? Math.ceil(retry / 1000) : 0;
    this.undoActive = undo > 0 && !this.loading;
    if (!this.isConnected) return;
    if (this.remaining) {
      const deadline = Date.now() + retry;
      this.retryTimer = setInterval(
        () => {
          this.remaining = Math.max(
            0,
            Math.ceil((deadline - Date.now()) / 1000),
          );
          if (this.remaining) return;
          clearInterval(this.retryTimer);
          if (!this.hidden && !this.dismissed) this.action('retry', 'timer');
        },
        Math.min(retry, 1000),
      );
    }
    if (this.undoActive)
      this.undoTimer = setTimeout(() => {
        this.undoActive = false;
      }, undo);
  }

  private readonly onDrop = (event: DragEvent): void => {
    event.preventDefault();
    this.importFiles(event.dataTransfer?.files);
  };

  private importFiles(files: FileList | null | undefined): void {
    if (files?.length)
      this.action('import', 'user', { files: Array.from(files) });
  }

  /** Register or replace a preset scoped to this component. */
  registerPreset(key: string, preset: WarEmptyStatePreset): void {
    if (text(key).trim() && preset && typeof preset === 'object') {
      this.presetsByContext.set(key, { ...preset });
      this.registryVersion++;
    }
  }

  /** Allow the view to appear when its data state permits. */
  show(): void {
    this.shown = true;
  }

  /** Hide the view until show() is called. */
  hide(): void {
    this.shown = false;
  }

  private readonly onBinding = (event: Event): void => {
    if (!(event instanceof CustomEvent) || event.target !== this.bindingTarget)
      return;
    const detail: unknown = event.detail;
    if (typeof detail === 'object' && detail !== null) this.boundData = detail;
  };

  private bindTarget(): void {
    this.bindingTarget?.removeEventListener(
      'war-empty-state-data',
      this.onBinding,
    );
    this.boundData = undefined;
    const root = this.getRootNode();
    const id = text(this.for).trim();
    this.bindingTarget =
      id && id !== 'table'
        ? root === this.ownerDocument
          ? this.ownerDocument.getElementById(id)
          : root instanceof ShadowRoot
            ? root.getElementById(id)
            : null
        : null;
    this.bindingTarget?.addEventListener(
      'war-empty-state-data',
      this.onBinding,
    );
  }

  private get dataState(): WarEmptyStateDataState | undefined {
    const states = [
      'loading',
      'error',
      'empty',
      'no-results',
      'filled',
    ] as const;
    if (this.loading === true) return 'loading';
    const explicit =
      enumOr(this.state, states, undefined) ??
      enumOr(this.boundData?.state, states, undefined);
    if (explicit) return explicit;
    const items = this.items ?? this.boundData?.items;
    if (
      this.filled ||
      ((this.autoShow || this.bindingTarget) &&
        Array.isArray(items) &&
        items.length)
    )
      return 'filled';
    if (this.filtered || this.boundData?.filtered === true) return 'no-results';
    return (this.autoShow || this.bindingTarget) && Array.isArray(items)
      ? 'empty'
      : undefined;
  }

  private get canRender(): boolean {
    return (
      !this.hidden &&
      this.shown &&
      !(this.dismissed && this.dismissible) &&
      !(this.dataState === 'filled' && this.filled !== true)
    );
  }

  protected override updated(): void {
    const visible = this.canRender;
    this.dataset.state = this.dataState ?? (visible ? 'empty' : 'hidden');
    if (visible === this.visible) return;
    this.visible = visible;
    this.emit(visible ? 'show' : 'hide', { state: this.dataState ?? 'empty' });
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('persistKey')) this.dismissed = this.readDismissal();
    if (
      changed.has('retryIn') ||
      changed.has('undo') ||
      changed.has('type') ||
      changed.has('loading')
    )
      this.startActionTimers();
    if (changed.has('media')) this.mediaOpen = false;
    this.theme = enumOr(
      this.theme,
      ['light', 'dark', 'auto', 'high-contrast'] as const,
      undefined,
    );
    this.density = enumOr(
      this.density,
      ['compact', 'comfortable', 'spacious'] as const,
      undefined,
    );
    this.palette = enumOr(
      this.palette,
      ['sequential', 'diverging', 'categorical'] as const,
      undefined,
    );
    this.fontScale = enumOr(
      this.fontScale,
      ['small', 'normal', 'large'] as const,
      undefined,
    );
    this.variant = enumOr(this.variant, ['page', 'inline'] as const, undefined);
    if (changed.has('for')) {
      const target = text(this.for).trim();
      this.for = target && !/\s/.test(target) ? target : undefined;
      this.bindTarget();
    }
    this.printMode = enumOr(
      this.printMode,
      ['full', 'message', 'hide'] as const,
      undefined,
    );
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
    if (
      changed.has('loading') ||
      changed.has('delay') ||
      changed.has('state') ||
      changed.has('boundData')
    )
      this.updateSkeleton();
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
    extra: Pick<WarEmptyStateActionDetail, 'value' | 'files'> = {},
  ): void {
    if (action === 'retry' && source === 'user') {
      clearInterval(this.retryTimer);
      this.remaining = 0;
    }
    const detail: WarEmptyStateActionDetail = {
      action,
      source,
      ...(this.actionContext === undefined
        ? {}
        : { context: this.actionContext }),
      ...extra,
    };
    this.emit('action', detail);
    this.emit('interaction', { action, source });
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

  private safeUrl(input: unknown): string {
    const value = text(input).trim();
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

  private renderGuidance() {
    const suggestions = Array.isArray(this.suggestions)
      ? this.suggestions.filter(
          (item): item is string => typeof item === 'string' && !!item.trim(),
        )
      : [];
    const steps = Array.isArray(this.steps)
      ? (this.steps as readonly WarEmptyStateStep[]).filter((step) =>
          text(step?.label).trim(),
        )
      : [];
    const links = Array.isArray(this.helpLinks)
      ? (this.helpLinks as readonly WarEmptyStateLink[]).flatMap((link) => {
          const href = this.safeUrl(link?.href);
          return text(link?.label).trim() && href
            ? [{ label: link.label, href }]
            : [];
        })
      : [];
    const video = this.safeUrl(this.media?.href);
    const support = text(this.support);
    return html`
      ${
        this.importEnabled === true
          ? html`<div
              class="actions"
              @dragover=${(event: DragEvent) => event.preventDefault()}
              @drop=${this.onDrop}
            >
              <label
                >Import files
                <input
                  type="file"
                  multiple
                  @change=${(event: Event) => this.importFiles((event.currentTarget as HTMLInputElement).files)}
              /></label>
              <button
                type="button"
                @click=${() => this.action('sample', 'user')}
              >
                Use sample data
              </button>
            </div>`
          : nothing
      }
      ${
        suggestions.length
          ? html`<ul aria-label="Suggestions">
              ${suggestions.map((item) => html`<li><button type="button" @click=${() => this.action('suggestion', 'user', { value: item })}>${item}</button></li>`)}
            </ul>`
          : nothing
      }
      ${
        steps.length
          ? html`<ul aria-label="Getting started">
              ${steps.map((step) => html`<li>${step.done === true ? 'Complete' : 'To do'}: ${step.label}</li>`)}
            </ul>`
          : nothing
      }
      ${
        links.length
          ? html`<ul aria-label="Help">
              ${links.map((link) => {
                const external =
                  new URL(link.href).origin !==
                  this.ownerDocument.location?.origin;
                return html`<li>
                  <a
                    href=${link.href}
                    rel=${external ? 'noopener noreferrer' : nothing}
                    >${link.label}${external ? ' (external link)' : ''}</a
                  >
                </li>`;
              })}
            </ul>`
          : nothing
      }
      ${
        video
          ? this.mediaOpen
            ? html`<video
                src=${video}
                controls
                preload="none"
                aria-label=${text(this.media?.label) || 'Tutorial'}
              ></video>`
            : html`<button
                type="button"
                @click=${() => {
                  this.mediaOpen = true;
                  this.action('tutorial', 'user');
                }}
              >
                ${text(this.media?.label) || 'Open tutorial'}
              </button>`
          : nothing
      }
      ${support ? html`<button type="button" @click=${() => this.action('support', 'user')}>${support}</button>` : nothing}
      ${
        this.dismissible === true
          ? html`<button
              type="button"
              @click=${() => {
                this.dismissed = true;
                this.saveDismissal(true);
                this.action('dismiss', 'user');
              }}
            >
              Dismiss
            </button>`
          : nothing
      }
      ${this.remaining ? html`<p>Retrying in ${this.remaining} s</p>` : nothing}
      ${
        this.undoActive
          ? html`<button
              type="button"
              @click=${() => {
                this.undoActive = false;
                clearTimeout(this.undoTimer);
                this.action('undo', 'user');
              }}
            >
              Undo
            </button>`
          : nothing
      }
    `;
  }

  protected override render() {
    if (!this.canRender) return nothing;
    const state = this.dataState;
    const loading = state === 'loading';
    const scoped = this.presetsByContext.get(this.context);
    const audience =
      this.audiencePresets && Object.hasOwn(this.audiencePresets, this.audience)
        ? this.audiencePresets[this.audience]
        : undefined;
    const type =
      state === 'error' || state === 'no-results'
        ? state
        : (audience?.type ?? scoped?.type ?? this.type);
    const preset =
      typeof type === 'string' && Object.hasOwn(presets, type)
        ? presets[type as WarEmptyStateType]
        : undefined;
    const [heading, message, label, action] = preset ?? [
      state === 'empty' ? 'No items' : '',
      '',
      '',
      '',
    ];
    const restricted = action === 'create' && this.canCreate === false;
    const actionLabel =
      action === 'clear-filters' && this.filterCount > 0
        ? `${label} (${Math.floor(clamp(this.filterCount, 0, 10000))})`
        : label;
    const title =
      text(this.title) ||
      text(audience?.title) ||
      text(scoped?.title) ||
      heading;
    const description =
      text(this.description) ||
      text(audience?.description) ||
      text(scoped?.description) ||
      message;
    const query = type === 'no-results' ? text(this.query) : '';
    const help = type === 'error' ? this.safeUrl(this.helpUrl) : '';
    const details = type === 'error' ? text(this.details) : '';
    const date = type === 'coming-soon' ? this.formattedDate : '';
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
      aria-busy=${String(loading)}
      style=${styles}
    >
      ${
        loading
          ? html`<p role="status">Loading…</p>
              ${this.showSkeleton ? html`<div class="skeleton" aria-hidden="true"></div>` : nothing}`
          : this.filled === true
            ? html`<div class="filled"><slot></slot></div>`
            : html` <div class="image" part="image illustration">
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
                  <slot name="title"
                    >${title ? html`<h2 part="title">${title}</h2>` : nothing}</slot
                  >
                  <slot name="empty"
                    ><slot name="body"
                      >${description ? html`<p part="description">${description}</p>` : nothing}</slot
                    ></slot
                  >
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
                <div part="actions action" class="actions">
                  <slot name="actions">
                    ${
                      action && (!restricted || this.createDenied === 'disable')
                        ? html`
                            <button
                              type="button"
                              ?disabled=${restricted}
                              @click=${() => this.action(action, 'user')}
                            >
                              ${actionLabel}
                            </button>
                          `
                        : nothing
                    }
                    ${help ? html`<a href=${help}>Get help</a>` : nothing}
                  </slot>
                </div>
                ${restricted && text(this.createReason) ? html`<p>${this.createReason}</p>` : nothing}
                <slot name="tooltip"></slot>
                <div class="guidance">${this.renderGuidance()}</div>`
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
