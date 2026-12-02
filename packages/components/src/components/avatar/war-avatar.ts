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
  normalizeInitials,
  parseFocalPoint,
  recordFailure,
  resolveCached,
  resolveCrossOrigin,
  resolveReferrerPolicy,
  type WarAvatarCrossOrigin,
  type WarAvatarReferrerPolicy,
  type WarAvatarResolver,
} from './avatar-helpers.js';

const PLACEHOLDERS = ['skeleton', 'blur', 'none'] as const;
const MAX_PLACEHOLDER_DELAY = 10_000;

export type WarAvatarState = 'idle' | 'loading' | 'loaded' | 'error';
export type WarAvatarPlaceholder = (typeof PLACEHOLDERS)[number];
export type WarAvatarFallbackKind = 'initials' | 'icon';
export type WarAvatarErrorReason = 'load' | 'cached' | 'invalid-src' | 'resolver';

export interface WarAvatarErrorDetail {
  src: string;
  reason: WarAvatarErrorReason;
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
 * @slot icon - Custom fallback icon, shown when there is neither image nor name.
 * @fires {CustomEvent<{src:string}>} war-load - The image loaded.
 * @fires {CustomEvent<{src:string,reason:string}>} war-error - The image could not be used.
 * @fires {CustomEvent<{kind:string}>} war-fallback - A fallback became visible (`initials | icon`).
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
    status: { state: true },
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
  declare private status: WarAvatarState;
  declare private resolvedSrc: string | undefined;
  declare private attempt: number;
  declare private placeholderShown: boolean;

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
  }

  /** Current load state. */
  get state(): WarAvatarState {
    return this.status;
  }

  /** True while the image loads. */
  get loading(): boolean {
    return this.status === 'loading';
  }

  /** Retries a failed image (or resolver call), bypassing the failure cache. */
  retry(): void {
    const key = this.sourceKey();
    if (key) clearFailure(key);
    if (this.resolver && this.identity) {
      clearResolved(this.resolver, this.identity);
    }
    this.attempt += 1;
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
    this.placeholderShown = false;
    this.timerDirty = true;
    const direct = this.src?.trim();
    const set = this.srcset?.trim();
    if (direct || set) {
      this.useSource(direct, set);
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
    if (
      changed.has('src') ||
      changed.has('srcset') ||
      changed.has('identity') ||
      changed.has('resolver') ||
      changed.has('attempt') ||
      !this.hasUpdated
    ) {
      this.begin();
    }
    const label = this.label;
    if (label) {
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', label);
      this.removeAttribute('aria-hidden');
    } else {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.setAttribute('aria-hidden', 'true');
    }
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
    const events = this.pending;
    this.pending = [];
    for (const [type, detail] of events) this.emit(type, detail);
    if (
      !this.warned &&
      (this.src || this.srcset) &&
      !this.label &&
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
  private get label(): string {
    return this.alt?.trim() || this.name?.trim() || '';
  }

  /** Which fallback layer is visible, if any. */
  private fallbackKind(): WarAvatarFallbackKind | undefined {
    if (this.status === 'loading' || this.status === 'loaded') return undefined;
    return this.initialsText() ? 'initials' : 'icon';
  }

  private initialsText(): string {
    return normalizeInitials(this.initials) || getInitials(this.name);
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
        style=${ifDefined(position ? `object-position: ${position}` : undefined)}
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

  protected override render() {
    const kind = this.fallbackKind();
    const color = this.colorFromName
      ? colorFromName(this.name, this.palette)
      : undefined;
    const style =
      kind && color
        ? {
            '--war-avatar-fill': color.background,
            '--war-avatar-text': color.foreground,
          }
        : {};
    const placeholder = enumOr(this.placeholder, PLACEHOLDERS, 'skeleton');
    return html`<span part="base" style=${styleMap(style)}>
      ${(this.status === 'loading' || this.status === 'loaded') &&
      this.sourceKey()
        ? this.renderImage()
        : nothing}
      ${kind ? this.renderFallback(kind) : nothing}
      ${this.status === 'loading' && this.placeholderShown && placeholder !== 'none'
        ? html`<span
            part="placeholder"
            data-kind=${placeholder}
            aria-hidden="true"
          ></span>`
        : nothing}
    </span>`;
  }
}

export type { WarAvatarCrossOrigin, WarAvatarReferrerPolicy, WarAvatarResolver };

defineWarElement('avatar', WarAvatar);
