import {
  css,
  html,
  nothing,
  svg,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr } from '../../base/variants.js';
import {
  RESOLVER_TTL_MS,
  clearFailure,
  clearResolved,
  colorFromName,
  getInitials,
  hasRecentFailure,
  isSafeImageSource,
  isSafeSrcset,
  getInitialsWithRules,
  normalizeInitials,
  parseFocalPoint,
  recordFailure,
  resolveCached,
  resolveCrossOrigin,
  resolveKind,
  resolveReferrerPolicy,
  resolveSprite,
  teamTiles,
  type ResolvedSprite,
  type TeamTile,
  type WarAvatarCrossOrigin,
  type WarAvatarKind,
  type WarAvatarMember,
  type WarAvatarNameRules,
  type WarAvatarReferrerPolicy,
  type WarAvatarResolver,
  type WarAvatarSprite,
} from './avatar-helpers.js';

const PLACEHOLDERS = ['skeleton', 'blur', 'none'] as const;
const MAX_PLACEHOLDER_DELAY = 10_000;
const DEFAULT_ANONYMOUS_LABEL = 'Anonymous user';

export type WarAvatarState = 'idle' | 'loading' | 'loaded' | 'error';
export type WarAvatarPlaceholder = (typeof PLACEHOLDERS)[number];
export type WarAvatarFallbackKind = 'initials' | 'icon';
export type WarAvatarErrorReason =
  | 'load'
  | 'cached'
  | 'invalid-src'
  | 'resolver'
  | 'sprite';

export interface WarAvatarErrorDetail {
  src: string;
  reason: WarAvatarErrorReason;
}

export interface WarAvatarLoadDetail {
  src: string;
}

export interface WarAvatarFallbackDetail {
  kind: WarAvatarFallbackKind;
}

export interface WarAvatarStatusChangeDetail {
  state: WarAvatarState;
  previous: WarAvatarState;
}

export interface WarAvatarClickDetail {
  name: string;
  kind: WarAvatarKind;
}

/** Typed payloads of every event of `war-avatar`. */
export interface WarAvatarEventMap {
  'war-load': CustomEvent<WarAvatarLoadDetail>;
  'war-error': CustomEvent<WarAvatarErrorDetail>;
  'war-fallback': CustomEvent<WarAvatarFallbackDetail>;
  'war-status-change': CustomEvent<WarAvatarStatusChangeDetail>;
  'war-click': CustomEvent<WarAvatarClickDetail>;
}

