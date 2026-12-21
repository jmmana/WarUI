import type { PropertyDeclarations } from 'lit';
import { type WarAvatarKeyboardAlternative, type WarAvatarRing, type WarAvatarCorner, type WarAvatarInitialsCase, type WarAvatarFit, type WarAvatarPadding, type WarAvatarPresence, type WarAvatarRoleMark, type WarAvatarFontScale } from './avatar-types.js';
import { type WarAvatarState, type WarAvatarFallbackKind, type WarAvatarErrorReason, type WarAvatarShape, type WarAvatarTextAlternative, type WarAvatarAnnounceLevel, type WarAvatarMotion, type WarAvatarKeyBinding } from './avatar-constants.js';
import { registerMessages } from '../../base/messages.js';
import { en as avatarEnglish } from '@warlockcode/warui-core/i18n/messages/avatar';
import { type WarAvatarCrossOrigin, type WarAvatarKind, type WarAvatarMember, type WarAvatarNameRules, type WarAvatarReferrerPolicy, type WarAvatarResolver, type WarAvatarSprite, RESOLVER_TTL_MS } from './avatar-helpers.js';
import { defineFeatures } from '../../base/features.js';
import { type WarAvatarBrand, type WarAvatarBrandTheme, createAvatarTheme, exportAvatarTokens, applyAvatarTokens, defaultAvatarTokens } from './avatar-theme.js';
import { type CSSResultGroup } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { AVATAR_CORE_STYLES } from './avatar-base-styles.js';
import { AVATAR_LAYOUT_STYLES } from './avatar-styles-layout.js';
import { AVATAR_STATES_STYLES } from './avatar-styles-states.js';
import { AVATAR_CONTROLS_STYLES } from './avatar-styles-controls.js';
import { getAvatarHost } from './avatar-host.js';
import { defineWarElement } from '../../base/registration.js';
import { AvatarContentPropertiesBase } from './avatar-base-content-properties.js';
import { AvatarInteractionPropertiesBase } from './avatar-base-interaction-properties.js';


export type { WarAvatarKeyboardAlternative, WarAvatarRing, WarAvatarCorner, WarAvatarInitialsCase, WarAvatarFit, WarAvatarPadding, WarAvatarPresence, WarAvatarRoleMark, WarAvatarFontScale, WarAvatarErrorDetail, WarAvatarLoadDetail, WarAvatarFallbackDetail, WarAvatarStatusChangeDetail, WarAvatarClickDetail, WarAvatarSelectDetail, WarAvatarCopyDetail, WarAvatarPerformanceDetail, WarAvatarEventMap } from './avatar-types.js';

export type { WarAvatarState, WarAvatarPlaceholder, WarAvatarFallbackKind, WarAvatarErrorReason, WarAvatarSize, WarAvatarShape, WarAvatarStatus, WarAvatarTextAlternative, WarAvatarAnnounceLevel, WarAvatarMotion, WarAvatarKeyBinding } from './avatar-constants.js';

export { getNameInitials as initialsOf } from './avatar-initials.js';
export { formatBadge } from './avatar-constants.js';

registerMessages('avatar', 'en', avatarEnglish);


export type {
  WarAvatarCrossOrigin,
  WarAvatarKind,
  WarAvatarMember,
  WarAvatarNameRules,
  WarAvatarReferrerPolicy,
  WarAvatarResolver,
  WarAvatarSprite,
};

