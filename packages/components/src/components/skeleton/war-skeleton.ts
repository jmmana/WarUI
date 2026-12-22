import { type PropertyDeclaration, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { registerSkeletonLocale, subscribeSkeletonLocales, type WarSkeletonI18n, type WarSkeletonStrings } from './skeleton-i18n.js';
import { adoptSharedSheet } from './skeleton-styles.js';
import { defineFeatures } from '../../base/features.js';
import { type WarLoadingChangeDetail, type Responsive, type Group } from './skeleton-types.js';
import { skeletonCssBase } from './skeleton-css-base.js';
import { skeletonCssThemes } from './skeleton-css-themes.js';
import { skeletonCssLayout } from './skeleton-css-layout.js';
import { skeletonCssMotion } from './skeleton-css-motion.js';
import { skeletonCssMedia } from './skeleton-css-media.js';

export type { WarSkeletonI18n, WarSkeletonStrings } from './skeleton-i18n.js';
export type {
  SkeletonAnimation,
  SkeletonVariant,
  WarLoadingChangeDetail,
} from './skeleton-types.js';

import { getSkeletonHost } from './skeleton-host.js';
import { SkeletonBaseLoadingProperties } from './skeleton-base-loading-properties.js';

/**
 * Loading placeholder that stands alone or wraps real content and reveals it when loading ends.
 *
 * Accessibility: the host carries `aria-busy="true"` while placeholders are shown, the placeholder
 * container is always `aria-hidden="true"` and inert, and the shimmer, pulse and fade stop under
 * `prefers-reduced-motion: reduce` unless `respect-reduced-motion="false"`.
 * @tag war-skeleton
 * @attr {boolean} loading - Shows the placeholders; `loading="false"` reveals the content (default false).
 * @attr {number} min-duration - Milliseconds a shown skeleton stays visible before the content is revealed (default 0).
 * @attr {number} delay - Milliseconds to wait before the placeholders appear; loads that end sooner never show them (default 0).
 * @attr {number} fade-duration - Milliseconds of the content fade-in (default 150); 0 when `animated="false"` or the user prefers reduced motion.
 * @attr {boolean} animated - `animated="false"` turns off the fade and the shimmer (default true).
 * @attr {string} variant - `text | rect | circle | card | list-item` (default `text`).
 * @attr {number} lines - Text lines of `text`, `card` and `list-item` placeholders, 1 to 20 (default 3).
 * @attr {string} width - CSS length of the placeholder; numbers mean pixels.
 * @attr {string} height - CSS length of the placeholder; numbers mean pixels. Also reserved as minimum height of the revealed content.
 * @attr {number} count - Number of repeated placeholder items, 1 to 50 (default 1).
 * @attr {string} last-line-width - Width of the last line when `lines` is above 1 (default `70%`).
 * @attr {string} line-height - CSS length of each text line (default `0.875em`).
 * @attr {string} line-gap - CSS length between text lines (default follows `--war-skeleton-gap`).
 * @attr {string} line-widths - Per-line widths as a JSON array or comma list; lines beyond it use the defaults.
 * @attr {boolean} inline - Renders the placeholder inline with the surrounding text (default false).
 * @attr {string} max-width - Upper bound of the placeholder width; empty, `none` or invalid clears it. The width never exceeds its container.
 * @attr {string} min-width - Lower bound of the placeholder width; empty clears it.
 * @attr {string} max-height - Upper bound of the placeholder height (overflow is clipped); empty or `none` clears it.
 * @attr {string} min-height - Lower bound of the placeholder height; empty clears it.
 * @attr {string} gap - Space between repeated items: `none | sm | md | lg | xl` or a CSS length (default twice `--war-skeleton-gap`).
 * @attr {string} responsive-lines - Breakpoint-aware line counts as JSON, such as `{"base":2,"md":4}`; keys `base | sm | md | lg | xl` (480, 768, 1024 and 1280px of container width). Missing keys fall back to the nearest smaller one, then to `lines`.
 * @attr {string} aspect-ratio - Aspect ratio of `rect` and `card` media such as `16/9`; `none` clears it.
 * @attr {string} animation - `wave | pulse | none` placeholder animation (default `wave`).
 * @attr {string} density - `compact | comfortable | spacious`; mirrored to `data-war-density` when valid, unknown values are ignored.
 * @attr {boolean} keep-mounted - Keeps the slotted content rendered but inert and invisible while loading, so its local state survives refreshes (default false).
 * @attr {string} group - Skeletons that share a group name load and shimmer together.
 * @attr {boolean} respect-reduced-motion - Stops the shimmer, pulse and fade when the user prefers reduced motion (default true).
 * @attr {boolean} announce-complete - Announces `complete-label` politely when loading finishes (default false).
 * @attr {string} complete-label - Text of the completion announcement (default: localized "Content loaded"). A label that still has the English default is localized; `{count}` is replaced by the localized item count.
 * @attr {string} loading-label - Screen-reader-only text that names the loading region while it loads; nothing when empty. The English default `Loading` is localized; `{count}` is replaced by the localized item count.
 * @attr {string} locale - BCP 47 tag for the built-in strings and number formats (`es`, `ar-SA`). Order: `locale`, `i18n.locale`, `WarUIConfig.locale`, the nearest `lang` ancestor, `en`. Regional tags use their base dictionary (`es-MX` uses `es`, `zh-Hant` uses `zh-TW`); unknown tags fall back to English strings. Changes of `lang` and `dir` on the page are observed while connected and never reset `loading`.
 * @attr {string} dir - Native `ltr | rtl | auto`. Composite placeholders (`card`, `list-item`) and the shimmer sweep mirror with the resolved direction; `auto` follows the loading label, then the locale script. An explicit value wins over the page direction.
 * @attr {number} label-count - Number that replaces `{count}` in labels, formatted with `Intl.NumberFormat(locale)` (default: `count`). Invalid values give 0.
 * @attr {string} density - `compact | comfortable | spacious` vertical rhythm of text lines (default `comfortable`), sized for CJK, Indic and accented scripts.
 * @fires {CustomEvent<{ loading: boolean; previousLoading: boolean }>} war-loading-change - The `loading` state changed.
 * @prop {WarSkeletonI18n} i18n - Partial override of the built-in strings (`loadingLabel`, `completeLabel`) and optional `locale`. Strings that are left out keep their built-in text. `WarSkeleton.registerLocale(code, dictionary)` adds a dictionary for a whole language.
 * @slot - Content shown when loading is finished.
 * @slot placeholder - Custom placeholder shapes shown while loading instead of the built-in variant.
 * @attr {string} theme - `auto | light | dark | high-contrast` (default `auto`). `auto` follows the nearest `[data-theme]`, `[data-war-theme]` or `.dark` ancestor, then the inherited `color-scheme`, then `prefers-color-scheme`.
 * @attr {string} density - `compact | comfortable | spacious` (default `comfortable`); scales line height and spacing. Without it the skeleton inherits the nearest `data-war-density` region. Explicit `line-height` and `line-gap` win.
 * @attr {string} radius - `none | sm | md | lg | full` or a CSS length such as `6px` or `1rem`. Avatars and circles stay round.
 * @attr {string} color - Base colour of the placeholders; falls back to the theme colour when empty.
 * @attr {string} highlight-color - Shimmer colour; derived from `color` when only `color` is set.
 * @attr {boolean} bordered - Adds a subtle hairline border around the placeholder blocks (default false).
 * @attr {boolean} unstyled - Drops the default surface and shimmer styling for custom skins; `loading`, `aria-busy` and `aria-hidden` keep working (default false).
 * @csspart placeholder - Container of the placeholder items.
 * @csspart container - Alias of `placeholder` on the same element.
 * @csspart item - One repeated placeholder item.
 * @csspart line - One text line.
 * @csspart media - Image area of a card or the avatar of a list item.
 * @csspart rect - Rectangular media block (`variant="rect"` and the image of a card).
 * @csspart circle - Circular placeholder (`variant="circle"`).
 * @csspart avatar - Avatar of a list item.
 * @csspart shimmer - Sweep layer inside every placeholder block (wave animation only).
 * @csspart content - Wrapper of the slotted content.
 * @csspart label - Screen-reader-only loading label.
 * @csspart announcement - Screen-reader-only polite live region of the completion notice.
 * @cssprop --war-skel-bg - Placeholder base color (alias of `--war-skeleton-color`; wins over it).
 * @cssprop --war-skel-highlight - Shimmer highlight color (alias of `--war-skeleton-highlight`).
 * @cssprop --war-skel-radius - Placeholder corner radius (alias of `--war-skeleton-radius`).
 * @cssprop --war-skel-line-height - Default height of a text line (alias of `--war-skeleton-line-height`).
 * @cssprop --war-skel-line-gap - Default space between text lines (alias of `--war-skeleton-line-gap`).
 * @cssprop --war-skel-border - Hairline colour used by `bordered`.
 * @cssprop --war-skeleton-color - Placeholder base color.
 * @cssprop --war-skeleton-highlight - Shimmer highlight color.
 * @cssprop --war-skeleton-radius - Placeholder corner radius.
 * @cssprop --war-skeleton-gap - Space between lines and items.
 * @cssprop --war-skeleton-line-height - Default height of a text line.
 * @cssprop --war-skeleton-line-gap - Default space between text lines.
 * @cssprop --war-skeleton-animation-duration - Length of one shimmer or pulse cycle (default 1.6s, never below 0.4s).
 * @cssprop --war-skel-animation-duration - Alias of `--war-skeleton-animation-duration`.
 * @cssprop --war-skeleton-line-pitch - Distance from one text line to the next (default follows `density`); the gap is the pitch minus the line height.
 * @cssprop --war-skel-font-family - Font stack of the skeleton and its content (default: `--war-font-family`, then a system multi-script stack without web fonts).
 */
export class WarSkeleton extends SkeletonBaseLoadingProperties {
  /** Marks the private state ready once the element is constructed. */
  constructor() {
    super();
    getSkeletonHost(this).ready = true;
  }

  /** Loaded when one of their properties is set; `skeleton/full` loads all. */
  static override features = defineFeatures({
    responsive: {
      props: { responsiveLines: undefined },
      load: () => import('./features/responsive.js'),
    },
    unstyled: {
      props: { unstyled: false },
      load: () => import('./features/unstyled.js'),
    },
    group: {
      props: { group: undefined },
      load: () => import('./features/group.js'),
    },
  });




  static override styles = [
    WarElement.styles,
    skeletonCssBase,
    skeletonCssThemes,
    skeletonCssLayout,
    skeletonCssMotion,
    skeletonCssMedia,
  ];


  declare i18n: WarSkeletonI18n | undefined;

  /** Turns the dev-mode accessibility diagnostics on for every skeleton, in addition to `setDevMode`. */
  static development = false;


  /** Adds or replaces the built-in strings of a language, for example `es` or `pt-BR`; returns a function that removes them. */
  static registerLocale(
    code: string,
    dictionary: Partial<WarSkeletonStrings>,
  ): () => void {
    return registerSkeletonLocale(code, dictionary);
  }


  /** Adopts one stylesheet per `Document`; engines without constructable sheets keep Lit's fallback. */
  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = super.createRenderRoot();
    if (root instanceof ShadowRoot)
      adoptSharedSheet(
        root,
        this.ownerDocument,
        (this.constructor as typeof WarSkeleton).elementStyles,
      );
    return root;
  }


  /** Keeps the `data-war-*` hooks and `aria-busy` in step with every property change, synchronously. */
  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    const host = getSkeletonHost(this);
    super.requestUpdate(name, oldValue, options);
    host.syncHooks();
  }


  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getSkeletonHost(this);
    super.connectedCallback();
    host.unwatchLocale?.();
    host.unwatchLocale = watchLocale(this, host.handleLocaleChange);
    host.unwatchConfig?.();
    host.unwatchConfig = WarUIConfig.subscribe(() => {
      host.handleLocaleChange();
      host.syncVisuals();
    });
    host.unwatchRegistry?.();
    host.unwatchRegistry = subscribeSkeletonLocales(host.handleLocaleChange);
    host.syncVisuals();
    host.watchTheme();
    if (this.hasUpdated) {
      host.shown = false;
      host.revealing = false;
      host.reconcile();
      this.feature<Group>('group')?.sync(this);
    }
    host.syncHooks();
  }


  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    const host = getSkeletonHost(this);
    host.unwatchTheme();
    host.clearTimers();
    host.unwatchLocale?.();
    host.unwatchLocale = undefined;
    host.unwatchConfig?.();
    host.unwatchConfig = undefined;
    host.unwatchRegistry?.();
    host.unwatchRegistry = undefined;
    this.feature<Responsive>('responsive')?.stop(this);
    this.feature<Group>('group')?.handleLeave(this);
    this.removeAttribute('aria-busy');
    super.disconnectedCallback();
  }


  /** Reconciles the delay and hold timers when `loading` changes. */
  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getSkeletonHost(this);
    if (changed.has('loading')) {
      const previous = changed.get('loading');
      host.reconcile();
      if (this.hasUpdated || previous !== undefined) {
        const previousLoading = previous === true;
        if (previous !== undefined && previousLoading !== this.loading) {
          this.feature<Group>('group')?.handlePropagate(this);
          this.emit<WarLoadingChangeDetail>('loading-change', {
            loading: this.loading,
            previousLoading,
          });
        }
      }
    }
    if (changed.has('group')) this.feature<Group>('group')?.sync(this);
    host.syncHooks();
    if (changed.has('theme') && this.hasUpdated && this.isConnected)
      host.watchTheme();
    if (changed.has('responsiveLines') && this.responsiveLines !== undefined)
      host.containerWidth = this.getBoundingClientRect?.().width ?? 0;
    host.syncVisuals();
  }


  /** Syncs responsive behaviour and announcements after an update. */
  protected override updated(changed: PropertyValues<this>): void {
    const host = getSkeletonHost(this);
    super.updated(changed);
    this.feature<Responsive>('responsive')?.sync(this);
    if (
      host.shown &&
      ((changed as Map<PropertyKey, unknown>).has('shown') ||
        changed.has('loading'))
    )
      this.checkAccessibility();
  }
}

defineWarElement('skeleton', WarSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'war-skeleton': WarSkeleton;
  }
}