/**
 * Avatar that shows a picture and falls back to initials or an icon.
 * @tag war-avatar
 * @attr {string} src - Image URL. Only relative, http(s), blob and `data:image/` URLs are loaded; anything else raises `war-error` and shows the fallback.
 * @attr {string} alt - Accessible name. Without it the `name` is used. With neither, the avatar is decorative (`aria-hidden`).
 * @attr {string} name - Person name; source of the initials and of the colour.
 * @attr {string} initials - Explicit initials (at most two characters) that override the name.
 * @attr {string} fallback-icon - Text or glyph shown instead of the built-in icon when neither image nor name is available. Use the `icon` slot for markup.
 * @attr {boolean} loading - Set by the component while the image loads (read-only).
 * @attr {WarAvatarPlaceholder} placeholder - Shown while loading: `skeleton | blur | none`. Invalid values fall back to `skeleton`.
 * @attr {number} placeholder-delay - Milliseconds to wait before the placeholder shows, so fast loads never flash. Default 100.
 * @attr {string} srcset - Image candidates for pixel densities and widths; the browser picks one.
 * @attr {string} sizes - Display size hint used together with `srcset`.
 * @attr {boolean} lazy - Defer loading until the avatar is near the viewport.
 * @attr {boolean} color-from-name - Use a stable background colour derived from `name` for the fallback.
 * @attr {string} identity - Email or id passed to `resolver` when no `src` is set.
 * @attr {string} focal-point - Percentages `"x% y%"` (0–100) that stay visible when the image is cropped. Out-of-range values are clamped.
 * @attr {WarAvatarCrossOrigin} cross-origin - `anonymous | use-credentials`. Omitted by default.
 * @attr {WarAvatarReferrerPolicy} referrer-policy - Referrer policy of the image request. Default `strict-origin-when-cross-origin`.
 * @attr {string} label - Visible name shown beside the avatar (list-row layout). Truncates with an ellipsis.
 * @attr {string} subtitle - Secondary line under the label. Optional.
 * @attr {boolean} anonymous - Anonymous or removed user: shows a neutral icon and never uses `src`, `name`, `initials` or `identity`.
 * @attr {string} anonymous-label - Translatable accessible name of an anonymous avatar. Default "Anonymous user".
 * @attr {WarAvatarKind} kind - `person | bot | system`. Bots and system accounts get a distinct shape and a mark. Unknown values mean `person`.
 * @attr {string} kind-label - Translatable word appended to the accessible name of a bot or system account. Default is the kind.
 * @attr {string} initials-locale - BCP 47 tag; family-name-first locales (such as `ja`, `zh`, `ko`) put the family initial first. Unknown tags are ignored.
 * @attr {number} index - Zero-based tile of `sprite`, read row by row.
 * @attr {boolean} interactive - Makes the avatar a keyboard-operable button (Enter and Space) that raises `war-click`.
 * @prop {WarAvatarNameRules} nameRules - Rules for particles, prefixes and hyphens used to derive initials.
 * @prop {WarAvatarMember[]} members - Team avatar: a collage of up to four tiles (more than four show `+N`). Takes precedence over `src`.
 * @prop {WarAvatarSprite} sprite - Sprite sheet `{ src, columns, rows }`; one request serves many avatars. Used when `src` and `srcset` are empty.
 * @slot icon - Custom fallback icon, shown when there is neither image nor name.
 * @slot mark - Custom mark of a bot or system account.
 * @fires {CustomEvent<{src:string}>} war-load - The image loaded.
 * @fires {CustomEvent<{src:string,reason:string}>} war-error - The image could not be used.
 * @fires {CustomEvent<{kind:string}>} war-fallback - A fallback became visible (`initials | icon`).
 * @fires {CustomEvent<{state:string,previous:string}>} war-status-change - The load state changed.
 * @fires {CustomEvent<{name:string,kind:string}>} war-click - The avatar was clicked or activated by keyboard.
 * @csspart frame - Sized wrapper of the picture and the mark.
 * @csspart mark - Mark of a bot or system account.
 * @csspart team - Collage of a team avatar.
 * @csspart tile - One tile of a team avatar.
 * @csspart text - Label and subtitle column.
 * @csspart label - Visible name.
 * @csspart subtitle - Secondary line.
 * @csspart base - Round or square frame.
 * @csspart image - The picture.
 * @csspart placeholder - Loading placeholder.
 * @csspart initials - Initials text.
 * @csspart icon - Fallback icon wrapper.
 * @cssprop --war-avatar-size - Width and height.
 * @cssprop --war-avatar-radius - Corner radius; circle by default.
 * @cssprop --war-avatar-background - Fallback background.
 * @cssprop --war-avatar-foreground - Fallback text and icon colour.
 * @cssprop --war-avatar-font-size - Initials size.
 */
export class WarAvatar extends WarElement {
  static development = false;
  /** Milliseconds a resolved URL stays cached. */
  static resolverTtl = RESOLVER_TTL_MS;