/**
 * Avatar that shows a picture and falls back to initials or an icon; it can
 * also be a link, a button or a selectable item, and show a tooltip with the name.
 * @tag war-avatar
 * @attr {string} src - Image URL. Only relative, http(s), blob and `data:image/` URLs are loaded; anything else raises `war-error` and shows the fallback.
 * @attr {string} alt - Accessible name. Without it the `name` is used. With neither, the avatar is decorative (`aria-hidden`).
 * @attr {string} name - Person name; source of the initials, of the colour, of the tooltip text and the accessible name.
 * @attr {string} last-seen - ISO timestamp appended to the tooltip as locale-aware relative time.
 * @attr {string} copy-value - Identity value copied by `copyIdentity()`; defaults to the resolved avatar value.
 * @attr {boolean} perf - Emits an opt-in `war-perf` diagnostic after each update.
 * @attr {number} render-budget - Render budget in milliseconds (default 16.7).
 * @attr {string} test-id - Stable value reflected as `data-testid` for tests and automation.
 * @attr {string} value - Identifier reported by events (default: the name).
 * @attr {string} initials - Explicit initials (at most two characters) that override the name.
 * @attr {string} fallback-icon - Text or glyph shown instead of the built-in icon when neither image nor name is available. Use the `icon` slot for markup.
 * @attr {boolean} loading - Set by the component while the image loads (read-only).
 * @attr {WarAvatarPlaceholder} placeholder - Shown while loading: `skeleton | blur | none`. Invalid values fall back to `skeleton`. `silhouette` shows a neutral silhouette (named "Unknown user") when there is no image, name or initials.
 * @attr {number} placeholder-delay - Milliseconds to wait before the placeholder shows, so fast loads never flash. Default 100.
 * @attr {string} srcset - Image candidates for pixel densities and widths; the browser picks one.
 * @attr {string} sizes - Display size hint used together with `srcset`.
 * @attr {boolean} lazy - Defer loading until the avatar is near the viewport.
 * @attr {boolean} color-from-name - Use a stable background colour derived from `name` for the fallback.
 * @attr {WarAvatarTheme} theme - `auto | light | dark | high-contrast`; auto follows the page or system theme without script-driven colour changes.
 * @attr {WarAvatarDensity} density - Optional `compact | comfortable | spacious` density; otherwise inherits `data-war-density` from the nearest region.
 * @attr {WarAvatarColorScale} color-scale - Token palette for names: `accessible | sequential | diverging | warm | cool`.
 * @attr {WarAvatarFontScale} font-scale - Label scale: `sm | md | lg`; independent of avatar size.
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
 * @attr {string} size - `xs | sm | md | lg | xl` or a custom pixel size such as `72` or `72px` (16 to 256); invalid values fall back to `md`. Initials scale with the size.
 * @attr {WarAvatarShape} shape - `circle | rounded | square`; invalid values fall back to `circle`.
 * @attr {WarTone} tone - Semantic colour role of the fallback. Invalid values are ignored.
 * @attr {string} href - Makes the avatar a link; `javascript:` and `data:` URLs are ignored.
 * @attr {string} target - Link target (`_blank` adds `rel="noopener noreferrer"`).
 * @attr {boolean} interactive - Renders the avatar as a button that fires `war-click`.
 * @attr {boolean} disabled - Interactive avatars ignore clicks, leave the tab order and are marked `aria-disabled`.
 * @attr {boolean} selectable - Renders a toggle button; activating it toggles `selected`. Wins over `href`.
 * @attr {boolean} selected - Selected state, shown with a check overlay.
 * @attr {boolean} tooltip - Shows the name in a tooltip on hover or focus (not on touch). Empty names show none.
 * @attr {number} tooltip-delay - Milliseconds before the tooltip opens (0 to 5000, default 400).
 * @attr {string} accessible-label - Explicit accessible name; wins over `alt` and `name`.
 * @attr {string} description - Extra text appended to the description read by screen readers.
 * @attr {WarAvatarStatus} status - `online | away | busy | offline`; shown as a glyph and as text, never only as colour. Unknown values are ignored.
 * @attr {WarAvatarTextAlternative} text-alternative - `sr-only | visible | hidden`: where the text form of the image, initials and status is exposed.
 * @attr {boolean} decorative - Hide a static avatar from assistive technology (interactive avatars stay exposed).
 * @attr {string} tooltip-text - Details shown in the tooltip instead of the name; also opens on keyboard focus and is linked as a description.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus (default true, `show-on-focus="false"` turns it off).
 * @attr {WarAvatarAnnounceLevel} announce-level - `off | brief | verbose`: how much of a change is announced in the polite live region (default `brief`).
 * @attr {WarAvatarMotion} motion - `auto | reduce | full`: `auto` follows `prefers-reduced-motion`.
 * @attr {boolean} touch-targets - Enlarge the hit area of interactive avatars to 44 CSS pixels (default true, `touch-targets="false"` turns it off).
 * @attr {boolean} bordered - Draws a ring around the avatar. The ring never changes the layout size.
 * @attr {string} ring-color - Custom ring colour; invalid colours are ignored.
 * @attr {WarAvatarRing} ring - `solid | gradient`; `gradient` draws a story ring from design tokens. Unknown values are ignored.
 * @attr {boolean} seen - Marks a gradient ring as seen: it turns neutral and the accessible name says so.
 * @attr {WarAvatarPresence} status - `online | away | busy | offline`; a dot with a glyph and a spoken text. Unknown values are ignored.
 * @attr {WarAvatarCorner} status-position - `top-start | top-end | bottom-start | bottom-end` (default `bottom-end`); follows the writing direction.
 * @attr {string} badge - Count or short text overlaid on the top-end corner; `0` and empty values hide it.
 * @attr {number} badge-max - Highest count shown before `99+`-style capping (1 to 999, default 99).
 * @attr {WarAvatarInitialsCase} initials-case - `upper | lower | none`; invalid values fall back to `upper`.
 * @attr {number} elevation - Shadow strength from 0 to 2; invalid values fall back to 0.
 * @attr {string} overlay - Short glyph shown on hover and focus; always visible on touch devices. Suppressed by `disabled`.
 * @attr {WarAvatarRoleMark} mark - `verified | staff | crown`; a small mark on a bottom-start corner (top-start when the status uses it).
 * @attr {WarAvatarFit} fit - `cover | contain`; `contain` is the logo mode with a neutral background and padding.
 * @attr {WarAvatarPadding} padding - `none | xs | sm | md | lg` space around the picture; defaults to `sm` with `fit="contain"`.
 * @slot icon - Custom fallback icon, shown when there is neither image nor name.
 * @slot mark - Custom mark of a bot or system account, or a custom role mark.
 * @slot placeholder - Custom silhouette art of `placeholder="silhouette"`.
 * @slot overlay - Custom overlay content, for example an upload button.
 * @slot tooltip - Custom tooltip markup; the accessible name remains derived from the avatar label.
 * @slot empty - Custom fallback content used when no image or name is available.
 * @fires {CustomEvent<{src:string}>} war-load - The image loaded.
 * @fires {CustomEvent<{src:string,reason:string}>} war-error - The image could not be used.
 * @fires {CustomEvent<{kind:string}>} war-fallback - A fallback became visible (`initials | icon`).
 * @fires {CustomEvent<{state:string,previous:string}>} war-status-change - The load state changed.
 * @fires {CustomEvent<{source:'pointer'|'keyboard'}>} war-activate - Cancelable event when an interactive avatar is activated, before `war-click`.
 * @fires {CustomEvent<{key:string,action:string}>} war-key - A key of the key map was handled.
 * @fires {CustomEvent<WarAvatarClickDetail>} war-click - The avatar was clicked or activated by keyboard; cancel it to stop navigation and selection. Disabled avatars stay silent.
 * @fires {CustomEvent<WarAvatarSelectDetail>} war-select - A selectable avatar is about to toggle; cancel it to keep the state.
 * @fires {CustomEvent<WarAvatarCopyDetail>} war-copy - Identity copy succeeded or failed.
 * @fires {CustomEvent<WarAvatarPerformanceDetail>} war-perf - Opt-in render timing and budget result.
 * @csspart frame - Sized wrapper of the picture and the mark.
 * @csspart avatar - Alias of `frame` for styling the complete avatar.
 * @csspart mark - Mark of a bot or system account, or a role mark.
 * @csspart ring - Ring behind the avatar.
 * @csspart status - Status dot.
 * @csspart badge - Badge.
 * @csspart overlay - Overlay.
 * @csspart team - Collage of a team avatar.
 * @csspart tile - One tile of a team avatar.
 * @csspart text - Label and subtitle column.
 * @csspart label - Visible name.
 * @csspart subtitle - Secondary line.
 * @csspart base - Round or square frame; a link or a button when the avatar is interactive.
 * @csspart image - The picture.
 * @csspart placeholder - Loading placeholder.
 * @csspart initials - Initials text.
 * @csspart icon - Fallback icon wrapper.
 * @csspart check - The check overlay of a selected avatar.
 * @csspart tooltip - The tooltip bubble.
 * @csspart status - Status glyph.
 * @csspart description - Text alternative.
 * @cssprop --war-avatar-size - Width and height (set by `size`).
 * @cssprop --war-avatar-radius - Corner radius; circle by default (set by `shape`).
 * @cssprop --war-avatar-background - Fallback background.
 * @cssprop --war-avatar-foreground - Fallback text and icon colour.
 * @cssprop --war-avatar-font-size - Initials size.
 * @cssprop --war-avatar-font-family - Label and subtitle typeface.
 * @cssprop --war-avatar-font-weight - Label weight.
 * @cssprop --war-avatar-numeric - Numeric glyph style (defaults to tabular figures).
 * @cssprop --war-avatar-gap - Gap between row text lines.
 * @cssprop --war-avatar-pad - Default fit padding.
 * @cssprop --war-avatar-elevation-shadow - Elevation shadow.
 * @cssprop --war-avatar-background-light - Light theme fallback background override.
 * @cssprop --war-avatar-background-dark - Dark theme fallback background override.
 * @cssprop --war-avatar-foreground-light - Light theme foreground override.
 * @cssprop --war-avatar-foreground-dark - Dark theme foreground override.
 * @cssprop --war-touch-target-size - Minimum hit area of interactive avatars (default 2.75rem).
 * @cssprop --war-avatar-ring-width - Ring width (default twice the border width).
 */
