import {
  css,
  html,
  nothing,
  type PropertyDeclaration,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import { WarUITestMode, devWarn, isDevMode } from '../../base/dev-warn.js';
import {
  detectDirection,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  formatLabelCount,
  hasSkeletonOverride,
  interpolate,
  registerSkeletonLocale,
  resolveSkeletonStrings,
  subscribeSkeletonLocales,
  type WarSkeletonI18n,
  type WarSkeletonStrings,
} from './skeleton-i18n.js';
import {
  type ResponsiveLines,
  DEFAULT_FADE_MS,
  MAX_COUNT,
  MAX_LINES,
  findFocusable,
  isDevelopmentBuild,
  joinGroup,
  leaveGroup,
  peersOf,
  sanitizeCount,
  parseLineWidths,
  parseResponsiveLines,
  resolveResponsiveLines,
  sanitizeBound,
  sanitizeGap,
  sanitizeLength,
  sanitizeRatio,
  sanitizeMs,
  sharedPhase,
} from './skeleton-loading.js';
import { adoptSharedSheet } from './skeleton-styles.js';
import {
  SKELETON_DENSITIES,
  SKELETON_THEMES,
  THEME_ATTRIBUTES,
  ancestorsOf,
  deriveHighlight,
  inheritedDensity,
  radiusValue,
  resolveSkeletonTheme,
  sanitizeColor,
  type ResolvedSkeletonTheme,
  type WarSkeletonDensity,
  type WarSkeletonTheme,
} from './skeleton-theme.js';

const VARIANTS = ['text', 'rect', 'circle', 'card', 'list-item'] as const;
const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
const ENGLISH_LOADING = 'Loading';
const ENGLISH_COMPLETE = 'Content loaded';

export type { WarSkeletonI18n, WarSkeletonStrings } from './skeleton-i18n.js';
const ANIMATIONS = ['wave', 'pulse', 'none'] as const;

/** Placeholder shapes accepted by `variant`. */
export type SkeletonVariant = (typeof VARIANTS)[number];
/** Placeholder animations accepted by `animation`. */
export type SkeletonAnimation = (typeof ANIMATIONS)[number];

/** Detail of `war-loading-change`. */
export interface WarLoadingChangeDetail {
  loading: boolean;
  previousLoading: boolean;
}

const booleanText = {
  fromAttribute: (value: string | null): boolean =>
    value !== null && value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? '' : null),
};

const lineWidthsConverter = {
  fromAttribute: (value: string | null): string[] => parseLineWidths(value),
  toAttribute: (value: string[]): string | null =>
    Array.isArray(value) && value.length ? value.join(',') : null,
};

const responsiveLinesConverter = {
  fromAttribute: (value: string | null) => parseResponsiveLines(value),
};