  static override properties = {
    src: { reflect: true },
    alt: { reflect: true },
    name: { reflect: true },
    initials: { reflect: true },
    fallbackIcon: { attribute: 'fallback-icon', reflect: true },
    placeholder: { reflect: true },
    placeholderDelay: { type: Number, attribute: 'placeholder-delay' },
    srcset: { reflect: true },
    sizes: { reflect: true },
    lazy: { type: Boolean, reflect: true },
    colorFromName: { type: Boolean, attribute: 'color-from-name', reflect: true },
    palette: { attribute: false },
    resolver: { attribute: false },
    identity: { reflect: true },
    focalPoint: { attribute: 'focal-point', reflect: true },
    crossOrigin: { attribute: 'cross-origin', reflect: true },
    referrerPolicy: { attribute: 'referrer-policy', reflect: true },
    label: { reflect: true },
    subtitle: { reflect: true },
    anonymous: { type: Boolean, reflect: true },
    anonymousLabel: { attribute: 'anonymous-label', reflect: true },
    kind: { reflect: true },
    kindLabel: { attribute: 'kind-label', reflect: true },
    initialsLocale: { attribute: 'initials-locale', reflect: true },
    index: { type: Number, reflect: true },
    interactive: { type: Boolean, reflect: true },
    nameRules: { attribute: false },
    members: { attribute: false },
    sprite: { attribute: false },
    status: { state: true },
    failedTiles: { state: true },
    resolvedSrc: { state: true },
    attempt: { state: true },
    placeholderShown: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        vertical-align: middle;
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
        --war-avatar-fill: var(--war-color-border-subtle);
        --war-avatar-text: var(--war-color-on-surface);
      }
      :host([data-row]) {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-sm);
        inline-size: auto;
        block-size: auto;
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      :host([interactive]) {
        cursor: pointer;
      }
      .frame {
        position: relative;
        display: block;
        flex: none;
        inline-size: 100%;
        block-size: 100%;
      }
      :host([data-row]) .frame {
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
      }
      :host([kind='bot']) [part='base'] {
        border-radius: var(--war-avatar-radius, var(--war-radius-md));
      }
      [part='base'][data-sprite] {
        direction: ltr;
      }
      [part='mark'] {
        position: absolute;
        inset-inline-end: 0;
        inset-block-end: 0;
        display: grid;
        place-items: center;
        inline-size: 40%;
        block-size: 40%;
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid var(--war-color-border-subtle);
      }
      [part='mark'] svg {
        inline-size: 75%;
        block-size: 75%;
        fill: currentColor;
      }
      [part='team'] {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
        gap: var(--war-border-width);
        inline-size: 100%;
        block-size: 100%;
      }
      [part='team'][data-count='1'] {
        grid-template-columns: 1fr;
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='2'] {
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='3'] [part='tile']:first-child {
        grid-row: span 2;
      }
      [part='tile'] {
        position: relative;
        display: grid;
        place-items: center;
        min-inline-size: 0;
        min-block-size: 0;
        overflow: hidden;
        background: var(--war-color-surface-variant);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs);
      }
      [part='tile'] img {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='text'] {
        display: grid;
        min-inline-size: 0;
      }
      [part='label'],
      [part='subtitle'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='label'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part='subtitle'] {
        color: var(--war-color-on-surface-muted);
        font-size: var(--war-font-size-sm);
      }
      [part='base'] {
        position: relative;
        display: grid;
        place-items: center;
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        background: var(--war-avatar-background, var(--war-avatar-fill));
        color: var(--war-avatar-foreground, var(--war-avatar-text));
        font-size: var(--war-avatar-font-size, var(--war-font-size-md));
        font-weight: var(--war-font-weight-semibold);
        line-height: 1;
        user-select: none;
      }
      [part='image'] {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
        opacity: 0;
        transition: opacity var(--war-duration-slow) ease-out;
      }
      [part='image'][data-loaded] {
        opacity: 1;
      }
      [part='initials'] {
        text-transform: uppercase;
      }
      [part='icon'] {
        display: grid;
        place-items: center;
        inline-size: 60%;
        block-size: 60%;
      }
      [part='icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
      }
      [part='placeholder'] {
        position: absolute;
        inset: 0;
        background: var(--war-avatar-fill);
        animation: war-avatar-pulse var(--war-duration-slow) ease-in-out
          infinite alternate;
      }
      [part='placeholder'][data-kind='blur'] {
        background: radial-gradient(
          circle at 30% 30%,
          var(--war-color-primary-container),
          var(--war-avatar-fill)
        );
        filter: blur(var(--war-space-xs));
        animation: none;
      }
      @keyframes war-avatar-pulse {
        from {
          opacity: 0.5;
        }
        to {
          opacity: 1;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='image'] {
          transition: none;
        }
        [part='placeholder'] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: var(--war-border-width) solid CanvasText;
        }
      }
    `,
  ];

  declare src: string | undefined;
  declare alt: string | undefined;
  declare name: string | undefined;
  declare initials: string | undefined;
  declare fallbackIcon: string | undefined;
  declare placeholder: string;
  declare placeholderDelay: number;
  declare srcset: string | undefined;
  declare sizes: string | undefined;
  declare lazy: boolean;
  declare colorFromName: boolean;
  declare palette: readonly string[] | undefined;
  declare resolver: WarAvatarResolver | undefined;
  declare identity: string | undefined;
  declare focalPoint: string | undefined;
  declare crossOrigin: string | undefined;
  declare referrerPolicy: string | undefined;
  declare label: string | undefined;
  declare subtitle: string | undefined;
  declare anonymous: boolean;
  declare anonymousLabel: string | undefined;
  declare kind: string | undefined;
  declare kindLabel: string | undefined;
  declare initialsLocale: string | undefined;
  declare index: number | undefined;
  declare interactive: boolean;
  declare nameRules: WarAvatarNameRules | undefined;
  declare members: readonly WarAvatarMember[] | undefined;
  declare sprite: WarAvatarSprite | undefined;
  declare private status: WarAvatarState;
  declare private resolvedSrc: string | undefined;
  declare private attempt: number;
  declare private placeholderShown: boolean;
  declare private failedTiles: ReadonlySet<number>;

  private tiles: TeamTile[] = [];
  private activeSprite: ResolvedSprite | undefined;
  private lastStatus: WarAvatarState = 'idle';
  private tabindexManaged = false;
  private token = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private pending: Array<[string, unknown]> = [];
  private lastFallback: WarAvatarFallbackKind | undefined;
  private warned = false;
  private timerDirty = false;

  constructor() {
    super();
    this.placeholder = 'skeleton';
    this.placeholderDelay = 100;
    this.lazy = false;
    this.colorFromName = false;
    this.status = 'idle';
    this.attempt = 0;
    this.placeholderShown = false;
    this.anonymous = false;
    this.interactive = false;
    this.failedTiles = new Set();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeydown);
  }

  /** Current load state. */
  get state(): WarAvatarState {
    return this.status;
  }

  /** True while the image loads. */
  get loading(): boolean {
    return this.status === 'loading';
  }

  /**
   * Reloads the picture: clears the failure and resolver caches and starts
   * again. Safe at any time, also before the element is connected.
   */
  refresh(): void {
    const key = this.sourceKey();
    if (key) clearFailure(key);
    if (typeof this.resolver === 'function' && this.identity) {
      clearResolved(this.resolver, this.identity);
    }
    this.failedTiles = new Set();
    this.attempt += 1;
  }

  /** Retries a failed image (or resolver call), bypassing the failure cache. Same as {@link refresh}. */
  retry(): void {
    this.refresh();
  }

  private readonly handleClick = (): void => {
    this.pending.push([
      'click',
      { name: this.accessibleName, kind: resolveKind(this.kind) } satisfies WarAvatarClickDetail,
    ]);
    this.flush();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.interactive || event.target !== this) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.click();
    }
  };

  /** Raises queued events; a throwing listener never blocks the others. */
  private flush(): void {
    const events = this.pending;
    this.pending = [];
    for (const [type, detail] of events) {
      try {
        this.emit(type, detail);
      } catch (error) {
        if (WarAvatar.development || isDevMode()) {
          devWarn('war-avatar', `a war-${type} listener threw: ${String(error)}`, true);
        }
      }
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() => this.stopTimer());
  }

  private stopTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private sourceKey(): string | undefined {
    return this.src?.trim() || this.resolvedSrc || this.srcset?.trim() || undefined;
  }

  private fail(src: string, reason: WarAvatarErrorReason): void {
    this.status = 'error';
    this.pending.push(['error', { src, reason } satisfies WarAvatarErrorDetail]);
  }

  /** Decides the state for the current inputs. Runs before render so no frame shows a wrong layer. */
  private begin(): void {
    this.token += 1;
    const token = this.token;
    this.resolvedSrc = undefined;
    this.activeSprite = undefined;
    this.placeholderShown = false;
    this.timerDirty = true;
    if (this.anonymous || this.tiles.length) {
      this.status = 'idle';
      return;
    }
    const direct = this.src?.trim();
    const set = this.srcset?.trim();
    if (direct || set) {
      this.useSource(direct, set);
      return;
    }
    if (this.sprite !== undefined && this.sprite !== null) {
      const tile = resolveSprite(this.sprite, this.index);
      if (!tile) {
        const raw = (this.sprite as Partial<WarAvatarSprite>).src;
        this.fail(typeof raw === 'string' ? raw : '', 'sprite');
        return;
      }
      this.activeSprite = tile;
      this.resolvedSrc = tile.src;
      this.useSource(tile.src, undefined);
      return;
    }
    const identity = this.identity?.trim();
    if (this.resolver && identity) {
      this.status = 'loading';
      const resolver = this.resolver;
      void resolveCached(resolver, identity, { ttl: WarAvatar.resolverTtl }).then(
        (url) => {
          if (token !== this.token) return;
          if (!url) {
            this.status = 'idle';
            return;
          }
          this.resolvedSrc = url;
          this.useSource(url, undefined);
        },
        () => {
          if (token !== this.token) return;
          this.fail(identity, 'resolver');
        },
      );
      return;
    }
    this.status = 'idle';
  }

  private useSource(src: string | undefined, srcset: string | undefined): void {
    const key = src || srcset || '';
    if (
      (src && !isSafeImageSource(src)) ||
      (srcset && !isSafeSrcset(srcset))
    ) {
      this.fail(key, 'invalid-src');
      return;
    }
    if (hasRecentFailure(key)) {
      this.fail(key, 'cached');
      return;
    }
    this.status = 'loading';
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('members') || !this.hasUpdated) {
      this.tiles = teamTiles(this.members);
      this.failedTiles = new Set();
    }
    const hard =
      changed.has('src') ||
      changed.has('srcset') ||
      changed.has('identity') ||
      changed.has('resolver') ||
      changed.has('attempt') ||
      changed.has('sprite') ||
      changed.has('anonymous') ||
      changed.has('members') ||
      !this.hasUpdated;
    if (hard || (changed.has('index') && !this.moveSprite())) this.begin();
    const label = this.accessibleName;
    const row = this.rowMode;
    this.toggleAttribute('data-row', row);
    if (this.interactive) {
      this.setAttribute('role', 'button');
      this.removeAttribute('aria-hidden');
      if (label && !row) this.setAttribute('aria-label', label);
      else this.removeAttribute('aria-label');
      if (!this.hasAttribute('tabindex')) {
        this.setAttribute('tabindex', '0');
        this.tabindexManaged = true;
      }
    } else {
      if (this.tabindexManaged) {
        this.removeAttribute('tabindex');
        this.tabindexManaged = false;
      }
      if (row) {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
        this.removeAttribute('aria-hidden');
      } else if (label) {
        this.setAttribute('role', 'img');
        this.setAttribute('aria-label', label);
        this.removeAttribute('aria-hidden');
      } else {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
        this.setAttribute('aria-hidden', 'true');
      }
    }
  }

  /** Moves to another tile of the already loaded sheet without reloading it. */
  private moveSprite(): boolean {
    if (this.status !== 'loaded' || !this.activeSprite || this.src?.trim() || this.srcset?.trim()) {
      return false;
    }
    const tile = resolveSprite(this.sprite, this.index);
    if (!tile || tile.src !== this.activeSprite.src) return false;
    this.activeSprite = tile;
    return true;
  }

  /** True when a label or subtitle is shown beside the avatar. */
  private get rowMode(): boolean {
    return Boolean(this.label?.trim() || this.subtitle?.trim());
  }

  protected override updated(changed: PropertyValues): void {
    if (
      changed.has('status') ||
      changed.has('placeholderDelay') ||
      this.timerDirty
    ) {
      this.timerDirty = false;
      this.stopTimer();
      this.placeholderShown = false;
      if (this.status === 'loading') {
        const delay = clamp(this.placeholderDelay, 0, MAX_PLACEHOLDER_DELAY, 0);
        if (delay === 0) this.placeholderShown = true;
        else {
          this.timer = setTimeout(() => {
            this.timer = undefined;
            this.placeholderShown = true;
          }, delay);
        }
      }
      this.toggleAttribute('loading', this.status === 'loading');
      this.setAttribute('data-state', this.status);
    }
    const kind = this.fallbackKind();
    if (kind !== this.lastFallback) {
      this.lastFallback = kind;
      if (kind) this.pending.push(['fallback', { kind }]);
    }
    if (this.status !== this.lastStatus) {
      this.pending.push([
        'status-change',
        {
          state: this.status,
          previous: this.lastStatus,
        } satisfies WarAvatarStatusChangeDetail,
      ]);
      this.lastStatus = this.status;
    }
    this.flush();
    if (
      !this.warned &&
      (this.src || this.srcset) &&
      !this.accessibleName &&
      !this.rowMode &&
      (WarAvatar.development || isDevMode())
    ) {
      this.warned = true;
      devWarn(
        'war-avatar',
        'has an image but no alt or name; it is treated as decorative.',
        true,
      );
    }
  }

  /** Accessible name: `alt`, otherwise `name`; empty means decorative. */
  private get accessibleName(): string {
    if (this.anonymous) {
      return this.anonymousLabel?.trim() || DEFAULT_ANONYMOUS_LABEL;
    }
    let base = this.alt?.trim() || this.name?.trim() || '';
    if (!base && this.tiles.length) {
      base = this.tiles
        .map((tile) => tile.name || tile.text)
        .filter(Boolean)
        .join(', ');
    }
    const kind = resolveKind(this.kind);
    if (base && kind !== 'person') {
      return `${base} (${this.kindLabel?.trim() || kind})`;
    }
    return base;
  }

  /** Which fallback layer is visible, if any. */
  private fallbackKind(): WarAvatarFallbackKind | undefined {
    if (this.anonymous) return 'icon';
    if (this.tiles.length) return undefined;
    if (this.status === 'loading' || this.status === 'loaded') return undefined;
    return this.initialsText() ? 'initials' : 'icon';
  }

  private initialsText(): string {
    const explicit = normalizeInitials(this.initials);
    if (explicit) return explicit;
    if (this.nameRules !== undefined || this.initialsLocale) {
      return getInitialsWithRules(this.name, this.nameRules, this.initialsLocale);
    }
    return getInitials(this.name);
  }

  private readonly handleLoad = (event: Event): void => {
    const image = event.target as HTMLImageElement;
    this.status = 'loaded';
    this.pending.push([
      'load',
      { src: image.currentSrc || image.getAttribute('src') || '' },
    ]);
  };

  private readonly handleError = (event: Event): void => {
    const image = event.target as HTMLImageElement;
    const src = image.currentSrc || image.getAttribute('src') || this.sourceKey() || '';
    const key = this.sourceKey();
    if (key) recordFailure(key);
    this.fail(src, 'load');
  };

  private renderImage() {
    const direct = this.src?.trim();
    const src = direct || this.resolvedSrc;
    const set = this.srcset?.trim();
    const position = parseFocalPoint(this.focalPoint);
    const tile = !direct && !set ? this.activeSprite : undefined;
    const style = tile
      ? `inline-size: ${tile.columns * 100}%; block-size: ${tile.rows * 100}%; ` +
        `object-fit: fill; transform: translate(${(-tile.column / tile.columns) * 100}%, ${(-tile.row / tile.rows) * 100}%)`
      : position
        ? `object-position: ${position}`
        : undefined;
    return keyed(
      `${this.attempt}:${src ?? ''}:${set ?? ''}`,
      html`<img
        part="image"
        alt=""
        aria-hidden="true"
        decoding="async"
        loading=${this.lazy ? 'lazy' : 'eager'}
        src=${ifDefined(src)}
        srcset=${ifDefined(set)}
        sizes=${ifDefined(set ? this.sizes?.trim() || undefined : undefined)}
        crossorigin=${ifDefined(resolveCrossOrigin(this.crossOrigin))}
        referrerpolicy=${resolveReferrerPolicy(this.referrerPolicy)}
        style=${ifDefined(style)}
        ?data-loaded=${this.status === 'loaded'}
        @load=${this.handleLoad}
        @error=${this.handleError}
      />`,
    );
  }

  private renderFallback(kind: WarAvatarFallbackKind) {
    if (kind === 'initials') {
      return html`<span part="initials" aria-hidden="true"
        >${this.initialsText()}</span
      >`;
    }
    const custom = this.fallbackIcon?.trim();
    return html`<span part="icon" aria-hidden="true"
      ><slot name="icon"
        >${custom
          ? html`<span>${custom}</span>`
          : svg`<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"></path></svg>`}</slot
      ></span
    >`;
  }

  private renderTeam() {
    const count = this.tiles.length;
    return html`<span part="team" data-count=${count} aria-hidden="true">
      ${this.tiles.map((tile, index) => {
        const showImage = tile.src && !this.failedTiles.has(index);
        return html`<span part="tile"
          >${tile.text}${showImage
            ? html`<img
                alt=""
                decoding="async"
                loading=${this.lazy ? 'lazy' : 'eager'}
                src=${ifDefined(tile.src)}
                crossorigin=${ifDefined(resolveCrossOrigin(this.crossOrigin))}
                referrerpolicy=${resolveReferrerPolicy(this.referrerPolicy)}
                @error=${() => {
                  this.failedTiles = new Set([...this.failedTiles, index]);
                }}
              />`
            : nothing}</span
        >`;
      })}
    </span>`;
  }

  private renderMark() {
    const kind = resolveKind(this.kind);
    if (this.anonymous || kind === 'person') return nothing;
    return html`<span part="mark" data-kind=${kind} aria-hidden="true"
      ><slot name="mark"
        >${kind === 'bot'
          ? svg`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 3h2v2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4zM9 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM15 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"></path></svg>`
          : svg`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 2h2v3h-2zM11 19h2v3h-2zM2 11h3v2H2zM19 11h3v2h-3zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"></path></svg>`}</slot
      ></span
    >`;
  }

  private renderText() {
    if (!this.rowMode) return nothing;
    const label = this.anonymous
      ? this.accessibleName
      : this.label?.trim() || '';
    const subtitle = this.anonymous ? '' : this.subtitle?.trim() || '';
    return html`<span part="text"
      >${label
        ? html`<span part="label" title=${label}>${label}</span>`
        : nothing}${subtitle
        ? html`<span part="subtitle" title=${subtitle}>${subtitle}</span>`
        : nothing}</span
    >`;
  }

  protected override render() {
    const kind = this.fallbackKind();
    const color =
      this.colorFromName && !this.anonymous
        ? colorFromName(this.name, this.palette)
        : undefined;
    const row = this.rowMode;
    const alt = !this.anonymous && !this.interactive ? this.alt?.trim() : '';
    const style =
      kind && color
        ? {
            '--war-avatar-fill': color.background,
            '--war-avatar-text': color.foreground,
          }
        : {};
    const placeholder = enumOr(this.placeholder, PLACEHOLDERS, 'skeleton');
    return html`<span
        class="frame"
        part="frame"
        role=${ifDefined(row && alt ? 'img' : undefined)}
        aria-label=${ifDefined(row && alt ? alt : undefined)}
        aria-hidden=${ifDefined(row && !alt ? 'true' : undefined)}
      >
        <span
          part="base"
          style=${styleMap(style)}
          ?data-sprite=${Boolean(this.activeSprite)}
        >
          ${this.tiles.length && !this.anonymous ? this.renderTeam() : nothing}
          ${(this.status === 'loading' || this.status === 'loaded') &&
          this.sourceKey()
            ? this.renderImage()
            : nothing}
          ${kind ? this.renderFallback(kind) : nothing}
          ${this.status === 'loading' &&
          this.placeholderShown &&
          placeholder !== 'none'
            ? html`<span
                part="placeholder"
                data-kind=${placeholder}
                aria-hidden="true"
              ></span>`
            : nothing}
        </span>
        ${this.renderMark()}
      </span>
      ${this.renderText()}`;
  }
}

export type {
  WarAvatarCrossOrigin,
  WarAvatarKind,
  WarAvatarMember,
  WarAvatarNameRules,
  WarAvatarReferrerPolicy,
  WarAvatarResolver,
  WarAvatarSprite,
};

defineWarElement('avatar', WarAvatar);