export class WarAvatar extends AvatarContentPropertiesBase {
  static override properties: PropertyDeclarations = {
    ...AvatarContentPropertiesBase.properties,
    ...AvatarInteractionPropertiesBase.properties,
  };

  static development = false;

  /** Loaded on first use (`toImage()`); `avatar/full` loads it at once. */
  static override features = defineFeatures({
    image: { props: [], load: () => import('./features/to-image.js') },
  });

  /** Registers an isolated custom-element name for microfrontends. */
  static registerAs(
    tagName: string,
    registry: CustomElementRegistry = customElements,
  ): typeof WarAvatar {
    if (!/^[a-z][.0-9_a-z-]*-[.0-9_a-z-]*$/.test(tagName)) {
      throw new TypeError(`Invalid custom element name: ${tagName}`);
    }
    const existing = registry.get(tagName);
    if (existing) {
      if (!(existing.prototype instanceof WarAvatar)) {
        throw new DOMException(`Custom element already defined: ${tagName}`, 'NotSupportedError');
      }
      return existing as typeof WarAvatar;
    }
    class ScopedWarAvatar extends WarAvatar {}
    registry.define(tagName, ScopedWarAvatar);
    return ScopedWarAvatar;
  }

  /** Milliseconds a resolved URL stays cached. */
  static resolverTtl = RESOLVER_TTL_MS;