const trueByDefault = {
  fromAttribute: (value: string | null): boolean =>
    value === null || value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string => String(value),
};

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
 * @prop {WarSkeletonI18n} i18n - Partial override of the built-in strings (`loadingLabel`, `completeLabel`) and optional `locale`. Strings that are left out keep their built-in text. `WarSkeleton.registerLocale(code, dictionary)` adds a dictionary for a whole language.
 * @attr {number} label-count - Number that replaces `{count}` in labels, formatted with `Intl.NumberFormat(locale)` (default: `count`). Invalid values give 0.
 * @attr {string} density - `compact | comfortable | spacious` vertical rhythm of text lines (default `comfortable`), sized for CJK, Indic and accented scripts.
 * @fires {CustomEvent<{ loading: boolean; previousLoading: boolean }>} war-loading-change - The `loading` state changed.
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
export class WarSkeleton extends WarElement {
  static override properties = {
    loading: { converter: booleanText, reflect: true },
    minDuration: { type: Number, attribute: 'min-duration', reflect: true },
    delay: { type: Number, reflect: true },
    fadeDuration: { type: Number, attribute: 'fade-duration', reflect: true },
    animated: { converter: trueByDefault },
    variant: { reflect: true },
    lines: { type: Number, reflect: true },
    width: { reflect: true },
    height: { reflect: true },
    count: { type: Number, reflect: true },
    lastLineWidth: { attribute: 'last-line-width', reflect: true },
    lineHeight: { attribute: 'line-height', reflect: true },
    lineGap: { attribute: 'line-gap', reflect: true },
    lineWidths: { converter: lineWidthsConverter, attribute: 'line-widths' },
    inline: { converter: booleanText, reflect: true },
    maxWidth: { attribute: 'max-width', reflect: true },
    minWidth: { attribute: 'min-width', reflect: true },
    maxHeight: { attribute: 'max-height', reflect: true },
    minHeight: { attribute: 'min-height', reflect: true },
    gap: { reflect: true },
    responsiveLines: {
      converter: responsiveLinesConverter,
      attribute: 'responsive-lines',
    },
    containerWidth: { state: true },
    aspectRatio: { attribute: 'aspect-ratio', reflect: true },
    animation: { reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    radius: { reflect: true },
    color: { reflect: true },
    highlightColor: { attribute: 'highlight-color', reflect: true },
    bordered: { converter: booleanText, reflect: true },
    unstyled: { converter: booleanText, reflect: true },
    group: { reflect: true },
    keepMounted: {
      converter: booleanText,
      attribute: 'keep-mounted',
      reflect: true,
    },
    respectReducedMotion: {
      converter: trueByDefault,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },
    announceComplete: {
      converter: booleanText,
      attribute: 'announce-complete',
      reflect: true,
    },
    completeLabel: { attribute: 'complete-label', reflect: true },
    loadingLabel: { attribute: 'loading-label', reflect: true },
    locale: { reflect: true },
    i18n: { attribute: false },
    labelCount: { type: Number, attribute: 'label-count', reflect: true },
    localeStamp: { state: true },
    shown: { state: true },
    revealing: { state: true },
    announcement: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        --_dlh: 0.875em;
        --_dgap: var(--war-space-sm, 0.5rem);
        --_color: var(
          --war-skel-bg,
          var(--war-skeleton-color, var(--war-color-border-subtle))
        );
        --_highlight: var(
          --war-skel-highlight,
          var(
            --war-skeleton-highlight,
            color-mix(in oklab, var(--war-color-surface) 55%, transparent)
          )
        );
        --_radius: var(
          --war-skel-radius,
          var(--war-skeleton-radius, var(--war-radius-sm, 0.25rem))
        );
        --_gap: var(--war-skeleton-gap, var(--_dgap));
        --_lh: var(
          --war-skel-line-height,
          var(--war-skeleton-line-height, var(--_dlh))
        );
        --_lg: var(
          --war-skel-line-gap,
          var(--war-skeleton-line-gap, var(--_gap))
        );
        --_border: var(
          --war-skel-border,
          var(
            --war-color-border,
            color-mix(in oklab, CanvasText 20%, transparent)
          )
        );
        min-inline-size: 0;
        box-sizing: border-box;
        --_pitch: var(--war-skeleton-line-pitch, 1.625em);
        font-family:
          var(--war-skel-font-family, var(--war-font-family, system-ui)),
          system-ui,
          -apple-system,
          'Segoe UI',
          Roboto,
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans Devanagari',
          'Noto Sans Thai',
          'Hiragino Sans',
          'Yu Gothic',
          'Noto Sans CJK SC',
          'Microsoft YaHei',
          'Apple SD Gothic Neo',
          'Malgun Gothic',
          sans-serif;
        --_dur: max(
          0.4s,
          var(
            --war-skeleton-animation-duration,
            var(--war-skel-animation-duration, 1.6s)
          )
        );
      }
      :host([data-density='compact']) {
        --_dlh: 0.7em;
        --_dgap: var(--war-space-xs, 0.25rem);
      }
      :host([data-density='spacious']) {
        --_dlh: 1.05em;
        --_dgap: var(--war-space-md, 1rem);
      }
      :host([data-skel-theme='light']),
      :host([data-skel-theme='dark']),
      :host([data-skel-theme='high-contrast']) {
        --_color: var(
          --war-skel-bg,
          var(--war-skeleton-color, color-mix(in oklab, CanvasText 12%, Canvas))
        );
        --_highlight: var(
          --war-skel-highlight,
          var(
            --war-skeleton-highlight,
            color-mix(in oklab, CanvasText 10%, transparent)
          )
        );
        --_border: var(
          --war-skel-border,
          color-mix(in oklab, CanvasText 22%, transparent)
        );
      }
      :host([data-skel-theme='light']) .placeholder,
      :host([data-skel-theme='light']) ::slotted([slot='placeholder']) {
        color-scheme: light;
      }
      :host([data-skel-theme='dark']) .placeholder,
      :host([data-skel-theme='dark']) ::slotted([slot='placeholder']) {
        color-scheme: dark;
      }
      :host([data-skel-theme='dark']) {
        --_color: var(
          --war-skel-bg,
          var(--war-skeleton-color, color-mix(in oklab, CanvasText 16%, Canvas))
        );
        --_highlight: var(
          --war-skel-highlight,
          var(
            --war-skeleton-highlight,
            color-mix(in oklab, CanvasText 14%, transparent)
          )
        );
      }
      :host([data-skel-theme='high-contrast']) {
        --_color: var(
          --war-skel-bg,
          var(--war-skeleton-color, color-mix(in oklab, CanvasText 38%, Canvas))
        );
        --_highlight: var(
          --war-skel-highlight,
          var(
            --war-skeleton-highlight,
            color-mix(in oklab, CanvasText 55%, transparent)
          )
        );
        --_border: var(--war-skel-border, CanvasText);
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
        border: 0;
      }
      :host([data-war-test-mode]) {
        --_dur: 0ms;
      }
      :host([data-war-test-mode]) .block,
      :host([data-war-test-mode]) .block::after,
      :host([data-war-test-mode]) ::slotted([slot='placeholder']),
      :host([data-war-test-mode]) .content.reveal {
        animation-duration: 0ms !important;
        animation-delay: 0ms !important;
        animation-iteration-count: 1 !important;
      }
      :host([density='compact']) {
        --_pitch: var(--war-skeleton-line-pitch, 1.4em);
      }
      :host([density='spacious']) {
        --_pitch: var(--war-skeleton-line-pitch, 1.9em);
      }
      :host([inline]) {
        display: inline-block;
        vertical-align: middle;
      }
      :host([inline]) .placeholder {
        inline-size: var(--_w, 5em);
      }
      :host([inline]) .line {
        block-size: var(--_h, var(--_lh));
      }
      :host([hidden]) {
        display: none;
      }
      :host([keep-mounted]) {
        position: relative;
      }
      .content.kept {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        inline-size: 100%;
        visibility: hidden;
        pointer-events: none;
      }
      .placeholder {
        --_lg: var(
          --war-skel-line-gap,
          var(--war-skeleton-line-gap, calc(var(--_pitch) - var(--_lh)))
        );
        display: grid;
        gap: var(--_ig, calc(var(--_gap) * 2));
        inline-size: var(--_w, 100%);
        max-inline-size: var(--_maxw, none);
        min-inline-size: var(--_minw, 0);
        max-block-size: var(--_maxh, none);
        min-block-size: var(--_minh, 0);
        box-sizing: border-box;
        overflow-anchor: none;
      }
      :host(:not([inline])) .placeholder {
        max-inline-size: var(--_maxw, 100%);
      }
      .placeholder.clip {
        overflow: hidden;
      }
      .sr-only bdi {
        unicode-bidi: isolate;
      }
      .item {
        display: grid;
        gap: var(--_gap);
        min-inline-size: 0;
      }
      .item.list-item {
        grid-template-columns: auto 1fr;
        align-items: center;
        column-gap: calc(var(--_gap) * 1.5);
      }
      .body {
        display: grid;
        gap: var(--_lg);
      }
      .block {
        background-color: var(--_color);
        border-radius: var(--_radius);
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      :host([bordered]) .block {
        box-shadow: inset 0 0 0 var(--war-border-width, 1px) var(--_border);
      }
      .line {
        block-size: var(--_lh);
        inline-size: 100%;
        justify-self: start;
      }
      .rect,
      .card .media {
        block-size: var(--_h, 6rem);
      }
      .ratio.rect,
      .card .ratio.media {
        block-size: var(--_h, auto);
        aspect-ratio: var(--_ar);
      }
      .circle {
        inline-size: var(--_d, 3rem);
        block-size: var(--_d, 3rem);
        border-radius: 50%;
      }
      ::slotted([slot='placeholder']) {
        background: linear-gradient(
          90deg,
          var(--_color) 30%,
          var(--_highlight) 50%,
          var(--_color) 70%
        );
        background-size: 300% 100%;
        border-radius: var(--_radius);
        animation: war-skeleton-slot var(--_dur) linear infinite;
        animation-delay: var(--_phase, 0s);
      }
      .placeholder[dir='rtl'] ::slotted([slot='placeholder']) {
        animation-direction: reverse;
      }
      :host([animation='none']) ::slotted([slot='placeholder']),
      :host([animation='pulse']) ::slotted([slot='placeholder']) {
        background: var(--_color);
        animation: none;
      }
      :host([animation='pulse']) ::slotted([slot='placeholder']) {
        animation: war-skeleton-pulse var(--_dur) ease-in-out infinite;
      }
      :host([animated='false']) ::slotted([slot='placeholder']) {
        animation: none;
      }
      .list-item .media {
        inline-size: 2.5rem;
        block-size: 2.5rem;
        border-radius: 50%;
      }
      .shimmer {
        display: none;
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          transparent,
          var(--_highlight),
          transparent
        );
        transform: translateX(-100%);
        pointer-events: none;
      }
      :host([animation='wave']) .shimmer,
      :host(:not([animation])) .shimmer {
        display: block;
        animation: war-skeleton-wave var(--_dur) linear infinite;
        animation-delay: var(--_phase, 0s);
      }
      .placeholder[dir='rtl'] .block::after {
        animation-name: war-skeleton-wave-rtl;
      }
      .placeholder[dir='ltr'] .block::after {
        animation-name: war-skeleton-wave;
      }
      :host(:dir(rtl)) .shimmer {
        animation-name: war-skeleton-wave-rtl;
      }
      :host([unstyled]) .block {
        background: none;
        box-shadow: none;
        animation: none !important;
      }
      :host([unstyled]) .shimmer {
        display: none;
      }
      :host([unstyled]) ::slotted([slot='placeholder']) {
        background: none;
        animation: none !important;
      }
      :host([animation='pulse']) .block {
        animation: war-skeleton-pulse var(--_dur) ease-in-out infinite;
        animation-delay: var(--_phase, 0s);
      }
      :host([animated='false']) .block,
      :host([animated='false']) .shimmer {
        animation: none;
      }
      .content {
        min-block-size: var(--_h, 0);
      }
      .content.reveal {
        animation: war-skeleton-reveal var(--_fade, 150ms) ease-out both;
      }
      [hidden] {
        display: none !important;
      }
      @keyframes war-skeleton-wave {
        to {
          transform: translateX(100%);
        }
      }
      @keyframes war-skeleton-wave-rtl {
        from {
          transform: translateX(100%);
        }
        to {
          transform: translateX(-100%);
        }
      }
      @keyframes war-skeleton-slot {
        from {
          background-position: 100% 0;
        }
        to {
          background-position: -100% 0;
        }
      }
      @keyframes war-skeleton-pulse {
        50% {
          opacity: 0.55;
        }
      }
      @keyframes war-skeleton-reveal {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([respect-reduced-motion='false'])) .block,
        :host(:not([respect-reduced-motion='false'])) .shimmer,
        :host(:not([respect-reduced-motion='false']))
          ::slotted([slot='placeholder']),
        :host(:not([respect-reduced-motion='false'])) .content.reveal {
          animation: none !important;
        }
      }
      @media print {
        .block {
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        .block::after {
          display: none;
        }
      }
      @media (forced-colors: active) {
        .block {
          background-color: Canvas;
          border: var(--war-border-width, 1px) solid ButtonBorder;
          forced-color-adjust: none;
        }
        .shimmer {
          display: none !important;
        }
        :host([bordered]) .block {
          box-shadow: none;
        }
        ::slotted([slot='placeholder']) {
          background: Canvas;
          outline: var(--war-border-width, 1px) solid CanvasText;
        }
      }
      @media print {
        .block,
        .shimmer,
        ::slotted([slot='placeholder']) {
          animation: none !important;
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        .shimmer {
          display: none !important;
        }
        .block {
          opacity: 1;
        }
      }
    `,
  ];

  declare loading: boolean;
  declare minDuration: number;
  declare delay: number;
  declare fadeDuration: number;
  declare animated: boolean;
  declare variant: string;
  declare lines: number;
  declare width: string | undefined;
  declare height: string | undefined;
  declare count: number;
  declare lastLineWidth: string | undefined;
  declare lineHeight: string | undefined;
  declare lineGap: string | undefined;
  declare lineWidths: string[] | undefined;
  declare inline: boolean;
  declare maxWidth: string | number | null | undefined;
  declare minWidth: string | number | null | undefined;
  declare maxHeight: string | number | null | undefined;
  declare minHeight: string | number | null | undefined;
  declare gap: string | number | null | undefined;
  declare responsiveLines: ResponsiveLines | string | undefined;
  declare private containerWidth: number;
  declare aspectRatio: string | undefined;
  declare animation: string;
  declare theme: WarSkeletonTheme | undefined;
  declare density: WarSkeletonDensity | undefined;
  declare radius: string | undefined;
  declare color: string | undefined;
  declare highlightColor: string | undefined;
  declare bordered: boolean;
  declare unstyled: boolean;
  declare group: string | undefined;
  declare keepMounted: boolean;
  declare respectReducedMotion: boolean;
  declare announceComplete: boolean;
  declare completeLabel: string | undefined;
  declare loadingLabel: string | undefined;
  declare locale: string | undefined;
  declare i18n: WarSkeletonI18n | undefined;
  declare labelCount: number | undefined;
  declare private localeStamp: number;
  declare private shown: boolean;
  declare private revealing: boolean;
  declare private announcement: string;

  /** Turns the dev-mode accessibility diagnostics on for every skeleton, in addition to `setDevMode`. */
  static development = false;

  /** Adds or replaces the built-in strings of a language, for example `es` or `pt-BR`; returns a function that removes them. */
  static registerLocale(
    code: string,
    dictionary: Partial<WarSkeletonStrings>,
  ): () => void {
    return registerSkeletonLocale(code, dictionary);
  }

  private unwatchLocale: (() => void) | undefined;
  private unwatchConfig: (() => void) | undefined;
  private unwatchRegistry: (() => void) | undefined;
  private readonly handleLocaleChange = (): void => {
    this.localeStamp += 1;
  };
  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  private observer: ResizeObserver | undefined;
  private watchingResize = false;
  private readonly onWindowResize = (): void => {
    this.containerWidth = this.measure();
  };
  private delayTimer: ReturnType<typeof setTimeout> | undefined;
  private holdTimer: ReturnType<typeof setTimeout> | undefined;
  private fadeTimer: ReturnType<typeof setTimeout> | undefined;
  private shownAt = 0;
  private fromGroup = false;
  private joinedGroup: string | undefined;
  private ready = false;
  private densityWritten = false;

  constructor() {
    super();
    this.loading = false;
    this.minDuration = 0;
    this.delay = 0;
    this.fadeDuration = DEFAULT_FADE_MS;
    this.animated = true;
    this.variant = 'text';
    this.lines = 3;
    this.count = 1;
    this.inline = false;
    this.keepMounted = false;
    this.animation = 'wave';
    this.bordered = false;
    this.unstyled = false;
    this.respectReducedMotion = true;
    this.announceComplete = false;
    this.shown = false;
    this.revealing = false;
    this.containerWidth = 0;
    this.announcement = '';
    this.ready = true;
    this.localeStamp = 0;
  }

  /** Locale used for the strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string {
    const config = WarUIConfig.get();
    return resolveLocale(this.locale, this.i18n?.locale, [
      config.locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Direction the placeholder layout follows: `ltr` or `rtl`. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (own === 'auto')
      return (
        detectDirection(this.loadingText) ??
        resolveDirection(this.resolvedLocale, 'auto')
      );
    const inherited = closestAttribute(
      this,
      'dir',
      (value) => value === 'ltr' || value === 'rtl',
      false,
    );
    return inherited === 'rtl' ? 'rtl' : 'ltr';
  }

  /** Built-in strings of the resolved locale with the `i18n` overrides on top. */
  get strings(): WarSkeletonStrings {
    return resolveSkeletonStrings(
      this.resolvedLocale,
      WarUIConfig.get().i18n,
      this.i18n,
    );
  }

  /** Localized item count used for `{count}` in the labels. */
  get formattedCount(): string {
    const value = this.labelCount ?? sanitizeCount(this.count, MAX_COUNT);
    return formatLabelCount(value, this.resolvedLocale);
  }

  private localizedLabel(
    own: string | undefined,
    key: keyof WarSkeletonStrings,
    english: string,
  ): string {
    const text = typeof own === 'string' ? own.trim() : '';
    let label: string;
    if (text && text !== english) label = text;
    else if (
      text ||
      key === 'completeLabel' ||
      hasSkeletonOverride(key, WarUIConfig.get().i18n, this.i18n)
    )
      label = this.strings[key];
    else return '';
    return interpolate(label, { count: this.formattedCount });
  }

  /** True while `loading` is requested. */
  isLoading(): boolean {
    return this.loading;
  }

  /** The variant in use: `variant` normalized to a known value (`text` when invalid). */
  getVariant(): 'text' | 'rect' | 'circle' | 'card' | 'list-item' {
    return enumOr(this.variant, VARIANTS, 'text');
  }

  /** The density in use: `density` normalized to a known value (`comfortable` when invalid). */
  getDensity(): 'compact' | 'comfortable' | 'spacious' {
    return enumOr(this.density, DENSITIES, 'comfortable');
  }

  /** The number of text lines in use: `lines` normalized to 1..20 (1 when `inline`). */
  getLineCount(): number {
    if (this.inline) return 1;
    const base = sanitizeCount(this.lines, MAX_LINES, 3);
    const map = parseResponsiveLines(this.responsiveLines);
    return map ? resolveResponsiveLines(map, this.currentWidth(), base) : base;
  }

  /** Width used to pick the `responsiveLines` breakpoint: the measured container, else the window. */
  private currentWidth(): number {
    return this.containerWidth > 0
      ? this.containerWidth
      : (globalThis.innerWidth ?? 0);
  }

  private measure(): number {
    return this.getBoundingClientRect?.().width ?? 0;
  }

  /** Observes the container size when `responsiveLines` is set; never throws without `ResizeObserver`. */
  private syncResizeWatch(): void {
    const wanted =
      this.isConnected &&
      parseResponsiveLines(this.responsiveLines) !== undefined;
    if (!wanted) {
      this.stopResizeWatch();
      return;
    }
    if (this.observer || this.watchingResize) return;
    const Observer = (globalThis as { ResizeObserver?: typeof ResizeObserver })
      .ResizeObserver;
    if (typeof Observer === 'function') {
      try {
        this.observer = new Observer((entries) => {
          const width = entries[entries.length - 1]?.contentRect.width;
          if (typeof width === 'number') this.containerWidth = width;
        });
        this.observer.observe(this);
        return;
      } catch {
        this.observer = undefined;
      }
    }
    globalThis.addEventListener?.('resize', this.onWindowResize);
    this.watchingResize = true;
  }

  private stopResizeWatch(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    if (this.watchingResize)
      globalThis.removeEventListener?.('resize', this.onWindowResize);
    this.watchingResize = false;
  }

  /** Number of placeholder items currently on screen; 0 when loaded or while `delay` is pending. */
  getPlaceholderCount(): number {
    if (!this.shown) return 0;
    const custom = this.querySelectorAll(':scope > [slot=placeholder]').length;
    return custom || sanitizeCount(this.count, MAX_COUNT);
  }

  /** True when the default slot holds an element or non-blank text. */
  get hasContent(): boolean {
    return [...this.childNodes].some(
      (node) =>
        (node instanceof Element && node.getAttribute('slot') === null) ||
        (node.nodeType === 3 && node.textContent?.trim() !== ''),
    );
  }

  /** Sets `loading` and returns the new value. */
  setLoading(value: boolean): boolean {
    this.loading = value === true;
    return this.loading;
  }

  /** True while placeholders are on screen; it can lag `loading` because of `delay` and `min-duration`. */
  get placeholderVisible(): boolean {
    return this.shown;
  }

  /** Fade length in milliseconds after `animated` and reduced motion are applied. */
  get effectiveFadeDuration(): number {
    return !this.animated ||
      WarUITestMode.instantTransitions ||
      this.prefersReducedMotion()
      ? 0
      : sanitizeMs(this.fadeDuration, DEFAULT_FADE_MS);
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
    super.requestUpdate(name, oldValue, options);
    this.syncHooks();
  }

  private syncHooks(): void {
    if (!this.ready) return;
    const put = (attribute: string, value: string): void => {
      if (this.getAttribute(attribute) !== value)
        this.setAttribute(attribute, value);
    };
    put('data-war-loading', String(Boolean(this.loading)));
    put('data-war-variant', this.getVariant());
    put('data-war-animation', enumOr(this.animation, ANIMATIONS, 'wave'));
    const density = enumOr(this.density, DENSITIES, undefined);
    if (density) {
      put('data-war-density', density);
      this.densityWritten = true;
    } else if (this.densityWritten) {
      this.removeAttribute('data-war-density');
      this.densityWritten = false;
    }
    if (WarUITestMode.instantTransitions) put('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
    put('aria-busy', String(Boolean(this.loading) || this.shown === true));
  }

  /** The theme the skeleton currently renders in. */
  get resolvedTheme(): ResolvedSkeletonTheme {
    return resolveSkeletonTheme(
      this,
      enumOr(this.theme, SKELETON_THEMES, 'auto'),
      globalThis.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false,
    );
  }

  /** The density in use: explicit, inherited from a `data-war-density` region, or `comfortable`. */
  get resolvedDensity(): WarSkeletonDensity {
    return (
      enumOr(this.density, SKELETON_DENSITIES, undefined) ??
      inheritedDensity(this) ??
      enumOr(WarUIConfig.get().density, SKELETON_DENSITIES, undefined) ??
      'comfortable'
    );
  }

  private themeObserver: MutationObserver | undefined;
  private schemeQuery: MediaQueryList | undefined;
  private readonly onSchemeChange = (): void => this.syncVisuals();
  private tintApplied: string[] = [];

  /** Mirrors theme, density, radius and tint onto the host so the tokens switch in pure CSS. */
  private syncVisuals(): void {
    const theme = enumOr(this.theme, SKELETON_THEMES, 'auto');
    const resolved = this.resolvedTheme;
    const marker =
      theme === 'auto' && resolved === 'light' ? undefined : resolved;
    const set = (name: string, value: string | undefined): void => {
      if (value === undefined) this.removeAttribute(name);
      else if (this.getAttribute(name) !== value)
        this.setAttribute(name, value);
    };
    set('data-skel-theme', marker);
    set('data-density', this.resolvedDensity);
    const color = sanitizeColor(this.color);
    const tint: Record<string, string | undefined> = {
      '--_color': color,
      '--_highlight':
        sanitizeColor(this.highlightColor) ??
        (color ? deriveHighlight(color) : undefined),
      '--_radius': radiusValue(this.radius),
    };
    for (const name of this.tintApplied)
      if (tint[name] === undefined) this.style.removeProperty(name);
    this.tintApplied = [];
    for (const [name, value] of Object.entries(tint)) {
      if (value === undefined) continue;
      this.style.setProperty(name, value);
      this.tintApplied.push(name);
    }
  }

  /** Watches the ancestors and the system scheme so an `auto` theme follows them. */
  private watchTheme(): void {
    this.unwatchTheme();
    if (enumOr(this.theme, SKELETON_THEMES, 'auto') === 'auto') {
      this.schemeQuery = globalThis.matchMedia?.(
        '(prefers-color-scheme: dark)',
      );
      this.schemeQuery?.addEventListener?.('change', this.onSchemeChange);
    }
    if (typeof MutationObserver === 'undefined') return;
    this.themeObserver = new MutationObserver(() => this.syncVisuals());
    for (const element of ancestorsOf(this))
      this.themeObserver.observe(element, {
        attributes: true,
        attributeFilter: THEME_ATTRIBUTES,
      });
  }

  private unwatchTheme(): void {
    this.themeObserver?.disconnect();
    this.themeObserver = undefined;
    this.schemeQuery?.removeEventListener?.('change', this.onSchemeChange);
    this.schemeQuery = undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.unwatchLocale?.();
    this.unwatchLocale = watchLocale(this, this.handleLocaleChange);
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(() => {
      this.handleLocaleChange();
      this.syncVisuals();
    });
    this.unwatchRegistry?.();
    this.unwatchRegistry = subscribeSkeletonLocales(this.handleLocaleChange);
    this.syncVisuals();
    this.watchTheme();
    if (this.hasUpdated) {
      this.shown = false;
      this.revealing = false;
      this.reconcile();
      this.syncGroup();
    }
    this.syncHooks();
  }

  override disconnectedCallback(): void {
    this.unwatchTheme();
    this.clearTimers();
    this.unwatchLocale?.();
    this.unwatchLocale = undefined;
    this.unwatchConfig?.();
    this.unwatchConfig = undefined;
    this.unwatchRegistry?.();
    this.unwatchRegistry = undefined;
    this.stopResizeWatch();
    if (this.joinedGroup) leaveGroup(this.joinedGroup, this);
    this.joinedGroup = undefined;
    this.removeAttribute('aria-busy');
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('loading')) {
      const previous = changed.get('loading');
      this.reconcile();
      if (this.hasUpdated || previous !== undefined) {
        const previousLoading = previous === true;
        if (previous !== undefined && previousLoading !== this.loading) {
          this.propagate();
          this.emit<WarLoadingChangeDetail>('loading-change', {
            loading: this.loading,
            previousLoading,
          });
        }
      }
    }
    if (changed.has('group')) this.syncGroup();
    this.syncHooks();
    if (changed.has('theme') && this.hasUpdated && this.isConnected)
      this.watchTheme();
    if (changed.has('responsiveLines') && this.responsiveLines !== undefined)
      this.containerWidth = this.measure();
    this.syncVisuals();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncResizeWatch();
    if (
      this.shown &&
      ((changed as Map<PropertyKey, unknown>).has('shown') ||
        changed.has('loading'))
    )
      this.checkAccessibility();
  }

  /**
   * Looks for focusable elements inside custom placeholders and warns about them in
   * development; returns the problems found (empty while no placeholder is shown).
   * Never throws and does nothing in production builds.
   */
  checkAccessibility(): string[] {
    const problems: string[] = [];
    if (!this.shown) return problems;
    const custom = [...this.querySelectorAll(':scope > [slot=placeholder]')];
    const traps = findFocusable(custom);
    if (traps.length)
      problems.push(
        `${traps.length} focusable element(s) inside the placeholder slot; placeholders must not be interactive.`,
      );
    if (problems.length) {
      const enabled =
        WarSkeleton.development || isDevMode() || isDevelopmentBuild();
      for (const problem of problems) devWarn('war-skeleton', problem, enabled);
    }
    return problems;
  }

  private prefersReducedMotion(): boolean {
    if (!this.respectReducedMotion) return false;
    return (
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false
    );
  }

  /** Text of the loading region label, empty when not set. */
  get loadingText(): string {
    return this.localizedLabel(
      this.loadingLabel,
      'loadingLabel',
      ENGLISH_LOADING,
    );
  }

  /** Text of the completion announcement in the active locale. */
  get completeText(): string {
    return this.localizedLabel(
      this.completeLabel,
      'completeLabel',
      ENGLISH_COMPLETE,
    );
  }

  private announceDone(): void {
    if (!this.announceComplete) return;
    const label = this.completeText;
    this.clearAnnounce();
    this.announcement = label;
    this.announceTimer = setTimeout(() => {
      this.announceTimer = undefined;
      this.announcement = '';
    }, 1000);
  }

  private clearAnnounce(): void {
    clearTimeout(this.announceTimer);
    this.announceTimer = undefined;
    this.announcement = '';
  }

  /** Decides whether placeholders show, wait for `delay` or are held by `min-duration`. */
  private reconcile(): void {
    if (this.loading) {
      this.clearHold();
      if (this.shown) {
        this.shownAt = Date.now();
        return;
      }
      if (this.delayTimer !== undefined) return;
      const delay = sanitizeMs(this.delay);
      if (delay === 0) this.show();
      else
        this.delayTimer = setTimeout(() => {
          this.delayTimer = undefined;
          if (this.loading) this.show();
        }, delay);
      return;
    }
    this.clearDelay();
    if (!this.shown) return;
    const wait = sanitizeMs(this.minDuration) - (Date.now() - this.shownAt);
    if (wait > 0) {
      this.clearHold();
      this.holdTimer = setTimeout(() => {
        this.holdTimer = undefined;
        this.hide();
      }, wait);
    } else this.hide();
  }

  private show(): void {
    this.clearAnnounce();
    this.clearFade();
    this.revealing = false;
    this.shownAt = Date.now();
    this.shown = true;
  }

  private hide(): void {
    this.shown = false;
    this.announceDone();
    const fade = this.effectiveFadeDuration;
    if (fade <= 0) return;
    this.revealing = true;
    this.fadeTimer = setTimeout(() => {
      this.fadeTimer = undefined;
      this.revealing = false;
    }, fade);
  }

  private clearDelay(): void {
    clearTimeout(this.delayTimer);
    this.delayTimer = undefined;
  }

  private clearHold(): void {
    clearTimeout(this.holdTimer);
    this.holdTimer = undefined;
  }

  private clearFade(): void {
    clearTimeout(this.fadeTimer);
    this.fadeTimer = undefined;
  }

  private clearTimers(): void {
    this.clearDelay();
    this.clearHold();
    this.clearFade();
    this.clearAnnounce();
  }

  private syncGroup(): void {
    const name = this.group?.trim() || undefined;
    if (this.joinedGroup === name) return;
    if (this.joinedGroup) leaveGroup(this.joinedGroup, this);
    this.joinedGroup = name;
    if (name) joinGroup(name, this);
  }

  /** Copies a user-driven `loading` change to the other members of the group. */
  private propagate(): void {
    if (this.fromGroup) {
      this.fromGroup = false;
      return;
    }
    if (!this.joinedGroup) return;
    for (const peer of peersOf(this.joinedGroup, this)) {
      if (peer.loading === this.loading) continue;
      peer.fromGroup = true;
      peer.loading = this.loading;
    }
  }

  private renderItem(
    variant: (typeof VARIANTS)[number],
    lines: number,
    ratio: string | undefined,
  ): TemplateResult {
    const shimmer = html`<span class="shimmer" part="shimmer"></span>`;
    const widths = parseLineWidths(this.lineWidths);
    const last = sanitizeLength(this.lastLineWidth) ?? '70%';
    const bars = Array.from({ length: lines }, (_, index) => {
      const own = widths[index];
      const width =
        own || (lines > 1 && index === lines - 1 ? last : undefined);
      return html`<div
        class="block line"
        part="line"
        style=${styleMap({ 'inline-size': width })}
      >
        ${shimmer}
      </div>`;
    });
    const media = ratio ? 'block media ratio' : 'block media';
    switch (variant) {
      case 'rect':
        return html`<div class="item" part="item">
          <div
            class=${ratio ? 'block rect ratio' : 'block rect'}
            part="media rect"
          >
            ${shimmer}
          </div>
        </div>`;
      case 'circle':
        return html`<div class="item" part="item">
          <div class="block circle" part="media circle">${shimmer}</div>
        </div>`;
      case 'card':
        return html`<div class="item card" part="item">
          <div class=${media} part="media rect">${shimmer}</div>
          <div class="body">${bars}</div>
        </div>`;
      case 'list-item':
        return html`<div class="item list-item" part="item">
          <div class="block media" part="media avatar">${shimmer}</div>
          <div class="body">${bars}</div>
        </div>`;
      default:
        return html`<div class="item" part="item">
          <div class="body">${bars}</div>
        </div>`;
    }
  }

  protected override render(): TemplateResult {
    const variant = this.getVariant();
    const lines = this.getLineCount();
    const count = sanitizeCount(this.count, MAX_COUNT);
    const width = sanitizeLength(this.width);
    const height = sanitizeLength(this.height);
    const animation = enumOr(this.animation, ANIMATIONS, 'wave');
    const grouped = Boolean(this.joinedGroup);
    const ratio = sanitizeRatio(this.aspectRatio);
    const direction = this.resolvedDirection;
    const loadingText = this.loadingText;
    const maxHeight = sanitizeBound(this.maxHeight, true);
    const style = {
      '--_w': width,
      '--_h': height,
      '--_d': width && height ? `min(${width}, ${height})` : (height ?? width),
      '--_ar': ratio,
      '--_ig': sanitizeGap(this.gap),
      '--_maxw': sanitizeBound(this.maxWidth, true),
      '--_minw': sanitizeBound(this.minWidth),
      '--_maxh': maxHeight,
      '--_minh': sanitizeBound(this.minHeight),
      '--_lh': sanitizeLength(this.lineHeight),
      '--_lg': sanitizeLength(this.lineGap),
      '--_phase': grouped ? sharedPhase() : undefined,
    };
    const items = Array.from({ length: count }, () =>
      this.renderItem(variant, lines, ratio),
    );
    return html`
      <div
        class=${
          maxHeight && maxHeight !== 'none' ? 'placeholder clip' : 'placeholder'
        }
        part="placeholder container"
        aria-hidden="true"
        inert
        data-animation=${animation}
        dir=${direction}
        style=${styleMap(style)}
        ?hidden=${!this.shown}
      >
        ${
          this.shown && !this.querySelector(':scope > [slot=placeholder]')
            ? items
            : nothing
        }
        <slot
          name="placeholder"
          @slotchange=${() => this.requestUpdate()}
        ></slot>
      </div>
      ${
        this.shown && loadingText
          ? html`<span class="sr-only" part="label" dir=${direction}
              ><bdi dir="auto">${loadingText}</bdi></span
            >`
          : nothing
      }
      ${
        this.announceComplete
          ? html`<div
              class="sr-only"
              part="announcement"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              ${
                this.announcement
                  ? html`<bdi dir="auto">${this.announcement}</bdi>`
                  : nothing
              }
            </div>`
          : nothing
      }
      <div
        class=${
          this.shown && this.keepMounted
            ? 'content kept'
            : this.revealing
              ? 'content reveal'
              : 'content'
        }
        part="content"
        data-empty=${this.hasContent ? nothing : ''}
        ?inert=${this.shown}
        style=${styleMap({
          '--_h': this.height ? height : undefined,
          '--_fade': `${this.effectiveFadeDuration}ms`,
        })}
        ?hidden=${this.shown && !this.keepMounted}
      >
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
    `;
  }
}

defineWarElement('skeleton', WarSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'war-skeleton': WarSkeleton;
  }
}