  /** Builds token CSS and reports the contrast of the supplied brand colour. */
  static createTheme(brand: WarAvatarBrand): WarAvatarBrandTheme {
    return createAvatarTheme(brand);
  }

  /** Exports every documented token as plain text. */
  static exportTokens(theme?: Pick<WarAvatarBrandTheme, 'tokens' | 'contrast'>): string {
    return exportAvatarTokens(theme);
  }

  /** Applies an external token sheet; nonce fallback is available for CSP. */
  static applyTokens = applyAvatarTokens;

  static readonly tokenDefaults = defaultAvatarTokens();

  /** Keyboard path for every pointer action. */
  static readonly keyboardAlternatives: readonly WarAvatarKeyboardAlternative[] =
    [
      {
        pointer: 'click',
        keys: ['Enter', 'Space'],
        label: 'Activate the avatar',
      },
      {
        pointer: 'hover',
        keys: ['Tab'],
        label: 'Focus the avatar to show its details',
      },
    ];

  /** Keyboard path for every pointer action. */
  get keyboardAlternatives(): readonly WarAvatarKeyboardAlternative[] { return WarAvatar.keyboardAlternatives; }

  /** Every key the avatar responds to, for help screens. */
  static readonly keymap: readonly WarAvatarKeyBinding[] = [
    { key: 'Enter', action: 'activate', description: 'Activate the avatar.' },
    { key: 'Space', action: 'activate', description: 'Activate the avatar.' },
    {
      key: 'Escape',
      action: 'dismiss',
      description: 'Dismiss the tooltip without moving focus.',
    },
  ];

  static override styles: CSSResultGroup = [
    WarElement.styles,
    AVATAR_CORE_STYLES,
    AVATAR_LAYOUT_STYLES,
    AVATAR_STATES_STYLES,
    AVATAR_CONTROLS_STYLES,
  ];
  constructor() {
    super();
    this.addEventListener('click', getAvatarHost(this).handleClick);
    try { getAvatarHost(this).internals = this.attachInternals(); } catch { getAvatarHost(this).internals = undefined; }
  }

}


defineWarElement('avatar', WarAvatar);
