import {
  css,
  html,
  type PropertyDeclaration,
  nothing,
  type CSSResultGroup,
  type TemplateResult,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr, WAR_SHAPES } from '../../base/variants.js';
import { CardLocalize, isRtl } from './card-i18n.js';
import {
  CompositionGuard,
  dateText,
  numberText,
  resolveActionOrder,
  toDate,
  type DateOptions,
} from './card-format.js';
import { parseRatio, scanSlots, type CardSlotName } from './card-regions.js';
import {
  FLEX_ALIGN,
  OBJECT_FITS,
  alignOf,
  cssLength,
  initialsOf,
  leadingSize,
  linesOf,
  objectPositionOf,
  prefersReducedMotion,
  safeMediaUrl,
  safeSrcset,
  thresholdOf,
  type CardMediaTrack,
} from './card-layout.js';
import {
  dropIndex,
  fromNestedControl,
  groupOf,
  interactionStyles,
  safeHref,
} from './card-interaction.js';
import { applyContent, contentSummary } from './card-group.js';
import {
  accessibilityStyles,
  containsFocus,
  focusablesIn,
  nameOf,
  POLITENESS,
  slottedIn,
  touchTarget,
} from './card-a11y.js';
import { CardValidation, uniqueMessages } from './card-integration.js';
import type { WarCardEventMap } from './card-events.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { CardActions, actionStyles } from './card-actions.js';
import {
  CARD_TEST_PARTS,
  cardClock,
  cardScheduler,
  findByTestId,
  missingApis,
  nextDeterministicId,
  noteMissing,
  resetCapabilities,
  resetCardIds,
  swapLazy,
  tryObserve,
  tryObserver,
  type CardMetrics,
  type CardPerf,
  type CardResourceReport,
  type CardTestPart,
} from './card-reliability.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import {
  CARD_DENSITIES,
  inspect,
  planBrand,
  planTokenMap,
  regionDensity,
  syncHostTheme,
  type BrandOptions,
  type CardTokenInfo,
  type CardTokenReport,
  type WarCardDensity,
} from './card-theme.js';
import { en as cardEnglish } from '@warlockcode/warui-core/i18n/messages/card';
import { registerMessages } from '../../base/messages.js';

registerMessages('card', 'en', cardEnglish);
export type {
  BrandOptions,
  CardTokenInfo,
  CardTokenReport,
  WarCardDensity,
  WarCardTheme,
} from './card-theme.js';
export type {
  CardAction,
  CardActionItem,
  CardActionResult,
} from './card-actions.js';

/** Result of `getAccessibilitySnapshot()`; plain data that survives `JSON.stringify`. */
export interface CardAccessibilitySnapshot {
  testId: string | null;
  role: string;
  name: string;
  disabled: boolean;
  selected: boolean | null;
  checked: boolean | null;
  expanded: boolean | null;
  busy: boolean;
  focusable: boolean;
  tabIndex: number | null;
  focusableChildren: Array<{
    tag: string;
    role: string | null;
    name: string;
    testId: string | null;
    tabIndex: number;
  }>;
}
import {
  ACCENT_POSITIONS,
  APPEARANCES,
  LIGHTS,
  VARIANTS,
  blurOf,
  levelOf,
  radiusOf,
  surfaceStyles,
  toneOf,
} from './card-surface.js';
import { defineFeatures } from '../../base/features.js';

const MEDIA_POSITIONS = ['top', 'start', 'end', 'bottom'] as const;
const OVERLAY_POSITIONS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;
const META_POSITIONS = ['header', 'footer'] as const;
let counter = 0;
const WATCHED_ATTRIBUTES = [
  'role',
  'aria-label',
  'aria-labelledby',
  'data-testid',
];
const TRACK_KINDS = [
  'subtitles',
  'captions',
  'descriptions',
  'chapters',
  'metadata',
];

function trackList(
  tracks: Array<Omit<CardMediaTrack, 'src'> & { src?: string | undefined }>,
): TemplateResult[] {
  return tracks.map(
    (track) =>
      html`<track
        src=${track.src!}
        kind=${TRACK_KINDS.includes(track.kind ?? '') ? track.kind! : 'captions'}
        srclang=${ifDefined(track.srclang || undefined)}
        label=${ifDefined(track.label || undefined)}
        ?default=${track.default}
      />`,
  );
}

/**
 * Card with header, media, body, footer and actions regions.
 * @tag war-card
 * @attr {string} heading - Short title of the header; ignored when the `header` slot is used. Also the accessible name of the card.
 * @attr {string} subtitle - Secondary line under the title; ignored when the `header` slot is used.
 * @attr {string} meta - Subdued supporting text such as a date or author.
 * @attr {string} meta-position - Where `meta` appears: `header` (default) or `footer`.
 * @attr {string} body - Body text used when neither the `body` nor the default slot has content.
 * @attr {string} footer - Footer text used when the `footer` slot is empty.
 * @attr {number} heading-level - Level (1-6) of the title heading. Defaults to 3.
 * @attr {string} label - Explicit accessible name; takes precedence over the title.
 * @attr {string} media-position - Media placement: `top` (default), `start`, `end` or `bottom`.
 * @attr {string} media-ratio - Aspect ratio of the media such as `16/9`.
 * @attr {boolean} media-decorative - Hides the media from assistive technology.
 * @attr {boolean} label-visible - Renders `label` as visible text inside the card (`::part(label)`), so a native `<label for>` has something to show.
 * @attr {boolean} flush - Removes the region padding and the border so the consumer lays out the content (`::part(body)` and `::part(content)` stay styleable).
 * @attr {string} media-label - Accessible name of informative media.
 * @attr {string} badge - Text of the badge overlay.
 * @attr {string} badge-label - Accessible name of the overlay group.
 * @attr {string} overlay-position - Corner of the badge: `top-end` (default), `top-start`, `bottom-start` or `bottom-end`.
 * @attr {boolean} overlay-decorative - Hides all overlays from assistive technology.
 * @attr {boolean} divided - Draws rules between consecutive present regions.
 * @attr {boolean} show-divider - Per-card switch for the rules; `show-divider="false"` turns them off.
 * @attr {boolean} collapsible - Adds a header control that shows and hides the body.
 * @attr {boolean} lazy-content - Defers the body and `data-lazy-src` / `data-lazy-srcset` media until the card is expanded or within 200px of the viewport.
 * @attr {boolean} release-content - With `lazy-content`: collapsing an off-screen card releases the realised content again.
 * @attr {boolean} animate-expand - Animates the body height on expand and collapse (never with reduced motion or `deterministic`).
 * @attr {boolean} observe-size - Fires `war-size-change` when the size of the card changes.
 * @attr {string} fallback-text - Message shown instead of content that failed (built-in text when empty).
 * @attr {boolean} collect-metrics - Reports expand and collapse timings through `war-metrics-report` and `metricsHandler`.
 * @attr {boolean} deterministic - Snapshot mode: no animation, sequential ids, frozen time.
 * @attr {string} data-testid - Test id; the internal parts get `<id>-<part>`.
 * @attr {boolean} expanded - Open state of a collapsible card.
 * @attr {boolean} default-expanded - Initial `expanded` of an uncontrolled card; read once on the first render and ignored when `expanded` is set before it.
 * @attr {boolean} ssr-expanded - `expanded` state of the server markup (`ssr-expanded="false"` is a collapsed server render). The first client render adopts it when `expanded` is not set; a different `expanded` wins and `war-hydrate` reports the mismatch. Layout shift during hydration stays under 0.1 CLS.
 * @attr {string} validation-for - Ids (space separated) of a form or controls in the same tree. The card lists their constraint validation messages while they are invalid.
 * @attr {boolean} hide-when-valid - Hides a validation card while it has no messages.
 * @attr {boolean} controlled - The application owns `expanded`: a user toggle only fires `war-expand-change` with the requested state and the card changes when `expanded` is set.
 * @attr {boolean} visible - `visible="false"` hides the card from view and from the accessibility tree. `visible=false` sets the native `hidden` property and overrides the author's `hidden=false`; setting `visible` back restores it.
 * @attr {boolean} live-updates - Announces changes of `heading`, `subtitle` or `body` in a live region and flashes the card once.
 * @attr {boolean} loading - Shows a skeleton and marks the card busy.
 * @attr {number} skeleton-lines - Number of skeleton body lines (default 3).
 * @attr {string} empty - Message shown when the card has no meaningful content.
 * @attr {string} empty-align - Empty state layout: `center` (default) or `stretch`.
 * @attr {string} variant - Surface treatment: `filled` (default), `outlined`, `soft` or `elevated`.
 * @attr {string} appearance - Shared fill treatment (`filled`, `outlined`, `soft`); used when `variant` is not set.
 * @attr {string} tone - Shared tone used by the soft variant, the gradient and the accent default.
 * @attr {string} elevation - Resting elevation: 0-5 or `none`, `low`, `medium`, `high`. The elevated variant defaults to 2.
 * @attr {string} hover-elevation - Elevation while the pointer hovers an interactive card.
 * @attr {string} focus-elevation - Elevation while an interactive card has focus.
 * @attr {boolean} interactive - Makes the card focusable and adds hover, press and elevation feedback.
 * @attr {string} radius - Corner radius: `none`, `sm`, `md`, `lg`, `xl`, `full` or a CSS length.
 * @attr {string} shape - Shared corner treatment (`rounded`, `square`, `pill`, `circle`); `radius` wins.
 * @attr {string} accent - Accent strip tone (`primary`, `success`...); empty or `none` turns it off.
 * @attr {string} accent-position - Accent edge: `start` (default), `end`, `top` or `bottom`.
 * @attr {boolean} selected - Selected state; exposed as `aria-pressed` (button) or `aria-checked` (radio when `name` is set).
 * @attr {boolean} selectable - Clicking or pressing Enter/Space toggles `selected`. Standalone cards are exposed as a toggle button, cards with a `name` as radios (wrap them in `role="radiogroup"`).
 * @attr {string} name - Group name: only one selectable card per name is selected, and name groups share roving focus and exclusive expansion.
 * @attr {string} href - Turns the card into a link (role `link`); unsafe schemes such as `javascript:` are ignored.
 * @attr {string} target - `_self` (default) or `_blank` for `href`.
 * @attr {boolean} roving-tabindex - Only one card of the group is in the tab order; arrow keys, Home and End move focus.
 * @attr {string} orientation - Arrow keys used by the roving group and the drop indicator: `both` (default), `horizontal` or `vertical`.
 * @attr {boolean} favouritable - Shows the favourite toggle in the header.
 * @attr {boolean} favourited - Favourite state.
 * @attr {boolean} pending - An action started from the card is running: shows a spinner, sets `aria-busy` and ignores activation.
 * @attr {boolean} reorderable - Cards of the same parent can be reordered by dragging or with Alt+Arrow keys.
 * @attr {number} long-press-delay - Milliseconds a touch or pen press must last to count as a long press (default 500, 0 turns it off).
 * @attr {number} double-activate-delay - Milliseconds within which a second activation is a double activation (default 0 = off).
 * @attr {string} focus-ring - `auto` (default, keyboard focus only) or `always`.
 * @attr {boolean} checked - Checked state (exposed as `aria-checked`).
 * @attr {boolean} checkable - Exposes the card as a checkbox so an unchecked card reports `aria-checked="false"`.
 * @attr {boolean} focus-on-expand - Moves focus into the body (first focusable element, else the body) when the user expands the card.
 * @attr {boolean} restore-focus - On collapse, focus that sat in the hidden body returns to the expand control (default true); `false` falls back to the card itself.
 * @attr {boolean} announce-changes - Announces expansion and selection changes in the live region.
 * @attr {string} politeness - Live region politeness: `polite` (default), `assertive` or `off`.
 * @attr {string} live-region - Id of an element in the same root that receives the announcements instead of the built-in region.
 * @attr {number} announce-delay - Milliseconds during which a burst of announcements collapses to its last message (default 250).
 * @attr {string} forced-colors - `auto` follows the system, `on` simulates forced colours, `off` opts out.
 * @attr {boolean} respect-reduced-motion - Honours `prefers-reduced-motion` (default true); `false` forces full motion for testing.
 * @attr {number} min-touch-target - Minimum size in CSS pixels of the card surface and its controls (default 44, 0 disables).
 * @attr {string} reorder-instructions - Description announced for reorderable cards (default: a localized hint).
 * @attr {boolean} disabled - Dims the card, ignores activation and removes it from the tab order.
 * @attr {boolean} read-only - Marks the card read-only; navigation stays possible.
 * @attr {string} surface - `solid` (default) or `glass` (translucent with backdrop blur).
 * @attr {string} blur-radius - Backdrop blur of the glass surface: a number of pixels or a CSS length.
 * @attr {boolean} gradient - Token based gradient from the surface to the tone container.
 * @attr {string} surface-tone - Tone of the gradient and soft surface; falls back to `tone`.
 * @attr {string} light-direction - Shadow light source: `top` (default), `bottom`, `start`, `end`, `top-start` or `top-end`.
 * @attr {string} print-variant - `simplified` (default) flattens shadows, blur and gradients when printing; `preserve` keeps them.
 * @attr {string} media-src - Image or video URL rendered in the media region when the `media` slot is empty. Only http(s), relative and `data:image` URLs are used.
 * @attr {string} media-srcset - Responsive candidates for `media-src` (images); unsafe candidates are dropped.
 * @attr {string} media-sizes - `sizes` of the generated image.
 * @attr {string} media-alt - Text alternative of the generated image. Empty marks it decorative.
 * @attr {string} media-kind - `image` (default) or `video`: what `media-src` is.
 * @attr {string} object-fit - How media fills its box: `cover` (default), `contain`, `fill`, `none` or `scale-down`.
 * @attr {string} object-position - Where media sits in its box: keywords, percentages or lengths such as `50% 20%`.
 * @attr {boolean} lazy-media - Loads generated media only when the card nears the viewport (always eager when printing).
 * @attr {string} poster - Poster frame of generated video.
 * @attr {boolean} autoplay - Plays generated or slotted video on load; forced muted and skipped under reduced motion.
 * @attr {boolean} muted - Mutes video. Videos that autoplay are always muted.
 * @attr {boolean} media-loop - Loops video.
 * @attr {string} media-controls - Native video controls; `media-controls="false"` hides them.
 * @attr {boolean} play-on-hover - Plays video while the card is hovered or focused and pauses it afterwards (muted).
 * @attr {number} title-lines - Clamps the heading to this many lines (0 = off).
 * @attr {number} body-lines - Clamps the body to this many lines (0 = off).
 * @attr {number} line-clamp - Default line limit of heading, subtitle and body when no specific limit is set.
 * @attr {boolean} clamp-title - Adds a `title` attribute with the full text to clamped text.
 * @attr {boolean} clamp-expandable - Adds a control that reveals the full clamped text.
 * @attr {string} action-order - `primary-first`, `primary-last` or empty/`auto` (default): follow the convention of the language.
 * @attr {number} amount - Number shown formatted for the active language (Intl.NumberFormat); empty shows nothing.
 * @attr {string} currency - ISO 4217 code that makes `amount` a price.
 * @attr {string} published - Date or ISO timestamp shown formatted for the active language; invalid values show nothing.
 * @attr {string} time-zone - IANA time zone of `published`; invalid values fall back to the runtime zone.
 * @attr {string} calendar - Calendar of `published` (`gregory`, `islamic`, `buddhist`...); invalid values fall back to the default.
 * @attr {string} date-style - `full`, `long`, `medium` (default) or `short`.
 * @attr {string} time-style - `full`, `long`, `medium` or `short`; adds the time of day.
 * @attr {number} max-visible-actions - Declared actions beyond this number (primary first) move into a "More" menu; 0 shows all.
 * @attr {boolean} confirm-destructive - Destructive actions ask for confirmation before they run.
 * @attr {number} confirm-timeout - Milliseconds after which an open confirmation cancels itself (0 = never).
 * @attr {boolean} shortcut-hints - Shows the keyboard shortcut of each action next to its label.
 * @attr {boolean} busy - Disables every action, marks the action group `aria-busy` and dims it.
 * @attr {boolean} actions-disabled - Disables every declared action without the busy treatment.
 * @attr {boolean} full-width-action - A single visible action stretches over the full width.
 * @attr {number} body-columns - Flows the body into up to this many columns when there is room.
 * @attr {string} column-gap - Gap between body columns (number = px, or a CSS length).
 * @attr {string} icon - Short glyph shown before the heading; decorative.
 * @attr {string} avatar - Avatar image URL shown before the heading; falls back to initials of the heading.
 * @attr {string} avatar-label - Accessible name of the avatar when it conveys identity; without it the avatar is decorative.
 * @attr {number} media-hide-below - Hides the media when the card is narrower than this many pixels.
 * @attr {number} media-replace-below - Shows the `media-replacement` slot instead of the media below this many pixels.
 * @attr {string} media-width - Width of side media: a percentage (proportional) or a length (fixed). Default 33%.
 * @attr {number} stack-below - Side media moves above (or below) the content when the card is narrower than this many pixels.
 * @attr {string} align - Horizontal alignment of header, body, footer and actions: `start`, `center` or `end` (logical, follows the writing direction).
 * @attr {string} header-align - Alignment of the header; overrides `align`.
 * @attr {string} content-align - Alignment of the body; overrides `align`.
 * @attr {string} footer-align - Alignment of the footer; overrides `align`.
 * @attr {string} actions-align - Alignment of the actions; overrides `align`.
 * @attr {string} vertical-align - Vertical position of the body in spare height: `start`, `center` or `end`.
 * @attr {string} min-width - Minimum card width.
 * @attr {string} max-width - Maximum card width.
 * @attr {string} min-height - Minimum card height.
 * @attr {string} max-height - Maximum card height; the body scrolls when the content does not fit.
 * @attr {string} max-body-height - Maximum height of the body before it scrolls.
 * @attr {boolean} body-scroll - Makes the body a scrollable region inside a card of limited height.
 * @attr {string} theme - `auto` (default), `light`, `dark` or `high-contrast`. `auto` follows `[data-war-theme]`, `[data-theme]`, `.dark` ancestors and `prefers-color-scheme`. Never changes content or state.
 * @attr {string} density - `compact`, `comfortable` or `spacious`. Without it, the nearest `data-war-density` region, then `WarUIConfig` density, then `comfortable`. Touch targets keep `min-touch-target`.
 * @attr {boolean} unstyled - Drops the default surface skin (fill, border, radius, shadow); state, keyboard, ARIA and events stay. Explicit `--war-card-*` tokens still apply.
 * @slot header - Custom header; replaces title, subtitle and meta.
 * @slot media - Image, video or custom media.
 * @slot media-replacement - Shown instead of the media below `media-replace-below`.
 * @slot leading - Custom leading visual (icon, avatar) before the heading.
 * @slot - Body fallback when the `body` slot is not used.
 * @slot body - Body content.
 * @slot footer - Footer content.
 * @slot actions - Buttons and links.
 * @slot badge - Overlay at `overlay-position`.
 * @slot overlay-top-start - Overlay in the top start corner.
 * @slot overlay-top-end - Overlay in the top end corner.
 * @slot overlay-bottom-start - Overlay in the bottom start corner.
 * @slot overlay-bottom-end - Overlay in the bottom end corner.
 * @slot skeleton - Custom loading placeholder.
 * @slot empty - Custom empty state.
 * @slot context-menu - Extra items of the context menu (buttons).
 * @fires {CustomEvent<{expanded:boolean}>} war-expand-change - The user expanded or collapsed the body.
 * @fires {CustomEvent<{source:'pointer'|'keyboard';href:string}>} war-activate - Cancelable. The card was clicked or activated with Enter or Space.
 * @fires {CustomEvent<{source:'pointer'|'keyboard'}>} war-double-activate - A second activation within `double-activate-delay`, or Shift+Enter.
 * @fires {CustomEvent<{selected:boolean;name:string}>} war-select-change - Cancelable. The user (or the group) changed `selected`.
 * @fires {CustomEvent<{favourited:boolean}>} war-favourite-change - Cancelable. The user toggled the favourite control.
 * @fires {CustomEvent<{index:number}>} war-drag-start - A reorderable card was picked up.
 * @fires {CustomEvent<{from:number;to:number;source:'pointer'|'keyboard'}>} war-drop - Cancelable. A card is dropped at a new index; unless canceled the card is moved in the DOM.
 * @fires {CustomEvent<{x:number;y:number}>} war-long-press - A touch or pen press lasted `long-press-delay`.
 * @fires {CustomEvent<{open:boolean}>} war-context-menu-change - The context menu opened or closed.
 * @fires {CustomEvent<{id:string}>} war-context-action - A context action was chosen.
 * @fires {CustomEvent<{id:string;parent:string;source:'pointer'|'keyboard'|'shortcut'|'menu';until:(task:Promise<unknown>)=>void}>} war-action - Cancelable. A declared action ran. Call `until(promise)` to keep it loading while the promise runs.
 * @fires {CustomEvent<{id:string;pressed:boolean}>} war-action-toggle - Cancelable. A toggle or switch action changed.
 * @fires {CustomEvent<{id:string;open:boolean}>} war-action-confirm-change - The confirmation of a destructive action opened or closed.
 * @fires {CustomEvent<{open:boolean;owner:string}>} war-action-menu-change - The overflow or split menu opened or closed.
 * @fires {CustomEvent<{status:'success'|'error'|'none'}>} war-action-result-change - The action result appeared, changed or reverted.
 * @fires {CustomEvent<{valid:boolean;messages:string[]}>} war-validation-change - The messages of the linked controls or of `validationErrors` changed.
 * @fires {CustomEvent<{expanded:boolean;mismatch:boolean}>} war-hydrate - The first client render adopted `ssr-expanded` or `default-expanded`; `mismatch` is true when `expanded` disagreed with the server markup.
 * @fires {CustomEvent<{src:string}>} war-media-load - Generated media finished loading.
 * @fires {CustomEvent<{src:string}>} war-media-error - Generated media failed to load.
 * @fires {CustomEvent<{reason:'blocked'|'reduced-motion'}>} war-autoplay-blocked - The browser refused to start video.
 * @fires {CustomEvent<{width:number;height:number}>} war-size-change - With `observe-size`: the observed size of the card changed (coalesced, once per turn).
 * @fires {CustomEvent<{state:'ready'|'deferred'}>} war-content-state-change - `lazy-content` realised or released the body.
 * @fires {CustomEvent<{source:'render'|'content'|'media'|'animation';message:string;count:number;recoverable:boolean}>} war-content-error - A fault was caught; `render` and `content` faults show the fallback.
 * @fires {CustomEvent<{type:'expand'|'collapse';renderMs:number;animationMs:number;queuedMs:number;totalMs:number;contentHeight:number;animated:boolean;reducedMotion:boolean}>} war-metrics-report - With `collect-metrics`: timings of one expand or collapse.
 * @csspart base - Card surface.
 * @csspart container - Same element as `base`.
 * @csspart content - Wrapper of header, body, footer and actions.
 * @csspart media - Media region.
 * @csspart header - Header region.
 * @csspart title - Title heading.
 * @csspart subtitle - Subtitle.
 * @csspart meta - Meta text.
 * @csspart label - Visible label rendered by `label-visible`.
 * @csspart body - Body region; default slot content and `body` text render inside it, so style it for custom layouts, e.g. `war-card::part(body) { display: flex; gap: 1ch }`.
 * @csspart footer - Footer region.
 * @csspart actions - Actions region.
 * @csspart toggle - Expand control.
 * @csspart overlay - Overlay layer.
 * @csspart skeleton - Loading placeholder.
 * @csspart media-item - Generated image or video.
 * @csspart media-placeholder - Placeholder shown while generated media is pending.
 * @csspart leading - Leading icon or avatar.
 * @csspart clamp-toggle - Control that expands clamped text.
 * @csspart empty - Empty state.
 * @csspart favourite - Favourite toggle.
 * @csspart spinner - Pending indicator.
 * @csspart drop-indicator - Line marking where a dragged card will land.
 * @csspart action-group - Group that holds the declared actions.
 * @csspart action - Every declared action control.
 * @csspart action-primary - The primary action.
 * @csspart action-secondary - Secondary actions.
 * @csspart action-link - Actions rendered as links.
 * @csspart action-toggle - Toggle and switch actions.
 * @csspart action-icon-only - Icon-only actions.
 * @csspart action-more - Overflow control.
 * @csspart action-split - Wrapper of a split button.
 * @csspart action-split-toggle - Chevron of a split button.
 * @csspart action-icon - Icon of an action.
 * @csspart action-label - Label of an action.
 * @csspart action-spinner - Loading indicator of an action.
 * @csspart action-shortcut - Shortcut hint.
 * @csspart action-menu - Overflow or split menu.
 * @csspart action-menu-item - Item of that menu.
 * @csspart tooltip - Tooltip of an action.
 * @csspart confirm - Inline confirmation of a destructive action.
 * @csspart confirm-cancel - Cancel button of the confirmation.
 * @csspart confirm-accept - Confirm button of the confirmation.
 * @csspart result - Outcome message of an action.
 * @csspart context-menu - Context menu.
 * @csspart context-item - Item of the context menu.
 * @csspart deferred - Placeholder of a body that waits for `lazy-content`.
 * @csspart fallback - Message shown instead of content that failed.
 * @csspart retry - Button of the fallback that shows the content again.
 * @cssprop --war-card-foreground - Text colour.
 * @cssprop --war-card-border-width - Border width.
 * @cssprop --war-card-font-family - Font family of the card.
 * @cssprop --war-card-font-size - Base font size (default from `density`).
 * @cssprop --war-card-title-size - Font size of the title.
 * @cssprop --war-card-title-weight - Font weight of the title.
 * @cssprop --war-card-subtitle-color - Colour of subtitle, meta and footer text.
 * @cssprop --war-card-shadow-1 - Shadow of elevation 1; `--war-card-shadow-2` to `-5` follow. Elevation 0 is always none.
 * @cssprop --war-card-duration - Duration of built-in transitions (default 0.15s). Reduced motion overrides it.
 * @cssprop --war-card-easing - Easing of built-in transitions (default ease).
 * @cssprop --war-card-hc-border-color - Border colour under `theme="high-contrast"`.
 * @cssprop --war-card-hc-border-width - Border width under `theme="high-contrast"` (default 2px).
 * @cssprop --war-card-print-background - Background when printing.
 * @cssprop --war-card-print-foreground - Text colour when printing.
 * @cssprop --war-card-print-border-color - Border colour when printing.
 * @cssprop --war-card-print-border-width - Border width when printing.
 * @cssprop --war-card-background - Surface colour; inherited by nested cards unless overridden.
 * @cssprop --war-card-nested-background - Surface colour of nested cards.
 * @cssprop --war-card-border-color - Border colour.
 * @cssprop --war-card-radius - Corner radius.
 * @cssprop --war-card-padding - Region padding.
 * @cssprop --war-card-gap - Gap between actions.
 * @cssprop --war-card-action-min-size - Minimum size of action controls (icon-only default 2.75rem).
 * @cssprop --war-card-divider-width - Width of dividers; `0` turns them off for all descendants.
 * @cssprop --war-card-divider-color - Colour of dividers.
 * @cssprop --war-card-media-ratio - Aspect ratio of the media.
 * @cssprop --war-card-media-fit - Default object-fit of media.
 * @cssprop --war-card-column-min-width - Minimum width of a body column (default 14rem).
 * @cssprop --war-card-leading-size - Size of the leading icon or avatar.
 * @cssprop --war-card-shadow-1 - Shadow of elevation 1; levels 1-5 each have their own property.
 * @cssprop --war-card-accent-color - Colour of the accent strip.
 * @cssprop --war-card-accent-width - Thickness of the accent strip.
 * @cssprop --war-card-selected-color - Colour of the selected outline.
 * @cssprop --war-card-focus-ring-color - Colour of the keyboard focus ring.
 * @cssprop --war-card-focus-ring-width - Width of the keyboard focus ring.
 * @cssprop --war-card-focus-ring-offset - Offset of the keyboard focus ring.
 * @cssprop --war-card-favourite-color - Colour of the favourite toggle.
 * @cssprop --war-card-drop-color - Colour of the drop indicator.
 */
export class WarCard extends WarElement {
  /** Makes the host labellable so a native `<label for>` can target it. */
  static formAssociated = true;
  readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  static override properties = {
    heading: { type: String },
    subtitle: { type: String },
    meta: { type: String },
    metaPosition: { attribute: 'meta-position', reflect: true },
    body: { type: String },
    footer: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
    label: { type: String },
    labelVisible: { type: Boolean, attribute: 'label-visible', reflect: true },
    flush: { type: Boolean, reflect: true },
    mediaPosition: { attribute: 'media-position', reflect: true },
    mediaRatio: { attribute: 'media-ratio' },
    mediaDecorative: { type: Boolean, attribute: 'media-decorative' },
    mediaLabel: { attribute: 'media-label' },
    mediaSrc: { attribute: 'media-src' },
    mediaSrcset: { attribute: 'media-srcset' },
    mediaSizes: { attribute: 'media-sizes' },
    mediaAlt: { attribute: 'media-alt' },
    mediaKind: { attribute: 'media-kind', reflect: true },
    objectFit: { attribute: 'object-fit', reflect: true },
    objectPosition: { attribute: 'object-position', reflect: true },
    lazyMedia: { type: Boolean, attribute: 'lazy-media', reflect: true },
    poster: {},
    autoplay: { type: Boolean, reflect: true },
    muted: { type: Boolean, reflect: true },
    mediaLoop: { type: Boolean, attribute: 'media-loop' },
    mediaControls: {
      attribute: 'media-controls',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    playOnHover: { type: Boolean, attribute: 'play-on-hover' },
    mediaTracks: { attribute: false },
    titleLines: { type: Number, attribute: 'title-lines' },
    bodyLines: { type: Number, attribute: 'body-lines' },
    lineClamp: { type: Number, attribute: 'line-clamp' },
    clampTitle: { type: Boolean, attribute: 'clamp-title' },
    clampExpandable: { type: Boolean, attribute: 'clamp-expandable' },
    bodyColumns: { type: Number, attribute: 'body-columns' },
    columnGap: { attribute: 'column-gap' },
    icon: {},
    avatar: {},
    avatarLabel: { attribute: 'avatar-label' },
    mediaHideBelow: { type: Number, attribute: 'media-hide-below' },
    mediaReplaceBelow: { type: Number, attribute: 'media-replace-below' },
    mediaWidth: { attribute: 'media-width' },
    stackBelow: { type: Number, attribute: 'stack-below' },
    align: { reflect: true },
    headerAlign: { attribute: 'header-align' },
    contentAlign: { attribute: 'content-align' },
    footerAlign: { attribute: 'footer-align' },
    actionsAlign: { attribute: 'actions-align' },
    verticalAlign: { attribute: 'vertical-align' },
    minWidth: { attribute: 'min-width' },
    maxWidth: { attribute: 'max-width' },
    minHeight: { attribute: 'min-height' },
    maxHeight: { attribute: 'max-height' },
    maxBodyHeight: { attribute: 'max-body-height' },
    bodyScroll: { type: Boolean, attribute: 'body-scroll', reflect: true },
    mediaReady: { state: true },
    mediaState: { state: true },
    clampOverflow: { state: true },
    clampExpanded: { state: true },
    avatarFailed: { state: true },
    scrollOverflow: { state: true },
    badge: { type: String },
    badgeLabel: { attribute: 'badge-label' },
    overlayPosition: { attribute: 'overlay-position', reflect: true },
    overlayDecorative: { type: Boolean, attribute: 'overlay-decorative' },
    divided: { type: Boolean, reflect: true },
    showDivider: {
      attribute: 'show-divider',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    collapsible: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    controlled: { type: Boolean, reflect: true },
    defaultExpanded: { type: Boolean, attribute: 'default-expanded' },
    ssrExpanded: {
      attribute: 'ssr-expanded',
      converter: {
        fromAttribute: (v: string | null) => v !== null && v !== 'false',
      },
    },
    validationFor: { attribute: 'validation-for' },
    validationErrors: { attribute: false },
    hideWhenValid: {
      type: Boolean,
      attribute: 'hide-when-valid',
      reflect: true,
    },
    validationNative: { state: true },
    focusOnExpand: { type: Boolean, attribute: 'focus-on-expand' },
    restoreFocus: {
      attribute: 'restore-focus',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    politeness: { reflect: true },
    liveRegion: { attribute: 'live-region' },
    announceDelay: { type: Number, attribute: 'announce-delay' },
    forcedColors: { attribute: 'forced-colors', reflect: true },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? null : 'false'),
      },
    },
    minTouchTarget: { type: Number, attribute: 'min-touch-target' },
    reorderInstructions: { attribute: 'reorder-instructions' },
    visible: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? null : 'false'),
      },
    },
    liveUpdates: { type: Boolean, attribute: 'live-updates' },
    loading: { type: Boolean, reflect: true },
    skeletonLines: { type: Number, attribute: 'skeleton-lines' },
    empty: { type: String },
    emptyAlign: { attribute: 'empty-align', reflect: true },
    variant: { reflect: true },
    appearance: { reflect: true },
    tone: { reflect: true },
    elevation: { reflect: true },
    hoverElevation: { attribute: 'hover-elevation', reflect: true },
    focusElevation: { attribute: 'focus-elevation', reflect: true },
    interactive: { type: Boolean, reflect: true },
    radius: { reflect: true },
    shape: { reflect: true },
    accent: { reflect: true },
    accentPosition: { attribute: 'accent-position', reflect: true },
    selected: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    checked: { type: Boolean, reflect: true },
    checkable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rovingTabindex: {
      type: Boolean,
      attribute: 'roving-tabindex',
      reflect: true,
    },
    orientation: { reflect: true },
    favouritable: { type: Boolean, reflect: true },
    favourited: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    doubleActivateDelay: { type: Number, attribute: 'double-activate-delay' },
    focusRing: { attribute: 'focus-ring', reflect: true },
    contextActions: { attribute: false },
    primaryAction: { attribute: false },
    secondaryActions: { attribute: false },
    actionOrder: { attribute: 'action-order' },
    amount: {},
    currency: {},
    published: {},
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    dateStyle: { attribute: 'date-style' },
    timeStyle: { attribute: 'time-style' },
    maxVisibleActions: { type: Number, attribute: 'max-visible-actions' },
    confirmDestructive: { type: Boolean, attribute: 'confirm-destructive' },
    confirmTimeout: { type: Number, attribute: 'confirm-timeout' },
    actionLoading: { attribute: false },
    actionDisabled: { attribute: false },
    actionShortcut: { attribute: false },
    shortcutHints: { type: Boolean, attribute: 'shortcut-hints' },
    busy: { type: Boolean, reflect: true },
    actionsDisabled: {
      type: Boolean,
      attribute: 'actions-disabled',
      reflect: true,
    },
    fullWidthAction: { type: Boolean, attribute: 'full-width-action' },
    actionResult: { attribute: false },
    menu: { state: true },
    announcement: { state: true },
    dropEdge: { state: true },
    dragging: { state: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    surface: { reflect: true },
    blurRadius: { attribute: 'blur-radius', reflect: true },
    gradient: { type: Boolean, reflect: true },
    surfaceTone: { attribute: 'surface-tone', reflect: true },
    lightDirection: { attribute: 'light-direction', reflect: true },
    printVariant: { attribute: 'print-variant', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    tokenMap: { attribute: false },
    present: { state: true },
    nested: { state: true },
    lazyContent: { type: Boolean, attribute: 'lazy-content', reflect: true },
    releaseContent: { type: Boolean, attribute: 'release-content' },
    animateExpand: { type: Boolean, attribute: 'animate-expand' },
    observeSize: { type: Boolean, attribute: 'observe-size' },
    fallbackText: { attribute: 'fallback-text' },
    errorHandler: { attribute: false },
    collectMetrics: { type: Boolean, attribute: 'collect-metrics' },
    metricsHandler: { attribute: false },
    deterministic: { type: Boolean, reflect: true },
    testId: { attribute: 'data-testid', reflect: true },
    testIds: { attribute: false },
    contentPhase: { state: true },
    fault: { state: true },
    closing: { state: true },
  };

  /** Loaded when one of their properties is set; `card/full` loads all. */
  static override features = defineFeatures({
    unstyled: {
      props: { unstyled: false },
      load: () => import('./features/unstyled.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    surfaceStyles,
    interactionStyles,
    actionStyles,
    accessibilityStyles,
    css`
      :host([data-validation='valid'][hide-when-valid]) {
        display: none !important;
      }
      [part~='validation'] {
        color: var(--war-color-danger, currentColor);
      }
      [part~='validation'] ul {
        margin: 0;
        padding-inline-start: 1.25em;
      }
      :host(:not([data-hydrated])) {
        --war-card-duration: 0s;
      }
      :host([hidden]) {
        display: none !important;
      }
      :host([data-updated]) {
        animation: war-card-updated 0.6s ease-out;
      }
      @keyframes war-card-updated {
        from {
          box-shadow: 0 0 0 3px
            color-mix(in oklch, var(--war-color-primary) 45%, transparent);
        }
        to {
          box-shadow: 0 0 0 3px transparent;
        }
      }
      :host([flush]) article {
        border-width: 0;
      }
      [part='label'] {
        padding: var(--war-card-pad);
        font-weight: var(--war-font-weight-medium, 600);
      }
      :host {
        display: block;
        --war-card-pad: var(--war-card-padding, var(--war-space-md));
        min-width: var(--war-card-min-width, 0);
        max-width: var(--war-card-max-width, none);
        min-height: var(--war-card-min-height, 0);
        max-height: var(--war-card-max-height, none);
      }
      :host([flush]) .region,
      :host([flush]) [part='label'] {
        padding: 0;
      }
      article {
        display: flex;
        flex-direction: column;
        position: relative;
        height: 100%;
        min-width: 0;
        min-height: var(--war-card-min-height, 0);
        max-height: var(--war-card-max-height, none);
        overflow: hidden;
        background: var(
          --war-card-background,
          var(--_surface, var(--war-color-surface))
        );
        border: var(--war-card-border-width, 1px) solid
          var(--war-card-border-color, var(--war-color-border-subtle));
        border-radius: var(
          --war-card-radius,
          var(--_radius, var(--war-radius-md))
        );
        color: var(--war-card-foreground, var(--war-color-on-surface, inherit));
        font-family: var(--war-card-font-family, inherit);
        font-size: var(--war-card-font-size, var(--_d-font, inherit));
      }
      article[data-density='compact'] {
        --war-card-pad: var(--war-card-padding, var(--war-space-sm));
        --_d-font: var(--war-font-size-sm, 0.875rem);
        --_d-gap: var(--war-space-xs, 0.25rem);
      }
      article[data-density='spacious'] {
        --war-card-pad: var(--war-card-padding, var(--war-space-lg));
        --_d-gap: var(--war-space-md, 1rem);
      }
      :host([data-war-theme='high-contrast']) article {
        border: var(--war-card-hc-border-width, 2px) solid
          var(
            --war-card-hc-border-color,
            var(--war-color-on-surface, CanvasText)
          );
        box-shadow: none !important;
      }
      :host([data-war-theme='high-contrast']:focus-visible),
      :host([data-war-theme='high-contrast'][focus-ring='always']:focus) {
        outline-width: max(4px, var(--war-card-focus-ring-width, 2px));
      }
      article[data-media='start'],
      article[data-media='end'] {
        flex-direction: row;
      }
      article[data-nested] {
        background: var(
          --war-card-nested-background,
          var(--war-card-background, var(--_surface, var(--war-color-surface)))
        );
      }
      .content {
        display: flex;
        flex: 1 1 0;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
      }
      [part~='media'] {
        position: relative;
        overflow: hidden;
        flex: none;
        aspect-ratio: var(--war-card-media-ratio, auto);
      }
      article[data-media='start'] [part~='media'],
      article[data-media='end'] [part~='media'] {
        width: var(--_media-w, 33%);
        aspect-ratio: auto;
      }
      ::slotted([slot='media']),
      [part~='media-item'] {
        display: block;
        width: 100%;
        height: 100%;
        max-height: var(--war-card-media-max-height, 24rem);
        object-fit: var(--_fit, var(--war-card-media-fit, cover));
        object-position: var(--_position, 50% 50%);
      }
      [part~='media-placeholder'] {
        position: absolute;
        inset: 0;
        min-height: 4rem;
        background: var(--war-color-border-subtle);
      }
      [part~='media-placeholder'][data-pending] {
        animation: pulse 1.2s ease-in-out infinite;
      }
      [part~='media'][data-state='loaded'] [part~='media-placeholder'] {
        display: none;
      }
      [part~='media'][data-state='error'] [part~='media-item'] {
        visibility: hidden;
      }
      [part~='leading'] {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--war-card-leading-size, var(--_lead, 2.5rem));
        height: var(--war-card-leading-size, var(--_lead, 2.5rem));
        max-width: 40%;
        overflow: hidden;
        border-radius: var(--war-radius-full);
        background: var(--war-color-border-subtle);
        color: var(--war-color-on-surface);
        font-size: calc(
          var(--war-card-leading-size, var(--_lead, 2.5rem)) * 0.45
        );
        line-height: 1;
      }
      [part~='leading'] img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .head[data-leading] {
        align-items: center;
      }
      [part~='title'],
      [part~='subtitle'],
      [part~='meta'],
      [part~='header'],
      [part~='body'],
      [part~='footer'] {
        unicode-bidi: isolate;
      }
      [part~='header'] {
        text-align: var(--_ta-header, start);
      }
      [part~='body'] {
        text-align: var(--_ta-body, start);
      }
      [part~='footer'] {
        text-align: var(--_ta-footer, start);
      }
      .clamp {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--_lines);
        line-clamp: var(--_lines);
        overflow: hidden;
        overflow-wrap: break-word;
        word-break: normal;
        hyphens: manual;
      }
      .text[data-columns] {
        column-count: var(--_cols);
        column-width: var(--war-card-column-min-width, 14rem);
        column-gap: var(--_col-gap, var(--war-space-md));
      }
      [part~='clamp-toggle'] {
        margin-block-start: var(--war-space-xs);
        padding: 0;
        font: inherit;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-primary);
        background: none;
        border: 0;
        cursor: pointer;
        text-decoration: underline;
      }
      .region[data-scroll] {
        flex: 0 1 auto;
        min-height: 0;
        max-height: var(--_max-body, none);
        overflow: auto;
      }
      .region[data-scroll]:focus-visible {
        outline: 2px solid
          var(--war-card-focus-ring-color, var(--war-color-primary));
        outline-offset: -2px;
      }
      .region[data-valign] {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        justify-content: var(--_valign);
      }
      @media print {
        .text[data-columns] {
          column-count: 1;
          column-width: auto;
        }
      }
      .region {
        padding: var(--war-card-pad);
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .region[data-divider] {
        border-block-start: var(--war-card-divider-width, 1px) solid
          var(--war-card-divider-color, var(--war-color-border-subtle));
      }
      .head {
        display: flex;
        gap: var(--war-space-sm);
        align-items: flex-start;
      }
      .titles {
        flex: 1;
        min-width: 0;
      }
      [part~='title'] {
        font-weight: var(
          --war-card-title-weight,
          var(--war-font-weight-semibold, 600)
        );
        font-size: var(--war-card-title-size, var(--war-font-size-lg));
      }
      [part~='subtitle'],
      [part~='meta'] {
        color: var(
          --war-card-subtitle-color,
          var(--war-color-on-surface-subtle)
        );
        font-size: var(--war-font-size-sm);
      }
      [part~='toggle'] {
        flex: none;
        font: inherit;
        color: inherit;
        background: transparent;
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-sm);
        min-width: 2rem;
        min-height: 2rem;
        cursor: pointer;
      }
      [part~='toggle'] span {
        display: inline-block;
        transition: transform var(--war-card-duration, 0.15s)
          var(--war-card-easing, ease);
      }
      [part~='toggle'][aria-expanded='true'] span {
        transform: rotate(180deg);
      }
      [part~='footer'] {
        color: var(
          --war-card-subtitle-color,
          var(--war-color-on-surface-subtle)
        );
      }
      [part~='actions'] {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-card-gap, var(--_d-gap, var(--war-space-sm)));
        justify-content: var(--_ja-actions, flex-end);
      }
      [hidden] {
        display: none !important;
      }
      [part~='empty'] {
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        color: var(--war-color-on-surface-subtle);
      }
      :host([empty-align='stretch']) [part~='empty'] {
        align-items: stretch;
        justify-content: stretch;
        flex: 1;
        text-align: start;
      }
      [part~='overlay'] {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      [part~='overlay'] > * {
        position: absolute;
        pointer-events: auto;
        display: flex;
        gap: var(--war-space-xs);
        padding: var(--war-space-sm);
        max-width: 100%;
      }
      .top-start {
        inset-block-start: 0;
        inset-inline-start: 0;
      }
      .top-end {
        inset-block-start: 0;
        inset-inline-end: 0;
      }
      .bottom-start {
        inset-block-end: 0;
        inset-inline-start: 0;
      }
      .bottom-end {
        inset-block-end: 0;
        inset-inline-end: 0;
      }
      :host([data-deterministic]),
      :host([data-deterministic]) *,
      :host([data-deterministic]) *::before,
      :host([data-deterministic]) *::after {
        animation: none !important;
        transition: none !important;
      }
      [part~='deferred'] {
        min-block-size: 3rem;
      }
      [part~='fallback'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm);
        padding: var(--war-space-sm);
        color: var(--war-color-danger);
      }
      [part~='retry'] {
        font: inherit;
        cursor: pointer;
      }
      .badge-text {
        padding: 0 var(--war-space-sm);
        border-radius: var(--war-radius-full);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: var(--war-font-size-sm);
      }
      .bar {
        height: 0.75rem;
        margin-block-end: var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-border-subtle);
        animation: pulse 1.2s ease-in-out infinite;
      }
      .bar.block {
        height: 100%;
        min-height: 8rem;
        margin: 0;
        border-radius: 0;
      }
      @keyframes pulse {
        50% {
          opacity: 0.45;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([respect-reduced-motion='false'])) .bar {
          animation: none;
        }
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        article,
        .region[data-divider] {
          border-color: currentColor;
        }
      }
    `,
  ];

  /** Short heading; the accessible name of the card when `label` is absent. */
  declare heading: string;
  declare subtitle: string;
  declare meta: string;
  declare metaPosition: 'header' | 'footer';
  declare body: string;
  declare footer: string;
  declare headingLevel: number;
  declare label: string;
  declare labelVisible: boolean;
  declare flush: boolean;
  declare mediaPosition: 'top' | 'start' | 'end' | 'bottom';
  declare mediaRatio: string;
  declare mediaDecorative: boolean;
  declare mediaLabel: string;
  declare mediaSrc: string;
  declare mediaSrcset: string;
  declare mediaSizes: string;
  declare mediaAlt: string;
  declare mediaKind: 'image' | 'video';
  declare objectFit: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down' | '';
  declare objectPosition: string;
  declare lazyMedia: boolean;
  declare poster: string;
  declare autoplay: boolean;
  declare muted: boolean;
  declare mediaLoop: boolean;
  declare mediaControls: boolean;
  declare playOnHover: boolean;
  declare mediaTracks: Array<{
    src: string;
    kind?: 'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata';
    srclang?: string;
    label?: string;
    default?: boolean;
  }>;
  declare titleLines: number;
  declare bodyLines: number;
  declare lineClamp: number;
  declare clampTitle: boolean;
  declare clampExpandable: boolean;
  declare bodyColumns: number;
  declare columnGap: string;
  declare icon: string;
  declare avatar: string;
  declare avatarLabel: string;
  declare mediaHideBelow: number;
  declare mediaReplaceBelow: number;
  declare mediaWidth: string;
  declare stackBelow: number;
  declare align: 'start' | 'center' | 'end' | '';
  declare headerAlign: 'start' | 'center' | 'end' | '';
  declare contentAlign: 'start' | 'center' | 'end' | '';
  declare footerAlign: 'start' | 'center' | 'end' | '';
  declare actionsAlign: 'start' | 'center' | 'end' | '';
  declare verticalAlign: 'start' | 'center' | 'end' | '';
  declare minWidth: string;
  declare maxWidth: string;
  declare minHeight: string;
  declare maxHeight: string;
  declare maxBodyHeight: string;
  declare bodyScroll: boolean;
  declare private mediaReady: boolean;
  declare private mediaState: 'idle' | 'loaded' | 'error';
  declare private clampOverflow: boolean;
  declare private clampExpanded: boolean;
  declare private avatarFailed: boolean;
  declare private scrollOverflow: boolean;
  declare badge: string;
  declare badgeLabel: string;
  declare overlayPosition:
    'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  declare overlayDecorative: boolean;
  declare divided: boolean;
  declare showDivider: boolean;
  declare collapsible: boolean;
  declare expanded: boolean;
  /** Moves focus into the body when the user expands the card. */
  declare focusOnExpand: boolean;
  /** Returns focus to the expand control when the user collapses the card (default true). */
  declare restoreFocus: boolean;
  /** Announces expansion and named selection changes. */
  declare announceChanges: boolean;
  declare politeness: 'polite' | 'assertive' | 'off';
  /** Id of an element in the same root that receives the announcements instead of the built-in region. */
  declare liveRegion: string;
  declare announceDelay: number;
  declare forcedColors: 'auto' | 'on' | 'off';
  declare respectReducedMotion: boolean;
  declare minTouchTarget: number;
  declare reorderInstructions: string;
  declare controlled: boolean;
  /** Initial `expanded` of an uncontrolled card; read once on the first render. */
  declare defaultExpanded: boolean;
  /** `expanded` state of the server markup, adopted by the first client render. */
  declare ssrExpanded: boolean;
  /** Ids of the form or controls whose validation messages the card shows. */
  declare validationFor: string;
  /** Messages from a form library; shown together with the native ones. */
  declare validationErrors: string[];
  /** Hides the card while it has no validation messages. */
  declare hideWhenValid: boolean;
  declare private validationNative: string[];
  declare visible: boolean;
  declare liveUpdates: boolean;
  declare loading: boolean;
  declare skeletonLines: number;
  declare empty: string;
  declare emptyAlign: 'center' | 'stretch';
  declare variant: 'filled' | 'outlined' | 'soft' | 'elevated';
  declare appearance: 'filled' | 'outlined' | 'soft';
  declare tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  declare elevation: string;
  declare hoverElevation: string;
  declare focusElevation: string;
  declare interactive: boolean;
  declare radius: string;
  declare shape: 'circle' | 'rounded' | 'square' | 'pill';
  declare accent: string;
  declare accentPosition: 'start' | 'end' | 'top' | 'bottom';
  declare selected: boolean;
  declare selectable: boolean;
  declare checked: boolean;
  declare checkable: boolean;
  declare disabled: boolean;
  declare name: string;
  declare href: string;
  declare target: '_self' | '_blank';
  declare rovingTabindex: boolean;
  declare orientation: 'both' | 'horizontal' | 'vertical';
  declare favouritable: boolean;
  declare favourited: boolean;
  declare pending: boolean;
  declare reorderable: boolean;
  declare longPressDelay: number;
  declare doubleActivateDelay: number;
  declare focusRing: 'auto' | 'always';
  declare contextActions: Array<{
    id: string;
    label: string;
    disabled?: boolean;
  }>;
  declare primaryAction:
    | {
        id: string;
        label: string;
        icon?: string;
        iconOnly?: boolean;
        tooltip?: string;
        actionType?: 'button' | 'link' | 'toggle' | 'switch';
        href?: string;
        target?: '_self' | '_blank';
        destructive?: boolean;
        confirm?: boolean;
        confirmMessage?: string;
        pressed?: boolean;
        shortcut?: string;
        items?: Array<{ id: string; label: string; disabled?: boolean }>;
        successMessage?: string;
        errorMessage?: string;
      }
    | undefined;
  declare secondaryActions: Array<{
    id: string;
    label: string;
    icon?: string;
    iconOnly?: boolean;
    tooltip?: string;
    actionType?: 'button' | 'link' | 'toggle' | 'switch';
    href?: string;
    target?: '_self' | '_blank';
    destructive?: boolean;
    confirm?: boolean;
    confirmMessage?: string;
    pressed?: boolean;
    shortcut?: string;
    items?: Array<{ id: string; label: string; disabled?: boolean }>;
    successMessage?: string;
    errorMessage?: string;
  }>;
  declare actionOrder: string;
  declare amount: string;
  declare currency: string;
  declare published: string;
  declare timeZone: string;
  declare calendar: string;
  declare dateStyle: string;
  declare timeStyle: string;
  declare maxVisibleActions: number;
  declare confirmDestructive: boolean;
  declare confirmTimeout: number;
  declare actionLoading: string[];
  declare actionDisabled: string[];
  declare actionShortcut: Record<string, string>;
  declare shortcutHints: boolean;
  declare busy: boolean;
  declare actionsDisabled: boolean;
  declare fullWidthAction: boolean;
  declare actionResult:
    | {
        status: 'success' | 'error';
        message: string;
        duration?: number;
        locked?: boolean;
      }
    | undefined;
  declare private menu: { left: number; top: number } | undefined;
  declare private announcement: string;
  declare private dropEdge: '' | 'before' | 'after';
  declare private dragging: boolean;
  declare readOnly: boolean;
  declare surface: 'solid' | 'glass';
  declare blurRadius: string;
  declare gradient: boolean;
  declare surfaceTone: string;
  declare lightDirection:
    'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end';
  declare printVariant: 'simplified' | 'preserve';
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  declare unstyled: boolean;
  /** Maps semantic names (`surface`, `text`, `border`, `accent`, `radius`, `spacing`...) onto the tokens of an application, for example `{ surface: '--app-surface' }`. */
  declare tokenMap: Record<string, string> | null;
  declare private present: ReadonlySet<CardSlotName>;
  declare private nested: boolean;
  /** Defers the body (and `data-lazy-src` media) until the card is expanded or near the viewport. */
  declare lazyContent: boolean;
  /** With `lazyContent`: collapsing a card that is off-screen releases the deferred content again. */
  declare releaseContent: boolean;
  /** Animates the body height on expand and collapse (off by default; never with reduced motion or `deterministic`). */
  declare animateExpand: boolean;
  /** Fires `war-size-change` when the size of the card changes. */
  declare observeSize: boolean;
  /** Message shown instead of content that failed; the built-in text when empty. */
  declare fallbackText: string;
  /** Called with `(error, info)` when the card catches a fault. */
  declare errorHandler:
    | ((error: unknown, info: { source: string; count: number }) => void)
    | undefined;
  /** Reports timings of this card through `metricsHandler` and `war-metrics`. */
  declare collectMetrics: boolean;
  /** Called with the metrics of every expand and collapse while metrics are on. */
  declare metricsHandler:
    | ((metrics: {
        type: 'expand' | 'collapse';
        renderMs: number;
        animationMs: number;
        queuedMs: number;
        totalMs: number;
        contentHeight: number;
        animated: boolean;
        reducedMotion: boolean;
      }) => void)
    | undefined;
  /** Snapshot mode: no animations, sequential ids, frozen time. */
  declare deterministic: boolean;
  /** Stable test id, reflected as `data-testid`; internal parts get `<id>-<part>`. */
  declare testId: string | undefined;
  /** Test ids of internal parts, by part name, replacing the generated ones. */
  declare testIds:
    | {
        toggle?: string;
        header?: string;
        body?: string;
        footer?: string;
        actions?: string;
        media?: string;
        fallback?: string;
        retry?: string;
      }
    | undefined;
  declare private contentPhase: 'ready' | 'deferred';
  declare private fault:
    | { source: 'render' | 'content'; message: string; recoverable: boolean }
    | undefined;
  declare private closing: boolean;

  private readonly i18n = new CardLocalize(this);
  private readonly composition = new CompositionGuard(this);
  private uid: string;
  /** Prints the accessibility warnings of this class in the console (also on with `setDevMode(true)`). */
  static development = false;
  private hostA11y: {
    role?: string;
    pressed?: string;
    checked?: string;
    popup?: string;
    name: string;
  } = { name: '' };
  /** Host attributes this card wrote itself, with the value written; an author's own value is never touched. */
  private readonly autoAttrs = new Map<string, string>();
  private focusIntent: boolean | undefined;
  private focusWasInBody = false;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private pendingAnnouncement: string | undefined;
  private selectedByUser = false;
  private warnedName = false;
  private readonly actions = new CardActions(this, {
    emit: (name, detail, options) => this.emit(name, detail, options),
    message: (key, values) => this.i18n.message(key, values),
    navigate: (url, newTab) => this.navigate(url, newTab),
    rtl: () => this.rtl(),
    primaryLast: () =>
      resolveActionOrder(this.actionOrder, this.i18n.locale) === 'primary-last',
    announce: (text) => {
      this.announcement = text;
    },
    name: () => this.displayName(),
    blocked: () => this.working,
    uid: () => this.uid,
  });
  private readonly onActionKey = (event: KeyboardEvent): void =>
    this.actions.onShortcut(event);
  private observer?: MutationObserver;
  private lastValidity = '';
  private readonly validation = new CardValidation(
    this,
    () => this.ensureId(),
    () => this.i18n.message('cardValidationInvalid'),
    () => this.syncValidationMessages(),
  );
  private hydration: { expanded: boolean; mismatch: boolean } | undefined;

  private ensureId(): string {
    if (!this.id) this.id = this.uid;
    return this.id;
  }

  private syncValidationMessages(): void {
    const native = this.validation.entries.map((entry) => entry.message);
    // An unchanged list must not cause another render.
    if (
      native.length !== this.validationNative.length ||
      native.some((message, index) => message !== this.validationNative[index])
    )
      this.validationNative = native;
    const messages = this.validationMessages;
    const signature = JSON.stringify(messages);
    if (signature === this.lastValidity) return;
    this.lastValidity = signature;
    if (this.hasUpdated)
      this.emit('validation-change', {
        valid: messages.length === 0,
        messages,
      });
  }

  /** First render: `default-expanded` and `ssr-expanded` give `expanded` its initial value. */
  private adoptInitialExpanded(): void {
    const supplied = this.expanded === true || this.hasAttribute('expanded');
    const served = this.hasAttribute('ssr-expanded') || this.ssrExpanded;
    const initial = this.defaultExpanded;
    if (!supplied && initial) this.expanded = true;
    else if (!supplied && this.ssrExpanded) this.expanded = true;
    if (served)
      this.hydration = {
        expanded: this.expanded,
        mismatch: this.expanded !== this.ssrExpanded,
      };
    if (supplied && initial)
      devWarn(
        'war-card',
        '`expanded` and `default-expanded` are both set; `expanded` wins and `default-expanded` is ignored.',
      );
  }

  private syncValidationHost(): void {
    const on = !!this.validationFor || this.validationMessages.length > 0;
    const state = !on
      ? undefined
      : this.validationMessages.length > 0
        ? 'invalid'
        : 'valid';
    if (state) this.setAttribute('data-validation', state);
    else this.removeAttribute('data-validation');
  }

  private syncValidationBinding(): void {
    if (this.validationFor) this.validation.bind(this.validationFor);
    else {
      this.validation.unbind();
      this.validation.entries = [];
      this.syncValidationMessages();
    }
  }

  override addEventListener<K extends keyof WarCardEventMap>(
    type: K,
    listener: (this: WarCard, event: WarCardEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    super.addEventListener(type, listener, options);
  }

  constructor() {
    super();
    this.uid = WarCard.testMode
      ? nextDeterministicId()
      : `war-card-${++counter}`;
    this.heading = '';
    this.subtitle = '';
    this.meta = '';
    this.metaPosition = 'header';
    this.body = '';
    this.footer = '';
    this.headingLevel = 3;
    this.label = '';
    this.labelVisible = false;
    this.flush = false;
    this.mediaPosition = 'top';
    this.mediaRatio = '';
    this.mediaDecorative = false;
    this.mediaLabel = '';
    this.mediaSrc = '';
    this.mediaSrcset = '';
    this.mediaSizes = '';
    this.mediaAlt = '';
    this.mediaKind = 'image';
    this.objectFit = '';
    this.objectPosition = '';
    this.lazyMedia = false;
    this.poster = '';
    this.autoplay = false;
    this.muted = false;
    this.mediaLoop = false;
    this.mediaControls = true;
    this.playOnHover = false;
    this.mediaTracks = [];
    this.titleLines = 0;
    this.bodyLines = 0;
    this.lineClamp = 0;
    this.clampTitle = false;
    this.clampExpandable = false;
    this.bodyColumns = 1;
    this.columnGap = '';
    this.icon = '';
    this.avatar = '';
    this.avatarLabel = '';
    this.mediaHideBelow = 0;
    this.mediaReplaceBelow = 0;
    this.mediaWidth = '';
    this.stackBelow = 0;
    this.align = '';
    this.headerAlign = '';
    this.contentAlign = '';
    this.footerAlign = '';
    this.actionsAlign = '';
    this.verticalAlign = '';
    this.minWidth = '';
    this.maxWidth = '';
    this.minHeight = '';
    this.maxHeight = '';
    this.maxBodyHeight = '';
    this.bodyScroll = false;
    this.mediaReady = false;
    this.mediaState = 'idle';
    this.clampOverflow = true;
    this.clampExpanded = false;
    this.avatarFailed = false;
    this.scrollOverflow = true;
    this.badge = '';
    this.badgeLabel = '';
    this.overlayPosition = 'top-end';
    this.overlayDecorative = false;
    this.divided = false;
    this.showDivider = true;
    this.collapsible = false;
    this.expanded = false;
    this.controlled = false;
    this.defaultExpanded = false;
    this.ssrExpanded = false;
    this.validationFor = '';
    this.validationErrors = [];
    this.hideWhenValid = false;
    this.validationNative = [];
    this.focusOnExpand = false;
    this.restoreFocus = true;
    this.announceChanges = false;
    this.politeness = 'polite';
    this.liveRegion = '';
    this.announceDelay = 250;
    this.forcedColors = 'auto';
    this.respectReducedMotion = true;
    this.minTouchTarget = 44;
    this.reorderInstructions = '';
    this.visible = true;
    this.liveUpdates = false;
    this.loading = false;
    this.skeletonLines = 3;
    this.empty = '';
    this.emptyAlign = 'center';
    this.variant = 'filled';
    this.appearance = 'filled';
    this.tone = 'primary';
    this.elevation = '';
    this.hoverElevation = '';
    this.focusElevation = '';
    this.interactive = false;
    this.radius = '';
    this.shape = 'rounded';
    this.accent = '';
    this.accentPosition = 'start';
    this.selected = false;
    this.selectable = false;
    this.checked = false;
    this.checkable = false;
    this.disabled = false;
    this.name = '';
    this.href = '';
    this.target = '_self';
    this.rovingTabindex = false;
    this.orientation = 'both';
    this.favouritable = false;
    this.favourited = false;
    this.pending = false;
    this.reorderable = false;
    this.longPressDelay = 500;
    this.doubleActivateDelay = 0;
    this.focusRing = 'auto';
    this.contextActions = [];
    this.primaryAction = undefined;
    this.secondaryActions = [];
    this.actionOrder = '';
    this.amount = '';
    this.currency = '';
    this.published = '';
    this.timeZone = '';
    this.calendar = '';
    this.dateStyle = '';
    this.timeStyle = '';
    this.maxVisibleActions = 0;
    this.confirmDestructive = false;
    this.confirmTimeout = 0;
    this.actionLoading = [];
    this.actionDisabled = [];
    this.actionShortcut = {};
    this.shortcutHints = false;
    this.busy = false;
    this.actionsDisabled = false;
    this.fullWidthAction = false;
    this.actionResult = undefined;
    this.menu = undefined;
    this.announcement = '';
    this.dropEdge = '';
    this.dragging = false;
    this.readOnly = false;
    this.surface = 'solid';
    this.blurRadius = '';
    this.gradient = false;
    this.surfaceTone = '';
    this.lightDirection = 'top';
    this.printVariant = 'simplified';
    this.theme = 'auto';
    this.density = undefined;
    this.unstyled = false;
    this.tokenMap = null;
    this.present = new Set();
    this.nested = false;
    this.lazyContent = false;
    this.releaseContent = false;
    this.animateExpand = false;
    this.observeSize = false;
    this.fallbackText = '';
    this.collectMetrics = false;
    this.deterministic = false;
    this.contentPhase = 'ready';
    this.closing = false;
  }

  private static dragSource: WarCard | undefined;
  private static playing: WarCard | undefined;
  private resizer?: ResizeObserver;
  private lazyObserver?: IntersectionObserver;
  private lazyTarget?: Element;
  private lastWidth = 0;
  private printing = false;
  private hovered = false;
  private focused = false;
  private readonly started = new WeakSet<HTMLVideoElement>();
  private dimensionVars = new Set<string>();
  private autoTab = false;
  private autoDrag = false;
  private autoHidden = false;
  private flashTimer?: ReturnType<typeof setTimeout>;
  private static stamp = 0;
  private selectedAt = 0;
  private initialized = false;
  private current = false;
  private peers: WarCard[] = [];
  private viaKey = false;
  private suppressClick = false;
  private lastActivate = -Infinity;
  private pressTimer: ReturnType<typeof setTimeout> | undefined;
  private pressX = 0;
  private pressY = 0;
  private outside?: (event: Event) => void;

  private get working(): boolean {
    return this.loading || this.pending;
  }
  private get blocked(): boolean {
    return this.disabled || this.working;
  }
  /** A card that reacts to click and keyboard activation. */
  private get actionable(): boolean {
    return this.interactive || this.selectable || this.href !== '';
  }
  private get linkTarget(): string {
    return this.href === '' ? '' : safeHref(this.href);
  }

  private readonly guard = (event: Event): void => {
    if (!this.blocked) return;
    if (event instanceof KeyboardEvent && event.key === 'Tab') return;
    if (!this.disabled) {
      // A busy card still allows focus movement; only activation is ignored.
      const press =
        event instanceof KeyboardEvent
          ? event.key === 'Enter' || event.key === ' '
          : event.type === 'click' || event.type === 'pointerdown';
      if (!press) return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  private readonly onKey = (event: KeyboardEvent): void => {
    // Keys from controls inside the shadow tree retarget to the host; only the card surface activates.
    if (event.composedPath()[0] !== this || this.disabled) return;
    const key = event.key;
    if (event.altKey && this.reorderable && this.reorderKey(event)) return;
    if (
      (key === 'ContextMenu' || (key === 'F10' && event.shiftKey)) &&
      this.hasContext()
    ) {
      event.preventDefault();
      this.openMenu(undefined, undefined);
      return;
    }
    if (
      this.actionable &&
      !this.working &&
      (key === 'Enter' || (key === ' ' && !this.linkTarget))
    ) {
      event.preventDefault();
      if (key === 'Enter' && event.shiftKey) {
        this.emit('double-activate', { source: 'keyboard' });
        return;
      }
      this.viaKey = true;
      try {
        this.click();
      } finally {
        this.viaKey = false;
      }
      return;
    }
    this.rove(event);
  };
  private readonly onClick = (event: MouseEvent): void => {
    if (!this.actionable || this.blocked) return;
    if (event.defaultPrevented || fromNestedControl(event, this)) return;
    if (this.suppressClick) {
      this.suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const newTab =
      !this.viaKey && (event.ctrlKey || event.metaKey || event.shiftKey);
    this.activateCard(this.viaKey ? 'keyboard' : 'pointer', newTab);
  };
  private readonly onAuxClick = (event: MouseEvent): void => {
    if (event.button !== 1 || !this.actionable || this.blocked) return;
    if (!this.linkTarget || fromNestedControl(event, this)) return;
    this.navigate(this.linkTarget, true);
  };
  private readonly onFocus = (): void => {
    if (!this.rovingTabindex) return;
    for (const peer of groupOf(this)) peer.current = peer === this;
    this.refreshGroup();
  };
  private readonly onPointerDown = (event: PointerEvent): void => {
    this.suppressClick = false;
    this.cancelPress();
    if (
      this.blocked ||
      event.button > 0 ||
      event.pointerType === 'mouse' ||
      this.longPressDelay <= 0 ||
      fromNestedControl(event, this)
    )
      return;
    this.pressX = event.clientX;
    this.pressY = event.clientY;
    this.pressTimer = setTimeout(() => {
      this.pressTimer = undefined;
      this.suppressClick = true;
      this.emit('long-press', { x: this.pressX, y: this.pressY });
      if (this.hasContext()) this.openMenu(this.pressX, this.pressY);
    }, this.longPressDelay);
  };
  private readonly onPointerMove = (event: PointerEvent): void => {
    if (
      this.pressTimer &&
      Math.hypot(event.clientX - this.pressX, event.clientY - this.pressY) > 10
    )
      this.cancelPress();
  };
  private readonly cancelPress = (): void => {
    clearTimeout(this.pressTimer);
    this.pressTimer = undefined;
  };
  private readonly onContextMenu = (event: MouseEvent): void => {
    if (this.blocked || !this.hasContext() || fromNestedControl(event, this))
      return;
    event.preventDefault();
    this.openMenu(event.clientX, event.clientY);
  };
  private readonly onDragStart = (event: DragEvent): void => {
    if (event.target !== this) return;
    if (!this.reorderable || this.disabled || this.readOnly) {
      event.preventDefault();
      return;
    }
    this.cancelPress();
    WarCard.dragSource = this;
    this.dragging = true;
    this.setAttribute('data-dragging', '');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', '');
    }
    const list = this.siblings();
    this.emit('drag-start', { index: list.indexOf(this) });
    this.announcement = this.i18n.message('cardPickedUp', {
      title: this.displayName(),
      position: list.indexOf(this) + 1,
      total: list.length,
    });
  };
  private readonly onDragOver = (event: DragEvent): void => {
    const source = WarCard.dragSource;
    if (!source || !this.canDropOn(source)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dropEdge = this.edgeOf(event);
  };
  private readonly onDragLeave = (): void => {
    this.dropEdge = '';
  };
  private readonly onDrop = (event: DragEvent): void => {
    const source = WarCard.dragSource;
    if (!source || !this.canDropOn(source)) return;
    event.preventDefault();
    const edge = this.dropEdge || this.edgeOf(event);
    this.dropEdge = '';
    const list = this.siblings();
    const others = list.filter((card) => card !== source);
    const to = dropIndex(others.indexOf(this), edge);
    const from = list.indexOf(source);
    source.finishDrag();
    source.moveTo(from, to, 'pointer');
  };
  private readonly onDragEnd = (): void => {
    this.finishDrag();
  };

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    if (name === 'selected') this.selectedAt = ++WarCard.stamp;
    super.requestUpdate(name, oldValue, options);
  }

  /** Switches the token inspector off (for example in production builds): `inspectTokens()` then returns an empty list. */
  static inspectorEnabled = true;

  // ---- performance, testing and reliability (CARD-A11) ----

  /**
   * Test-only: every card of the page is deterministic (no animation, sequential ids, frozen time).
   * Do not enable it in production.
   */
  static testMode = false;
  /** Leaves out the test ids the card generates on its internal parts and actions, for production builds. The author's own host `data-testid` is never touched. */
  static stripTestIds = false;
  /** Reports metrics for every card, not only those with `metrics`. */
  static metricsEnabled = false;
  private static readonly errorListeners = new Set<
    (error: unknown, info: { source: string; count: number }) => void
  >();
  private static singleListener:
    | ((error: unknown, info: { source: string; count: number }) => void)
    | undefined;
  /** Adds a listener called with `(error, info)` for a fault of any card. */
  static addErrorListener(
    listener: (error: unknown, info: { source: string; count: number }) => void,
  ): void {
    WarCard.errorListeners.add(listener);
  }
  /** Removes a listener added with `addErrorListener`. */
  static removeErrorListener(
    listener: (error: unknown, info: { source: string; count: number }) => void,
  ): void {
    WarCard.errorListeners.delete(listener);
  }
  /** Convenience for a single listener: setting it replaces the previous one set here and adds the new one; `undefined` removes it. */
  static get onError():
    | ((error: unknown, info: { source: string; count: number }) => void)
    | undefined {
    return WarCard.singleListener;
  }
  static set onError(
    listener:
      | ((error: unknown, info: { source: string; count: number }) => void)
      | undefined,
  ) {
    if (WarCard.singleListener)
      WarCard.errorListeners.delete(WarCard.singleListener);
    WarCard.singleListener = listener;
    if (listener) WarCard.errorListeners.add(listener);
  }
  private static readonly connectedCards = new Set<WarCard>();

  /** Cards that may expand at the same time; the rest wait in `expandQueue`. 0 turns the limit off (default). */
  static get maxConcurrentExpand(): number {
    return cardScheduler.limit;
  }
  static set maxConcurrentExpand(value: number) {
    cardScheduler.limit =
      Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }
  /** Cards waiting for an expand slot, in order. */
  static get expandQueue(): readonly WarCard[] {
    return cardScheduler.waiting as readonly WarCard[];
  }
  /** Test-only: the scheduler shared by all cards (statistics, `frame` hook for tests). */
  static get scheduling(): typeof cardScheduler {
    return cardScheduler;
  }
  /** Test-only: the clock behind metrics and double-activate; `freeze()` it in tests. */
  static get clock(): typeof cardClock {
    return cardClock;
  }
  /** Browser APIs found missing or unusable so far. */
  static get degraded(): string[] {
    return missingApis();
  }
  /** Checks the browser APIs again, for example after a polyfill loaded; cards use what is now available. */
  static refreshCapabilities(): void {
    resetCapabilities();
    for (const card of WarCard.connectedCards) card.recheckApis();
  }
  /** Restarts the sequence of deterministic ids. */
  static resetIds(): void {
    resetCardIds();
  }
  /** Puts every global switch of this area back to its default (for test suites). */
  static resetReliability(): void {
    WarCard.testMode = false;
    WarCard.stripTestIds = false;
    WarCard.metricsEnabled = false;
    WarCard.onError = undefined;
    WarCard.errorListeners.clear();
    for (const card of WarCard.connectedCards) {
      card.holding = false;
      card.requeueExpand = false;
      card.toggleAttribute('data-queued', false);
    }
    cardScheduler.reset();
    cardClock.reset();
    resetCapabilities();
    resetCardIds();
  }
  /** Every card with the test id `id` below `root`, including those inside open shadow roots. */
  static findAll(id: string, root: ParentNode = document): WarCard[] {
    return findByTestId(root, id).filter(
      (element): element is WarCard => element instanceof WarCard,
    );
  }
  /** The first card with the test id `id`; warns in development when the id is not unique. */
  static find(id: string, root: ParentNode = document): WarCard | undefined {
    const all = WarCard.findAll(id, root);
    if (all.length > 1)
      devWarn(
        'war-card',
        `test id "${id}" is used by ${all.length} cards.`,
        WarCard.development || isDevMode(),
      );
    return all[0];
  }

  private readonly bound = new Set<() => void>();
  private readonly stats = {
    renders: 0,
    updates: 0,
    layoutReads: 0,
    resizeEvents: 0,
    resizeHandled: 0,
  };
  private measureQueued = false;
  private sizeQueued = false;
  private pendingSize: { width: number; height: number } | undefined;
  private sizeNow: { width: number; height: number } | undefined;
  private sizeFallback: (() => void) | undefined;
  private sizeRetry = false;
  private slotFallback: (() => void) | undefined;
  private viewObserver: IntersectionObserver | undefined;
  private near = false;
  private realised = false;
  private appliedPhase: 'ready' | 'deferred' | undefined;
  private releaseCancel: (() => void) | undefined;
  private releaseDue = false;
  private animation: Animation | undefined;
  private animationToken = 0;
  private holding = false;
  private requeueExpand = false;
  private readonly logged = new Set<string>();
  private work:
    | {
        type: 'expand' | 'collapse';
        start: number;
        queuedMs: number;
        rendered?: number;
        animStart?: number;
        height: number;
      }
    | undefined;
  private queuedMs = 0;
  private faultCount = 0;
  private readonly retriesByError = new Map<string, number>();
  private lastMetrics: CardMetrics | undefined;

  private get loud(): boolean {
    return WarCard.development || isDevMode();
  }

  /** Adds a listener that `disconnectedCallback` removes again; returns its remover. */
  private listen(
    target: EventTarget,
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): () => void {
    target.addEventListener(type, handler, options);
    const off = (): void => {
      target.removeEventListener(type, handler, options);
      this.bound.delete(off);
    };
    this.bound.add(off);
    return off;
  }

  /** Snapshot mode: this card or the page is in test mode. */
  get isDeterministic(): boolean {
    return this.deterministic || WarCard.testMode;
  }

  private time(): number {
    return this.isDeterministic ? cardClock.fixed() : cardClock.now();
  }

  private get metricsOn(): boolean {
    return this.collectMetrics || WarCard.metricsEnabled;
  }

  /** Counters of the work this card did: renders, update cycles and layout reads. */
  get perf(): CardPerf {
    return { ...this.stats };
  }

  /** What the card holds right now: timers, observers, listeners, scheduled work and cached geometry. `0` everywhere after it left the document. */
  get resources(): CardResourceReport {
    return {
      timers:
        [this.announceTimer, this.flashTimer, this.pressTimer].filter(
          (timer) => timer !== undefined,
        ).length + (this.releaseCancel ? 1 : 0),
      observers: [
        this.observer,
        this.resizer,
        this.lazyObserver,
        this.viewObserver,
      ].filter(Boolean).length,
      listeners: this.bound.size,
      scheduled: (cardScheduler.has(this) ? 1 : 0) + (this.animation ? 1 : 0),
      cached:
        (this.lastWidth > 0 ? 1 : 0) +
        (this.sizeNow ? 1 : 0) +
        (this.pendingSize ? 1 : 0) +
        (this.near ? 1 : 0) +
        (this.realised ? 1 : 0),
    };
  }

  /** Whether the card waits in the expand queue. */
  get queued(): boolean {
    return cardScheduler.isQueued(this);
  }

  /** Size of the card as last observed; `undefined` before the first observation. */
  get size(): { width: number; height: number } | undefined {
    return this.sizeNow ? { ...this.sizeNow } : undefined;
  }

  /** `deferred` while a lazy body waits for expansion or the viewport, otherwise `ready`. */
  get contentState(): 'ready' | 'deferred' {
    return this.contentPhase;
  }

  /** The metrics of the last expand or collapse, when metrics were on. */
  get lastMetricsReport(): CardMetrics | undefined {
    return this.lastMetrics ? { ...this.lastMetrics } : undefined;
  }

  /** An internal element by test part (`toggle`, `body`, `header`, `footer`, `actions`, `media`, `fallback`, `retry`). */
  testPart(part: CardTestPart): HTMLElement | null {
    return (
      this.shadowRoot?.querySelector<HTMLElement>(`[part~="${part}"]`) ?? null
    );
  }
  private unwatchTheme: (() => void) | undefined;
  private unwatchConfig: (() => void) | undefined;
  private themeApplied = false;
  private brand: Map<string, string> = new Map();
  private mapped: Map<string, string> = new Map();
  private written = new Set<string>();
  private brandResult: CardTokenReport | undefined;
  private mapResult: CardTokenReport | undefined;

  /**
   * Maps `theme` onto the WarUI tokens of this card by setting
   * `data-war-theme` on the host. It only touches that attribute, so a
   * scheme switch repaints without rendering or layout work.
   */
  private syncTheme(): void {
    this.themeApplied = syncHostTheme(this, this.theme, this.themeApplied);
  }

  private get effectiveDensity(): WarCardDensity {
    return (
      (CARD_DENSITIES as readonly unknown[]).includes(this.density)
        ? this.density
        : (regionDensity(this) ??
          enumOr(
            (WarUIConfig.get() as { density?: unknown }).density,
            CARD_DENSITIES,
            'comfortable',
          ))
    ) as WarCardDensity;
  }

  /** Writes the token map and the brand package (the package wins) onto the host and removes what is no longer set. */
  private syncOwnTokens(): void {
    const next = new Map([...this.mapped, ...this.brand]);
    for (const name of this.written)
      if (!next.has(name)) this.style.removeProperty(name);
    for (const [name, value] of next) this.style.setProperty(name, value);
    this.written = new Set(next.keys());
  }

  /**
   * Applies a token package (`{ background: '#123', '--war-card-radius': '12px' }`)
   * in one call. Unknown or unsafe entries are refused, tokens missing from the
   * package fall back to the defaults, and a package whose foreground and
   * background fail `minContrast` (default 4.5) is refused unless
   * `allowLowContrast` is set. A new package replaces the previous one.
   */
  applyBrandTokens(
    tokens: Record<string, string> | null | undefined,
    options?: BrandOptions,
  ): CardTokenReport {
    const { entries, report } = planBrand(tokens, options);
    if (report.ok) this.brand = entries;
    this.brandResult = report;
    this.syncOwnTokens();
    return report;
  }

  /** How `expanded` is owned: `controlled` (the application, see `controlled`) or `uncontrolled` (the card). */
  get controlMode(): 'controlled' | 'uncontrolled' {
    return this.controlled ? 'controlled' : 'uncontrolled';
  }

  /** Whether the first client render has finished (the server markup was adopted). */
  get hydrated(): boolean {
    return this.hasAttribute('data-hydrated');
  }

  /** Opens the body of a collapsible card, in either control mode. Fires `war-expand-change` when the state changes. */
  expand(options: { immediate?: boolean } = {}): void {
    this.setExpanded(true, options.immediate === true);
  }

  /** Closes the body of a collapsible card, in either control mode. Fires `war-expand-change` when the state changes. */
  collapse(): void {
    this.setExpanded(false);
  }

  /** Flips the body of a collapsible card and returns the new state. */
  toggleExpanded(): boolean {
    const next = !(this.expanded || this.queued);
    this.setExpanded(next);
    return next;
  }

  /**
   * Asks for `expanded`. While `WarCard.maxConcurrentExpand` slots are taken an
   * expand waits in the queue (collapsing a queued card removes it);
   * `immediate` skips the queue.
   */
  private setExpanded(next: boolean, immediate = false): void {
    if (!this.collapsible) return;
    if (!next && cardScheduler.dequeue(this)) this.syncQueued();
    if (this.expanded === next) return;
    if (next && !immediate && cardScheduler.limit > 0) {
      const since = this.metricsOn ? this.time() : 0;
      cardScheduler.request(this, () => this.applyExpanded(true, since), {
        now: since,
      });
      this.syncQueued();
      return;
    }
    this.applyExpanded(next);
  }

  private applyExpanded(next: boolean, since?: number): void {
    this.syncQueued();
    if (!this.isConnected || !this.collapsible || this.expanded === next) {
      cardScheduler.settle(this);
      return;
    }
    this.queuedMs =
      since !== undefined && this.metricsOn
        ? Math.max(0, this.time() - since)
        : 0;
    this.holding = cardScheduler.limit > 0 && next;
    this.expanded = next;
    this.emit('expand-change', { expanded: next });
  }

  private syncQueued(): void {
    this.toggleAttribute('data-queued', this.queued);
  }

  /** Messages shown by a validation card: those of the linked controls, then `validationErrors`. */
  get validationMessages(): string[] {
    return uniqueMessages([
      ...this.validationNative,
      ...(Array.isArray(this.validationErrors) ? this.validationErrors : []),
    ]);
  }

  /** The messages as one text; empty when valid (like the native `validationMessage`). */
  get validationMessage(): string {
    return this.validationMessages.join(' ');
  }

  /** Reads the linked controls again and shows their messages, for example after a library validated them. */
  refreshValidation(): void {
    this.validation.show();
  }

  /** Removes the brand package; every token falls back to its default. */
  clearBrandTokens(): void {
    this.brand = new Map();
    this.brandResult = undefined;
    this.syncOwnTokens();
  }

  /** Outcome of the last `applyBrandTokens()` and of the current `tokenMap`. */
  get tokenReport(): {
    brand: CardTokenReport | undefined;
    map: CardTokenReport | undefined;
  } {
    return { brand: this.brandResult, map: this.mapResult };
  }

  /**
   * Development helper: every recognised token with its description, the CSS
   * property it controls and its computed value on this card. Returns an empty
   * list when `WarCard.inspectorEnabled` is `false`.
   */
  inspectTokens(): CardTokenInfo[] {
    return WarCard.inspectorEnabled ? inspect(this) : [];
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    try {
      this.prepare(changed);
      this.prepareReliability(changed);
    } catch (error) {
      this.fail('render', error);
    }
  }

  protected override update(changed: Map<PropertyKey, unknown>): void {
    this.stats.updates += 1;
    try {
      super.update(changed);
    } catch (error) {
      this.fail('render', error);
    }
  }

  protected override updated(changed: Map<PropertyKey, unknown>): void {
    if (this.fault?.source === 'render') {
      cardScheduler.settle(this);
      return;
    }
    try {
      this.afterUpdate(changed);
      this.updateReliability(changed);
    } catch (error) {
      this.fail('render', error);
      cardScheduler.settle(this);
    }
  }

  private prepare(changed: Map<PropertyKey, unknown>): void {
    if (!this.hasUpdated) this.adoptInitialExpanded();
    else if (changed.has('expanded') && typeof this.expanded !== 'boolean')
      this.expanded =
        this.expanded === undefined || this.expanded === null
          ? false
          : !!this.expanded;
    if (changed.has('validationErrors')) this.syncValidationMessages();
    if (changed.has('theme')) this.syncTheme();
    if (changed.has('tokenMap')) {
      const { entries, report } = planTokenMap(this.tokenMap);
      this.mapped = entries;
      this.mapResult = this.tokenMap ? report : undefined;
      this.syncOwnTokens();
    }
    if (
      changed.has('mediaSrc') ||
      changed.has('mediaSrcset') ||
      changed.has('mediaKind')
    )
      this.mediaState = 'idle';
    if (changed.has('avatar')) this.avatarFailed = false;
    if (changed.has('expanded') && !this.expanded && this.hasUpdated) {
      const body = this.shadowRoot?.querySelector('[part~="body"]');
      this.focusWasInBody = !!body && this.focusInside(body);
    }
    if (
      this.liveUpdates &&
      this.initialized &&
      (changed.has('heading') || changed.has('subtitle') || changed.has('body'))
    ) {
      const message = this.i18n.message('cardContentUpdated', {
        title: this.displayName(),
        text: contentSummary(this),
      });
      this.announcement =
        message === this.announcement ? `${message}\u200b` : message;
      this.flash(false);
    }
    if (changed.has('actionResult')) this.actions.syncResult();
    if (
      changed.has('titleLines') ||
      changed.has('bodyLines') ||
      changed.has('lineClamp')
    )
      this.clampExpanded = false;
    this.syncDimensions();
  }

  private afterUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('validationFor')) this.syncValidationBinding();
    this.syncValidationHost();
    if (!this.hasAttribute('data-hydrated')) {
      this.setAttribute('data-hydrated', '');
      if (this.hydration) {
        this.emit('hydrate', this.hydration);
        this.hydration = undefined;
      }
    }
    this.syncLazy();
    this.syncVideos();
    this.syncHost();
    this.tagActions();
    if (changed.has('expanded') && changed.get('expanded') !== undefined)
      this.syncFocusAfterExpand();
    this.announceChange(changed);
    if (changed.has('primaryAction') || changed.has('secondaryActions'))
      this.actions.resetToggles();
    if (this.actions.list().length === 0) this.actions.closePopup(false);
    if (changed.has('body') && this.hasUpdated) this.resetBodyScroll();
    this.scheduleMeasure();
    // The most recently selected card of a named group wins.
    if (
      changed.has('selected') &&
      this.selected &&
      this.selectable &&
      this.name
    )
      for (const peer of groupOf(this))
        if (
          peer !== this &&
          peer.selectable &&
          peer.selected &&
          peer.selectedAt < this.selectedAt
        ) {
          peer.selected = false;
          if (peer.initialized)
            peer.emit('select-change', { selected: false, name: peer.name });
        }
    if (
      changed.has('expanded') &&
      this.expanded &&
      this.collapsible &&
      this.name &&
      !this.selectable
    )
      for (const peer of groupOf(this))
        if (
          peer !== this &&
          peer.collapsible &&
          !peer.selectable &&
          peer.expanded
        ) {
          peer.expanded = false;
          peer.emit('expand-change', { expanded: false });
        }
    this.applyTab();
    if (this.rovingTabindex) this.refreshGroup();
    if (!this.visible) {
      this.hidden = true;
      this.autoHidden = true;
    } else if (this.autoHidden) {
      this.hidden = false;
      this.autoHidden = false;
    }
    const drag = this.reorderable && !this.disabled && !this.readOnly;
    if (drag) {
      this.setAttribute('draggable', 'true');
      this.autoDrag = true;
    } else if (this.autoDrag) {
      this.removeAttribute('draggable');
      this.autoDrag = false;
    }
    this.initialized = true;
  }

  // ---- reliability internals (CARD-A11) ----

  private prepareReliability(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('expanded') && this.hasUpdated && this.collapsible) {
      if (this.metricsOn) {
        this.work = {
          type: this.expanded ? 'expand' : 'collapse',
          start: this.time(),
          queuedMs: this.queuedMs,
          height: 0,
        };
        this.queuedMs = 0;
      }
      // The body stays visible until the collapse animation has finished.
      if (this.expanded) this.closing = false;
      else if (this.canAnimate()) this.closing = true;
    }
    this.syncContentPhase();
  }

  private updateReliability(changed: Map<PropertyKey, unknown>): void {
    this.toggleAttribute('data-deterministic', this.isDeterministic);
    if (this.lazyContent) this.setAttribute('data-content', this.contentPhase);
    else this.removeAttribute('data-content');
    this.syncSize();
    this.syncView();
    this.syncContent(changed);
    if (changed.has('expanded') && changed.get('expanded') !== undefined)
      this.expandRendered();
  }

  private canAnimate(): boolean {
    if (!this.animateExpand || this.isDeterministic || prefersReducedMotion())
      return false;
    if (
      typeof Element === 'undefined' ||
      typeof Element.prototype.animate !== 'function'
    ) {
      noteMissing('animate', 'absent', this.loud);
      return false;
    }
    return true;
  }

  /** The new `expanded` is rendered: animate the body in the next frame (batched with other cards) or finish at once. */
  private expandRendered(): void {
    const body = this.testPart('body');
    if (this.work) this.work.rendered = this.time();
    if (body && this.canAnimate()) {
      const expanding = this.expanded;
      cardScheduler.schedule(this, {
        read: () => {
          this.stats.layoutReads += 2;
          return { current: body.offsetHeight, full: body.scrollHeight };
        },
        write: (measured) =>
          this.animateBody(
            body,
            expanding,
            measured as { current: number; full: number },
          ),
        fail: (error) => {
          this.report('animation', error);
          if (this.closing) this.closing = false;
          this.finishWork(false);
        },
      });
      return;
    }
    if (this.closing) this.closing = false;
    if (this.work && body && this.metricsOn) {
      this.stats.layoutReads += 1;
      this.work.height = body.scrollHeight;
    }
    this.finishWork(false);
  }

  private animateBody(
    body: HTMLElement,
    expanding: boolean,
    measured: { current: number; full: number },
  ): void {
    const interrupted = this.animation !== undefined;
    this.cancelAnimation();
    const from = expanding
      ? interrupted
        ? measured.current
        : 0
      : measured.current;
    const to = expanding ? measured.full : 0;
    if (this.work) this.work.height = measured.full;
    const finish = (): void => {
      this.animation = undefined;
      if (this.closing) this.closing = false;
      this.finishWork(true);
    };
    if (from === to || typeof body.animate !== 'function') {
      finish();
      return;
    }
    if (this.work) this.work.animStart = this.time();
    const token = this.animationToken;
    const animation = body.animate(
      [
        { height: `${from}px`, overflow: 'hidden' },
        { height: `${to}px`, overflow: 'hidden' },
      ],
      { duration: 200, easing: 'ease' },
    );
    this.animation = animation;
    const done = (): void => {
      if (token === this.animationToken) finish();
    };
    animation.onfinish = done;
    animation.oncancel = done;
  }

  /** Stops a running body animation without leaving callbacks behind. */
  private cancelAnimation(): void {
    this.animationToken += 1;
    const animation = this.animation;
    this.animation = undefined;
    if (!animation) return;
    animation.onfinish = null;
    animation.oncancel = null;
    try {
      animation.cancel();
    } catch {
      /* already finished */
    }
  }

  /** The expand or collapse is over: free the queue slot and report the metrics. */
  private finishWork(animated: boolean): void {
    if (animated) cardScheduler.settle(this);
    else cardScheduler.settleLater(this);
    const work = this.work;
    this.work = undefined;
    if (!work || !this.metricsOn) return;
    const end = this.time();
    const metrics: CardMetrics = {
      type: work.type,
      renderMs: Math.max(0, (work.rendered ?? end) - work.start),
      animationMs:
        animated && work.animStart !== undefined
          ? Math.max(0, end - work.animStart)
          : 0,
      queuedMs: work.queuedMs,
      totalMs: Math.max(0, end - work.start),
      contentHeight: work.height,
      animated,
      reducedMotion: prefersReducedMotion(),
    };
    this.lastMetrics = metrics;
    try {
      this.metricsHandler?.(metrics);
    } catch (error) {
      devWarn('war-card', `metricsHandler threw: ${String(error)}`, this.loud);
    }
    this.emit('metrics-report', metrics);
  }

  // Lazy content

  private syncContentPhase(): void {
    const wanted =
      !this.lazyContent ||
      this.printing ||
      this.near ||
      (this.collapsible && this.expanded);
    if (wanted) {
      this.releaseCancel?.();
      this.releaseCancel = undefined;
      this.releaseDue = false;
      if (this.lazyContent) this.realised = true;
      this.setPhase('ready');
    } else if (!this.realised) this.setPhase('deferred');
    else if (!this.releaseContent) this.setPhase('ready');
    else if (this.releaseDue) {
      this.releaseDue = false;
      this.realised = false;
      this.setPhase('deferred');
    } else {
      // Release one frame later, so a quick collapse and expand does not reload.
      this.setPhase('ready');
      this.releaseCancel ??= cardScheduler.frame(() => {
        this.releaseCancel = undefined;
        this.releaseDue = true;
        this.requestUpdate();
      });
    }
  }

  private setPhase(phase: 'ready' | 'deferred'): void {
    if (this.contentPhase !== phase) this.contentPhase = phase;
  }

  /** Watches the viewport while lazy content waits (or may be released again). */
  private syncView(): void {
    const watch =
      this.lazyContent &&
      (this.contentPhase === 'deferred' || this.releaseContent);
    if (!watch) {
      this.viewObserver?.disconnect();
      this.viewObserver = undefined;
      return;
    }
    if (this.viewObserver || (this.near && !this.releaseContent)) return;
    const observer = tryObserver(
      'intersectionObserver',
      typeof IntersectionObserver === 'function',
      () =>
        new IntersectionObserver(
          (entries) => {
            const next = !!entries[entries.length - 1]?.isIntersecting;
            if (next === this.near) return;
            this.near = next;
            if (next && !this.releaseContent) {
              this.viewObserver?.disconnect();
              this.viewObserver = undefined;
            }
            this.requestUpdate();
          },
          { rootMargin: '200px' },
        ),
      ['observe', 'disconnect'],
      this.loud,
    );
    if (
      observer &&
      tryObserve(
        'intersectionObserver',
        observer,
        () => observer.observe(this),
        this.loud,
      )
    ) {
      this.viewObserver = observer;
      return;
    }
    // Without an observer the content is simply realised: it stays available to everyone.
    if (!this.near) {
      this.near = true;
      this.requestUpdate();
    }
  }

  private syncContent(changed: Map<PropertyKey, unknown>): void {
    if (this.appliedPhase === this.contentPhase) return;
    const previous = this.appliedPhase;
    this.appliedPhase = this.contentPhase;
    swapLazy(this, this.contentPhase === 'ready');
    if (previous === undefined && this.contentPhase === 'ready') return;
    this.emit('content-state-change', { state: this.contentPhase });
    if (
      previous === 'deferred' &&
      this.contentPhase === 'ready' &&
      !changed.has('expanded') &&
      (!this.collapsible || this.expanded)
    )
      this.announce(
        this.i18n.message('cardContentReady', { title: this.displayName() }),
      );
  }

  private readonly onContentLoad = (event: Event): void => {
    const target = event.target;
    if (target instanceof Element && target.hasAttribute('data-lazy-state'))
      target.setAttribute('data-lazy-state', 'loaded');
  };

  private readonly onContentError = (event: Event): void => {
    const target = event.target;
    if (target === this || !(target instanceof Element)) return;
    if (typeof ErrorEvent === 'function' && event instanceof ErrorEvent) {
      this.fail('content', event.error ?? event.message);
      return;
    }
    if (target.hasAttribute('data-lazy-state')) {
      target.setAttribute('data-lazy-state', 'failed');
      this.report(
        'media',
        new Error(`Media failed to load: ${target.localName}`),
      );
    }
  };

  // Faults

  /** Tells the handlers and listeners about a fault; never throws. */
  private report(
    source: 'render' | 'content' | 'media' | 'animation',
    error: unknown,
  ): void {
    this.faultCount += 1;
    const info = { source, count: this.faultCount };
    const handlers = [this.errorHandler, ...WarCard.errorListeners].filter(
      (handler) => typeof handler === 'function',
    );
    for (const handler of handlers) {
      try {
        handler(error, info);
      } catch (thrown) {
        devWarn(
          'war-card',
          `error handler threw: ${String(thrown)}`,
          this.loud,
        );
      }
    }
    if (handlers.length === 0) {
      // Nobody listens: a fault must not vanish, even outside development mode (once per message).
      const key = `${source}:${this.messageOf(error)}`;
      if (!this.logged.has(key)) {
        this.logged.add(key);
        console.error(`[war-card] ${source} fault: ${this.messageOf(error)}`);
      }
    }
    devWarn('war-card', `${source} fault: ${this.messageOf(error)}`, this.loud);
    this.emit('content-error', {
      source,
      message: this.messageOf(error),
      count: this.faultCount,
      recoverable: this.retriesFor(error) < 3,
    });
  }

  /** Retries used so far by this error; a repeating error is never retryable again after three, whatever succeeded in between. */
  private retriesFor(error: unknown): number {
    return this.retriesByError.get(this.messageOf(error)) ?? 0;
  }

  private messageOf(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

  /** A fault that replaces content: reported once, repeated faults while it is shown are only counted. */
  private fail(source: 'render' | 'content', error: unknown): void {
    if (this.fault) {
      this.faultCount += 1;
      return;
    }
    this.report(source, error);
    this.fault = {
      source,
      message: this.messageOf(error),
      recoverable: this.retriesFor(error) < 3,
    };
  }

  /** Shows the content again after a fault. Gives up on an error that has failed three retries, even if updates succeeded in between. */
  retry(): void {
    if (!this.fault?.recoverable) return;
    const key = this.fault.message;
    this.retriesByError.set(key, (this.retriesByError.get(key) ?? 0) + 1);
    this.fault = undefined;
  }

  /** Lets slotted components report a failure: the body shows the fallback and the handlers are told. */
  reportContentError(error: unknown): void {
    this.fail('content', error);
  }

  /** Whether the card currently shows the error fallback. */
  get failed(): boolean {
    return this.fault !== undefined;
  }

  private fallbackRegion(): TemplateResult {
    let text = '';
    try {
      text = this.fallbackText.trim() || this.i18n.message('cardContentError');
    } catch {
      text = 'Content unavailable';
    }
    const recoverable = this.fault?.recoverable === true;
    return html`<div part="fallback" role="alert">
      <span>${text}</span>${
        recoverable
          ? html`<button
              type="button"
              part="retry"
              @click=${() => this.retry()}
            >
              ${this.i18n.message('cardContentRetry')}
            </button>`
          : nothing
      }
    </div>`;
  }

  private applyTab(): void {
    if (this.disabled && this.ownerDocument.activeElement === this) this.blur();
    if (!this.actionable || this.disabled) {
      if (this.autoTab) {
        this.removeAttribute('tabindex');
        this.autoTab = false;
      }
      return;
    }
    if (this.hasAttribute('tabindex') && !this.autoTab) return;
    const value = this.rovingTabindex && !this.isTabStop() ? '-1' : '0';
    if (this.getAttribute('tabindex') !== value)
      this.setAttribute('tabindex', value);
    this.autoTab = true;
  }

  private rovers(): WarCard[] {
    return groupOf(this).filter(
      (peer) =>
        peer.rovingTabindex &&
        peer.actionable &&
        !peer.disabled &&
        peer.visible,
    );
  }
  private isTabStop(): boolean {
    const list = this.rovers();
    return (
      (list.find((peer) => peer.current) ??
        list.find((peer) => peer.selected) ??
        list[0]) === this
    );
  }
  private refreshGroup(): void {
    this.peers = groupOf(this);
    for (const peer of this.peers) peer.applyTab();
  }

  private rove(event: KeyboardEvent): void {
    if (!this.rovingTabindex || event.ctrlKey || event.metaKey || event.altKey)
      return;
    const rtl = this.rtl();
    const horizontal = this.orientation !== 'vertical';
    const vertical = this.orientation !== 'horizontal';
    let step = 0;
    let edge = '';
    switch (event.key) {
      case 'ArrowRight':
        if (horizontal) step = rtl ? -1 : 1;
        break;
      case 'ArrowLeft':
        if (horizontal) step = rtl ? 1 : -1;
        break;
      case 'ArrowDown':
        if (vertical) step = 1;
        break;
      case 'ArrowUp':
        if (vertical) step = -1;
        break;
      case 'Home':
        edge = 'first';
        break;
      case 'End':
        edge = 'last';
        break;
    }
    if (!step && !edge) return;
    const list = this.rovers();
    const index = list.indexOf(this);
    if (index < 0) return;
    event.preventDefault();
    const next =
      edge === 'first'
        ? list[0]
        : edge === 'last'
          ? list[list.length - 1]
          : list[(index + step + list.length) % list.length];
    if (!next || next === this) return;
    this.composition.defer(() => next.focus());
    if (next.selectable && next.name) next.userSelect(true);
  }

  private activateCard(source: 'pointer' | 'keyboard', newTab: boolean): void {
    const now = this.isDeterministic ? cardClock.fixed() : Date.now();
    if (
      this.doubleActivateDelay > 0 &&
      now - this.lastActivate <= this.doubleActivateDelay
    ) {
      this.lastActivate = -Infinity;
      this.emit('double-activate', { source });
      return;
    }
    this.lastActivate = now;
    if (
      !this.emit('activate', { source, href: this.href }, { cancelable: true })
    )
      return;
    if (this.selectable && !(this.name && this.selected))
      this.userSelect(!this.selected);
    const url = this.linkTarget;
    if (url) this.navigate(url, newTab || this.target === '_blank');
  }

  /** Navigates to a link card's URL; separated so applications and tests can intercept it. */
  protected navigate(url: string, newTab: boolean): void {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    if (newTab) view.open(url, '_blank', 'noopener,noreferrer');
    else view.location.assign(url);
  }

  private userSelect(next: boolean): void {
    if (this.readOnly || this.selected === next) return;
    this.selected = next;
    if (
      !this.emit(
        'select-change',
        { selected: next, name: this.name },
        { cancelable: true },
      )
    ) {
      this.selected = !next;
      return;
    }
    if (!this.name) {
      const group = groupOf(this).filter((peer) => peer.selectable);
      this.selectedByUser = true;
      this.announce(
        this.i18n.message('cardSelectedCount', {
          count: group.filter((peer) => peer.selected).length,
          total: group.length,
        }),
      );
    }
  }

  private toggleFavourite(): void {
    if (this.readOnly || this.disabled) return;
    this.favourited = !this.favourited;
    if (
      !this.emit(
        'favourite-change',
        { favourited: this.favourited },
        { cancelable: true },
      )
    )
      this.favourited = !this.favourited;
  }

  /** Updates content properties in place (no remount); only changed values are assigned. Returns the names that changed. */
  bind(
    data: Readonly<Record<string, string | number | undefined>>,
    options: { replay?: boolean } = {},
  ): string[] {
    const names = applyContent(
      this as unknown as Record<string, unknown>,
      data,
    );
    if (options.replay) this.flash(true);
    return names;
  }

  private flash(replay: boolean): void {
    if (this.isDeterministic) return;
    if (replay) {
      this.removeAttribute('data-updated');
      void this.offsetWidth;
    }
    this.setAttribute('data-updated', '');
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(
      () => this.removeAttribute('data-updated'),
      700,
    );
  }

  /** Keeps the card pending while `task` runs, whether it resolves or rejects. */
  async runPending<T>(task: () => Promise<T>): Promise<T> {
    this.pending = true;
    try {
      return await task();
    } finally {
      this.pending = false;
    }
  }

  /** Writes a host attribute unless the author set their own; `undefined` removes what this card wrote. */
  private setHostAttr(name: string, value: string | undefined): void {
    const mine = this.autoAttrs.get(name);
    const current = this.getAttribute(name);
    if (current !== null && current !== mine) return;
    if (value === undefined) {
      if (mine !== undefined) this.removeAttribute(name);
      this.autoAttrs.delete(name);
      return;
    }
    if (current !== value) this.setAttribute(name, value);
    this.autoAttrs.set(name, value);
  }

  /** Puts role, state and name on the focusable host so focus announces the right control. */
  private syncHost(): void {
    const a = this.hostA11y;
    this.setHostAttr('role', a.role);
    const role = this.getAttribute('role');
    const own = !this.autoAttrs.has('role') ? null : role;
    this.setHostAttr('aria-pressed', own ? a.pressed : undefined);
    this.setHostAttr('aria-checked', own ? a.checked : undefined);
    this.setHostAttr('aria-haspopup', own ? a.popup : undefined);
    const named = !!role && role !== 'presentation' && role !== 'none';
    this.setHostAttr(
      'aria-disabled',
      named && this.disabled ? 'true' : undefined,
    );
    this.setHostAttr(
      'aria-description',
      named && this.reorderable
        ? this.reorderInstructions ||
            this.i18n.message('cardReorderInstructions')
        : undefined,
    );
    const ref = this.getAttribute('aria-labelledby');
    const refFound = ref
      ? ref
          .split(/\s+/)
          .some((id) => (this.getRootNode() as Document).getElementById?.(id))
      : false;
    const nameless = named && !a.name && !refFound && !this.hasOwnLabel();
    this.setHostAttr(
      'aria-label',
      named && a.name && !refFound ? a.name : undefined,
    );
    const enabled = WarCard.development || isDevMode();
    if (named && ref && !refFound && enabled)
      devWarn(
        'war-card',
        `aria-labelledby points to a missing id: ${ref}.`,
        enabled,
      );
    if (nameless && !this.warnedName)
      devWarn(
        'war-card',
        'the card has a role but no accessible name: set label, heading, a header slot or aria-label.',
        enabled,
      );
    this.warnedName = nameless;
  }

  private hasOwnLabel(): boolean {
    return (
      this.hasAttribute('aria-label') &&
      this.getAttribute('aria-label') !== this.autoAttrs.get('aria-label')
    );
  }

  private focusInside(root: Element): boolean {
    let inside: Element | null | undefined;
    try {
      inside = this.shadowRoot?.activeElement;
    } catch {
      // Some DOM implementations throw while focus sits in a nested shadow tree.
    }
    return (
      containsFocus(root, inside) ||
      containsFocus(root, this.ownerDocument.activeElement)
    );
  }

  /** Moves focus into the freshly opened body: the first focusable element, else the body itself. */
  private focusBody(): void {
    const body = this.shadowRoot?.querySelector<HTMLElement>('[part~="body"]');
    if (!body || body.hidden) return;
    const target = focusablesIn([body, ...slottedIn(body)])[0] ?? body;
    this.composition.defer(() => target.focus());
  }

  /** After a collapse: focus that sat in the hidden body goes to the expand control, else to the card. */
  private rescueFocus(): void {
    const toggle =
      this.shadowRoot?.querySelector<HTMLElement>('[part~="toggle"]');
    this.composition.defer(() => {
      if (this.restoreFocus && toggle) toggle.focus();
      else if (this.hasAttribute('tabindex')) this.focus();
    });
  }

  private syncFocusAfterExpand(): void {
    const intent = this.focusIntent;
    if (this.expanded) {
      if (intent === true) {
        this.focusIntent = undefined;
        if (this.focusOnExpand) this.focusBody();
      }
      return;
    }
    if (intent === false) this.focusIntent = undefined;
    if (this.focusWasInBody) {
      this.focusWasInBody = false;
      this.rescueFocus();
    }
  }

  /** Announces `text` in the live region; the first change is immediate, a burst keeps only its last message. */
  private announce(text: string): void {
    if (this.politeness === 'off') return;
    const delay = Math.max(0, Number(this.announceDelay) || 0);
    if (this.announceTimer === undefined || delay === 0) {
      this.writeAnnouncement(text);
      if (delay > 0) this.announceTimer = setTimeout(() => this.drain(), delay);
    } else this.pendingAnnouncement = text;
  }

  private drain(): void {
    const text = this.pendingAnnouncement;
    this.pendingAnnouncement = undefined;
    if (text === undefined) {
      this.announceTimer = undefined;
      return;
    }
    this.writeAnnouncement(text);
    this.announceTimer = setTimeout(
      () => this.drain(),
      Math.max(0, Number(this.announceDelay) || 0),
    );
  }

  private writeAnnouncement(text: string): void {
    const target = this.liveRegion
      ? (this.getRootNode() as Document).getElementById?.(this.liveRegion)
      : null;
    if (target) {
      target.textContent = text === target.textContent ? `${text}\u200b` : text;
      return;
    }
    this.announcement = text === this.announcement ? `${text}\u200b` : text;
  }

  private announceChange(changed: Map<PropertyKey, unknown>): void {
    if (!this.announceChanges || !this.initialized) return;
    const title = this.displayName();
    if (
      changed.get('expanded') !== undefined &&
      changed.has('expanded') &&
      this.collapsible
    )
      this.announce(
        this.i18n.message(this.expanded ? 'cardExpanded' : 'cardCollapsed', {
          title,
        }),
      );
    if (changed.get('selected') !== undefined && changed.has('selected')) {
      const byUser = this.selectedByUser;
      this.selectedByUser = false;
      if (byUser) return;
      const group = groupOf(this).filter((peer) => peer.selectable);
      this.announce(
        this.name || !this.selectable
          ? this.i18n.message(
              this.selected ? 'cardSelectedState' : 'cardUnselectedState',
              { title },
            )
          : this.i18n.message('cardSelectedCount', {
              count: group.filter((peer) => peer.selected).length,
              total: group.length,
            }),
      );
    }
  }

  /** Test ids: `<id>-<part>` on the internal parts and `<id>-<action>` on the actions; none on those when `WarCard.stripTestIds` is on (the host's own id stays). */
  private tagActions(): void {
    const strip = WarCard.stripTestIds;
    const id = strip ? null : this.getAttribute('data-testid');
    for (const node of this.shadowRoot?.querySelectorAll<HTMLElement>(
      '[data-action]',
    ) ?? [])
      if (id)
        node.setAttribute('data-testid', `${id}-${node.dataset['action']}`);
      else node.removeAttribute('data-testid');
    for (const part of CARD_TEST_PARTS) {
      const node = this.testPart(part);
      if (!node) continue;
      const value = strip
        ? undefined
        : this.testIds?.[part] || (id ? `${id}-${part}` : undefined);
      if (value) node.setAttribute('data-testid', value);
      else node.removeAttribute('data-testid');
    }
  }

  /** A serialisable description of what assistive technology sees: role, name, state and focusable children. */
  getAccessibilitySnapshot(): CardAccessibilitySnapshot {
    const role = this.getAttribute('role') ?? 'article';
    const roots: Element[] = [];
    const slots = [...(this.shadowRoot?.querySelectorAll('slot') ?? [])].filter(
      (slot) => !slot.closest('[hidden],[inert]'),
    );
    for (const slot of slots)
      roots.push(...slot.assignedElements({ flatten: true }));
    const base = this.shadowRoot?.querySelector('[part~="base"]');
    const children = [
      ...(base ? focusablesIn([base]) : []),
      ...focusablesIn(roots),
    ];
    return {
      testId: this.getAttribute('data-testid'),
      role,
      name: this.getAttribute('aria-label') ?? this.hostA11y.name,
      disabled: this.disabled,
      selected: this.selectable || this.selected ? this.selected : null,
      checked: this.checkable || this.checked ? this.checked : null,
      expanded: this.collapsible ? this.expanded : null,
      busy: this.working,
      focusable:
        this.hasAttribute('tabindex') && this.tabIndex >= 0 && !this.disabled,
      tabIndex: this.hasAttribute('tabindex') ? this.tabIndex : null,
      focusableChildren: [...new Set(children)].map((node) => ({
        tag: node.localName,
        role: node.getAttribute('role'),
        name: nameOf(node),
        testId: node.getAttribute('data-testid'),
        tabIndex: node.tabIndex,
      })),
    };
  }

  private displayName(): string {
    return this.label || this.heading || this.i18n.message('cardUntitled');
  }

  // Reordering
  private siblings(): WarCard[] {
    return [...(this.parentElement?.children ?? [])].filter(
      (child): child is WarCard =>
        child instanceof WarCard && child.reorderable,
    );
  }
  private canDropOn(source: WarCard): boolean {
    return (
      source !== this &&
      this.reorderable &&
      !this.disabled &&
      source.parentElement === this.parentElement
    );
  }
  private edgeOf(event: DragEvent): 'before' | 'after' {
    const rect = this.getBoundingClientRect();
    const first =
      this.orientation === 'horizontal'
        ? this.rtl()
          ? event.clientX >= rect.left + rect.width / 2
          : event.clientX < rect.left + rect.width / 2
        : event.clientY < rect.top + rect.height / 2;
    return first ? 'before' : 'after';
  }
  private finishDrag(): void {
    WarCard.dragSource = undefined;
    this.dragging = false;
    this.removeAttribute('data-dragging');
    for (const card of this.siblings()) card.dropEdge = '';
  }
  private reorderKey(event: KeyboardEvent): boolean {
    const rtl = this.rtl();
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
    };
    const step = steps[event.key];
    if (!step) return false;
    event.preventDefault();
    const from = this.siblings().indexOf(this);
    this.moveTo(from, from + step, 'keyboard');
    return true;
  }
  private moveTo(
    from: number,
    to: number,
    source: 'pointer' | 'keyboard',
  ): void {
    const list = this.siblings();
    if (from < 0 || to < 0 || to >= list.length || from === to) return;
    if (!this.emit('drop', { from, to, source }, { cancelable: true })) return;
    const others = list.filter((card) => card !== this);
    const ref = others[to];
    if (ref) ref.before(this);
    else others[others.length - 1]?.after(this);
    if (source === 'keyboard') this.focus();
    this.announcement = this.i18n.message(
      source === 'keyboard' ? 'cardMoved' : 'cardDropped',
      { title: this.displayName(), position: to + 1, total: list.length },
    );
  }

  // Context menu
  /** Formats a number for the active language (Intl.NumberFormat). */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return numberText(value, this.i18n.locale, options);
  }
  /** Formats a date for the active language, time zone and calendar (Intl.DateTimeFormat). */
  formatDate(value: Date | number | string, options?: DateOptions): string {
    return dateText(value, this.i18n.locale, {
      timeZone: this.timeZone,
      calendar: this.calendar,
      dateStyle: this.dateStyle,
      timeStyle: this.timeStyle,
      ...options,
    });
  }
  private renderFormatted(): TemplateResult | typeof nothing {
    const money = this.currency.trim().toUpperCase();
    const amount = numberText(
      this.amount,
      this.i18n.locale,
      money ? { style: 'currency', currency: money } : {},
    );
    const date = toDate(this.published);
    const published = date ? this.formatDate(date) : '';
    if (!amount && !published) return nothing;
    return html`<div part="formatted">
      ${
        amount
          ? html`<data part="amount" value=${String(Number(this.amount))}
              >${amount}</data
            >`
          : nothing
      }
      ${
        published && date
          ? html`<time part="date" datetime=${date.toISOString()}
              >${published}</time
            >`
          : nothing
      }
    </div>`;
  }
  /** Right-to-left layout: an explicit `dir`/`lang` of the card first, then the inherited direction. */
  private rtl(): boolean {
    return isRtl(this, this.i18n, this.direction);
  }
  private hasContext(): boolean {
    return this.contextActions.length > 0 || this.present.has('context-menu');
  }
  private openMenu(x: number | undefined, y: number | undefined): void {
    const rect = this.getBoundingClientRect();
    this.menu = {
      left:
        x === undefined
          ? 16
          : Math.max(0, this.rtl() ? rect.right - x : x - rect.left),
      top: y === undefined ? 16 : Math.max(0, y - rect.top),
    };
    this.outside = (event: Event): void => {
      if (!event.composedPath().includes(this)) this.closeMenu(false);
    };
    this.ownerDocument.addEventListener('pointerdown', this.outside, true);
    this.emit('context-menu-change', { open: true });
    void this.updateComplete.then(() => this.menuItems()[0]?.focus());
  }
  private closeMenu(restoreFocus: boolean): void {
    if (!this.menu) return;
    this.menu = undefined;
    if (this.outside)
      this.ownerDocument.removeEventListener('pointerdown', this.outside, true);
    this.outside = undefined;
    this.emit('context-menu-change', { open: false });
    if (restoreFocus) this.focus();
  }
  private menuItems(): HTMLElement[] {
    const root = this.shadowRoot;
    const own = [
      ...(root?.querySelectorAll<HTMLElement>(
        '[part~="context-item"]:not(:disabled)',
      ) ?? []),
    ];
    const slot = root?.querySelector<HTMLSlotElement>(
      'slot[name="context-menu"]',
    );
    return [
      ...own,
      ...((slot?.assignedElements({ flatten: true }) ?? []) as HTMLElement[]),
    ];
  }
  private onMenuKey(event: KeyboardEvent): void {
    const items = this.menuItems();
    const index = items.indexOf(
      (event
        .composedPath()
        .find((node) => items.includes(node as HTMLElement)) ??
        null) as HTMLElement,
    );
    let next: HTMLElement | undefined;
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.closeMenu(true);
        return;
      case 'Tab':
        this.closeMenu(false);
        return;
      case 'ArrowDown':
        next = items[(index + 1) % items.length];
        break;
      case 'ArrowUp':
        next = items[(index - 1 + items.length) % items.length];
        break;
      case 'Home':
        next = items[0];
        break;
      case 'End':
        next = items[items.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    next?.focus(); // menu navigation is a direct user key press
  }
  private onMenuClick(event: MouseEvent): void {
    const menu = event.currentTarget as HTMLElement;
    const target = event
      .composedPath()
      .find(
        (node) =>
          node instanceof HTMLElement &&
          node !== menu &&
          (node.hasAttribute('data-action') || node.parentElement === this),
      ) as HTMLElement | undefined;
    if (!target) return;
    const id = target.getAttribute('data-action');
    if (id !== null && !(target as HTMLButtonElement).disabled)
      this.emit('context-action', { id });
    this.closeMenu(true);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    WarCard.connectedCards.add(this);
    if (this.isDeterministic && !this.uid.startsWith('war-card-t'))
      this.uid = nextDeterministicId();
    this.unwatchTheme?.();
    this.unwatchTheme = watchTheme(this.ownerDocument, () => this.syncTheme());
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(() => this.requestUpdate());
    this.syncTheme();
    this.syncOwnTokens();
    for (const type of ['click', 'keydown', 'keyup', 'pointerdown'])
      this.listen(this, type, this.guard, true);
    const handlers: Array<[string, EventListener]> = [
      ['keydown', this.onKey as EventListener],
      ['keydown', this.onActionKey as EventListener],
      ['click', this.onClick as EventListener],
      ['auxclick', this.onAuxClick as EventListener],
      ['focus', this.onFocus],
      ['pointerdown', this.onPointerDown as EventListener],
      ['pointermove', this.onPointerMove as EventListener],
      ['pointerup', this.cancelPress],
      ['pointercancel', this.cancelPress],
      ['pointerleave', this.cancelPress],
      ['contextmenu', this.onContextMenu as EventListener],
      ['dragstart', this.onDragStart as EventListener],
      ['dragover', this.onDragOver as EventListener],
      ['dragleave', this.onDragLeave],
      ['drop', this.onDrop as EventListener],
      ['dragend', this.onDragEnd],
      ['pointerenter', this.onHoverStart],
      ['pointerleave', this.onHoverEnd],
      ['focusin', this.onFocusStart],
      ['focusout', this.onFocusEnd as EventListener],
    ];
    for (const [type, handler] of handlers) this.listen(this, type, handler);
    this.listen(this, 'play', this.onMediaPlay, true);
    this.listen(this, 'error', this.onContentError, true);
    this.listen(this, 'load', this.onContentLoad, true);
    this.listen(window, 'beforeprint', this.onBeforePrint);
    this.listen(window, 'afterprint', this.onAfterPrint);
    this.scan();
    if (this.validationFor) queueMicrotask(() => this.syncValidationBinding());
    this.nested = !!this.parentElement?.closest('war-card');
    this.bindMutations();
    // A card moved in the DOM sets up its observers again (size, viewport) and its content phase.
    this.requestUpdate();
    if (this.requeueExpand) {
      this.requeueExpand = false;
      this.setExpanded(true);
    }
  }

  /** Watches children and the authored accessibility attributes; falls back to `slotchange` without MutationObserver. */
  private bindMutations(): void {
    if (this.observer) return;
    const observer = tryObserver(
      'mutationObserver',
      typeof MutationObserver === 'function',
      () =>
        new MutationObserver((records) => {
          if (records.some((record) => record.type === 'childList'))
            this.scan();
          // The card's own writes (its auto role and label) are not news.
          if (
            records.some(
              (record) =>
                record.type === 'attributes' &&
                WATCHED_ATTRIBUTES.includes(record.attributeName ?? '') &&
                !(
                  record.attributeName &&
                  this.autoAttrs.has(record.attributeName) &&
                  this.autoAttrs.get(record.attributeName) ===
                    this.getAttribute(record.attributeName)
                ),
            )
          )
            this.requestUpdate();
        }),
      ['observe', 'disconnect'],
      this.loud,
    );
    if (
      observer &&
      tryObserve(
        'mutationObserver',
        observer,
        () =>
          observer.observe(this, {
            childList: true,
            attributes: true,
            attributeFilter: [...WATCHED_ATTRIBUTES],
          }),
        this.loud,
      )
    ) {
      this.observer = observer;
      this.slotFallback?.();
      this.slotFallback = undefined;
      return;
    }
    this.slotFallback ??= this.renderRoot
      ? this.listen(this.renderRoot, 'slotchange', () => this.scan())
      : undefined;
  }

  /** Looks at the browser APIs again (see `WarCard.refreshCapabilities`). */
  private recheckApis(): void {
    this.sizeRetry = true;
    this.bindMutations();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.validation.unbind();
    this.unwatchTheme?.();
    this.unwatchTheme = undefined;
    this.unwatchConfig?.();
    this.unwatchConfig = undefined;
    this.observer?.disconnect();
    this.observer = undefined;
    this.slotFallback = undefined;
    clearTimeout(this.flashTimer);
    this.flashTimer = undefined;
    clearTimeout(this.announceTimer);
    this.announceTimer = undefined;
    this.pendingAnnouncement = undefined;
    this.stopSize();
    this.lazyObserver?.disconnect();
    this.lazyObserver = undefined;
    this.lazyTarget = undefined;
    this.viewObserver?.disconnect();
    this.viewObserver = undefined;
    this.releaseCancel?.();
    this.releaseCancel = undefined;
    this.releaseDue = false;
    this.cancelAnimation();
    // A card that waited for an expand slot asks again when it comes back.
    if (cardScheduler.isQueued(this)) this.requeueExpand = true;
    cardScheduler.forget(this);
    this.holding = false;
    this.work = undefined;
    this.near = false;
    // `realised` and `appliedPhase` survive a move: the media stays as it is unless `release-content` gives it up.
    this.pendingSize = undefined;
    this.sizeNow = undefined;
    this.lastWidth = 0;
    this.measureQueued = false;
    this.toggleAttribute('data-queued', false);
    WarCard.connectedCards.delete(this);
    if (WarCard.playing === this) WarCard.playing = undefined;
    this.cancelPress();
    if (this.menu) this.closeMenu(false);
    this.actions.dispose();
    for (const off of [...this.bound]) off();
    this.bound.clear();
    const peers = this.peers.filter(
      (peer) => peer !== this && peer.isConnected,
    );
    this.peers = [];
    for (const peer of peers) peer.applyTab();
    super.disconnectedCallback();
  }

  private scan(): void {
    this.present = scanSlots(this);
  }

  // ---- media and content layout (CARD-A04) ----

  /** Width-driven switches of the media region, read from the observed card width. */
  private responsive(): { hide: boolean; replace: boolean; stack: boolean } {
    const below = (limit: unknown): boolean => {
      const threshold = thresholdOf(limit);
      return threshold > 0 && this.lastWidth > 0 && this.lastWidth < threshold;
    };
    return {
      hide: below(this.mediaHideBelow),
      replace: below(this.mediaReplaceBelow),
      stack: below(this.stackBelow),
    };
  }

  private onResize(entries: ResizeObserverEntry[]): void {
    const entry = entries[entries.length - 1];
    if (!entry) return;
    this.noteSize(entry.contentRect.width, entry.contentRect.height ?? 0);
  }

  /**
   * The first notification of a turn is applied at once; the rest of the turn
   * is collapsed into one trailing pass with the latest size.
   */
  private noteSize(width: number, height: number): void {
    this.stats.resizeEvents += 1;
    this.pendingSize = { width, height };
    if (this.sizeQueued) return;
    this.sizeQueued = true;
    this.applySize();
    queueMicrotask(() => {
      this.sizeQueued = false;
      this.applySize();
    });
  }

  private applySize(): void {
    const next = this.pendingSize;
    this.pendingSize = undefined;
    if (!next || !this.isConnected) return;
    const last = this.sizeNow;
    if (
      last &&
      Math.abs(last.width - next.width) < 1 &&
      Math.abs(last.height - next.height) < 1
    )
      return;
    this.stats.resizeHandled += 1;
    const before = JSON.stringify(this.responsive());
    this.sizeNow = next;
    this.lastWidth = next.width;
    if (this.observeSize) this.emit('size-change', { ...next });
    if (before !== JSON.stringify(this.responsive())) this.requestUpdate();
    else this.scheduleMeasure();
  }

  /** Whether anything of the card depends on its size right now. A collapsed card does not observe. */
  private wantsSize(): boolean {
    if (!this.isConnected || (this.collapsible && !this.expanded)) return false;
    return (
      this.observeSize ||
      thresholdOf(this.mediaHideBelow) > 0 ||
      thresholdOf(this.mediaReplaceBelow) > 0 ||
      thresholdOf(this.stackBelow) > 0 ||
      !!this.shadowRoot?.querySelector('.clamp,[data-scroll]')
    );
  }

  /** Starts or stops size observation: a ResizeObserver, or a window `resize` listener without one. */
  private syncSize(): void {
    if (!this.wantsSize()) {
      this.stopSize();
      return;
    }
    if (this.resizer || this.sizeFallback) {
      // Progressive enhancement: the fallback gives way to the real observer after `refreshCapabilities()`.
      if (!this.sizeFallback || !this.sizeRetry) return;
      this.sizeRetry = false;
      this.stopSize();
    }
    const observer = tryObserver(
      'resizeObserver',
      typeof ResizeObserver === 'function',
      () => new ResizeObserver((entries) => this.onResize(entries)),
      ['observe', 'disconnect'],
      this.loud,
    );
    if (
      observer &&
      tryObserve(
        'resizeObserver',
        observer,
        () => observer.observe(this),
        this.loud,
      )
    ) {
      this.resizer = observer;
      return;
    }
    this.sizeFallback = this.listen(window, 'resize', () => {
      this.stats.layoutReads += 1;
      this.noteSize(this.offsetWidth, this.offsetHeight);
    });
  }

  private stopSize(): void {
    this.resizer?.disconnect();
    this.resizer = undefined;
    this.sizeFallback?.();
    this.sizeFallback = undefined;
  }

  private readonly onBeforePrint = (): void => {
    this.printing = true;
    this.requestUpdate();
  };
  private readonly onAfterPrint = (): void => {
    this.printing = false;
    this.requestUpdate();
  };

  /** Slotted videos of the media slot plus the generated one. */
  private videos(): HTMLVideoElement[] {
    return [
      ...this.querySelectorAll<HTMLVideoElement>('video[slot="media"]'),
      ...(this.shadowRoot?.querySelectorAll<HTMLVideoElement>('video') ?? []),
    ];
  }

  private get managedPlayback(): boolean {
    return this.playOnHover || this.autoplay;
  }

  private playVideos(): void {
    if (prefersReducedMotion()) {
      this.emit('autoplay-blocked', { reason: 'reduced-motion' });
      return;
    }
    for (const video of this.videos()) {
      video.muted = true;
      const result = video.play?.() as Promise<void> | undefined;
      if (result && typeof result.catch === 'function')
        result.catch(() =>
          this.emit('autoplay-blocked', { reason: 'blocked' }),
        );
    }
  }

  private pauseVideos(): void {
    for (const video of this.videos()) video.pause?.();
  }

  private readonly onHoverStart = (): void => {
    this.hovered = true;
    if (this.playOnHover) this.playVideos();
  };
  private readonly onHoverEnd = (): void => {
    this.hovered = false;
    if (this.playOnHover && !this.focused) this.pauseVideos();
  };
  private readonly onFocusStart = (): void => {
    this.focused = true;
    if (this.playOnHover) this.playVideos();
  };
  private readonly onFocusEnd = (event: FocusEvent): void => {
    if (
      event.relatedTarget instanceof Node &&
      this.contains(event.relatedTarget)
    )
      return;
    this.focused = false;
    if (this.playOnHover && !this.hovered) this.pauseVideos();
  };

  /** Only one managed card plays at a time. */
  private readonly onMediaPlay = (): void => {
    const other = WarCard.playing;
    if (other && other !== this && other.isConnected && other.managedPlayback)
      other.pauseVideos();
    WarCard.playing = this;
  };

  private syncVideos(): void {
    const sound = !(this.muted || this.autoplay || this.playOnHover);
    for (const video of this.videos()) {
      // Author-slotted videos are never unmuted by the card.
      if (video.getAttribute('slot') === 'media') {
        if (!sound) video.muted = true;
      } else video.muted = !sound;
      if (
        this.autoplay &&
        !this.started.has(video) &&
        video.getAttribute('slot') === 'media'
      ) {
        this.started.add(video);
        this.playVideos();
      }
    }
  }

  private syncLazy(): void {
    const target = this.lazyMedia
      ? this.shadowRoot?.querySelector('[data-generated]')
      : null;
    const waiting =
      !!target &&
      !this.mediaReady &&
      typeof IntersectionObserver === 'function';
    if (!waiting) {
      this.lazyObserver?.disconnect();
      this.lazyObserver = undefined;
      this.lazyTarget = undefined;
      return;
    }
    if (this.lazyTarget === target) return;
    this.lazyObserver?.disconnect();
    this.lazyTarget = target;
    const observer = tryObserver(
      'intersectionObserver',
      true,
      () =>
        new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            this.mediaReady = true;
            this.lazyObserver?.disconnect();
            this.lazyObserver = undefined;
          },
          { rootMargin: '200px' },
        ),
      ['observe', 'disconnect'],
      this.loud,
    );
    if (
      observer &&
      tryObserve(
        'intersectionObserver',
        observer,
        () => observer.observe(target),
        this.loud,
      )
    )
      this.lazyObserver = observer;
    else this.mediaReady = true;
  }

  private syncDimensions(): void {
    const wanted: Record<string, string | undefined> = {
      '--war-card-min-width': cssLength(this.minWidth),
      '--war-card-max-width': cssLength(this.maxWidth),
      '--war-card-min-height': cssLength(this.minHeight),
      '--war-card-max-height': cssLength(this.maxHeight),
    };
    for (const [name, value] of Object.entries(wanted)) {
      if (value) {
        this.style.setProperty(name, value);
        this.dimensionVars.add(name);
      } else if (this.dimensionVars.delete(name)) {
        this.style.removeProperty(name);
      }
    }
  }

  private scheduleMeasure(): void {
    if (this.measureQueued) return;
    this.measureQueued = true;
    queueMicrotask(() => {
      this.measureQueued = false;
      this.measure();
    });
  }

  /** Unmeasurable layouts (no layout engine, hidden cards) count as overflowing. */
  private measure(): void {
    const root = this.shadowRoot;
    // A collapsed body is not laid out: measuring it would only read zeros.
    if (!root || !this.isConnected || (this.collapsible && !this.expanded))
      return;
    const overflows = (element: Element): boolean =>
      element.clientHeight === 0 ||
      element.scrollHeight > element.clientHeight + 1;
    const clamped = [...root.querySelectorAll('.clamp')];
    if (clamped.length > 0) {
      this.stats.layoutReads += clamped.length;
      const next = clamped.some(overflows);
      if (next !== this.clampOverflow) this.clampOverflow = next;
    }
    const scroller = root.querySelector('[data-scroll]');
    if (scroller) {
      this.stats.layoutReads += 1;
      const next = overflows(scroller);
      if (next !== this.scrollOverflow) this.scrollOverflow = next;
    }
  }

  /** Scrolls the body region back to the top. */
  resetBodyScroll(): void {
    const scroller = this.shadowRoot?.querySelector('[data-scroll]');
    if (scroller) scroller.scrollTop = 0;
  }

  /** Full text of the body, from the `body` property or the slotted nodes. */
  private bodyText(): string {
    if (!this.present.has('body') && !this.present.has('default'))
      return this.body.trim();
    const slotted = [...this.childNodes].filter((node) => {
      const slot = node instanceof Element ? node.getAttribute('slot') : null;
      return this.present.has('body') ? slot === 'body' : !slot;
    });
    return slotted
      .map((node) => node.textContent ?? '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private mediaSettled(state: 'loaded' | 'error', src: string): void {
    this.mediaState = state;
    this.emit(state === 'loaded' ? 'media-load' : 'media-error', { src });
  }

  private mediaItem(
    src: string,
    ready: boolean,
    srcset: string | undefined,
    label: string,
  ): TemplateResult {
    const url = ready ? src : undefined;
    if (this.mediaKind === 'video') {
      const tracks = (Array.isArray(this.mediaTracks) ? this.mediaTracks : [])
        .map((track) => ({
          ...track,
          src: safeMediaUrl(track?.src, { images: false }),
        }))
        .filter((track) => track.src !== undefined);
      return html`<video
        part="media-item"
        src=${ifDefined(url)}
        poster=${ifDefined(ready ? safeMediaUrl(this.poster) : undefined)}
        preload=${this.lazyMedia && !ready ? 'none' : 'metadata'}
        aria-label=${ifDefined(label || undefined)}
        ?controls=${this.mediaControls}
        ?loop=${this.mediaLoop}
        ?autoplay=${this.autoplay && !prefersReducedMotion()}
        .muted=${this.muted || this.autoplay || this.playOnHover}
        playsinline
        @loadeddata=${() => this.mediaSettled('loaded', src)}
        @error=${() => url && this.mediaSettled('error', src)}
        @play=${this.onMediaPlay}
      >
        ${trackList(tracks)}
      </video>`;
    }
    return html`<img
      part="media-item"
      alt=${label}
      src=${ifDefined(url)}
      srcset=${ifDefined(ready ? srcset : undefined)}
      sizes=${ifDefined(this.mediaSizes || undefined)}
      loading=${this.lazyMedia ? 'lazy' : 'eager'}
      decoding="async"
      @load=${() => this.mediaSettled('loaded', src)}
      @error=${() => url && this.mediaSettled('error', src)}
    />`;
  }

  private renderValidation(): TemplateResult | typeof nothing {
    if (!this.validationFor && this.validationErrors.length === 0)
      return nothing;
    const messages = this.validationMessages;
    return html`<div
      class="region"
      part="validation"
      role="alert"
      aria-label=${this.i18n.message('cardValidationLabel')}
      ?hidden=${messages.length === 0}
    >
      ${
        messages.length > 1
          ? html`<ul>
              ${messages.map((message) => html`<li>${message}</li>`)}
            </ul>`
          : messages[0]
      }
    </div>`;
  }

  private toggle(): void {
    const next = !this.expanded;
    // A controlled card only asks; the application sets `expanded`.
    this.focusIntent = next;
    if (this.controlled) {
      this.emit('expand-change', { expanded: next });
      return;
    }
    if (this.queued && next) return;
    this.setExpanded(next);
  }

  private region(
    name: 'header' | 'body' | 'footer' | 'actions',
    dividers: Set<string>,
    content: TemplateResult,
    extra = '',
  ): TemplateResult {
    return html`<div
      class="region ${extra}"
      part=${name}
      id=${`${this.uid}-${name}`}
      ?data-divider=${dividers.has(name)}
    >
      ${content}
    </div>`;
  }

  protected override render(): TemplateResult {
    this.stats.renders += 1;
    if (this.fault?.source === 'render')
      return html`<article part="base">${this.fallbackRegion()}</article>`;
    try {
      return this.renderCard();
    } catch (error) {
      this.fail('render', error);
      return html`<article part="base">${this.fallbackRegion()}</article>`;
    }
  }

  private renderCard(): TemplateResult {
    const has = (name: CardSlotName): boolean => this.present.has(name);
    const loading = this.loading;
    const level = Math.min(6, Math.max(1, Math.round(this.headingLevel) || 3));
    const mediaPosition = enumOr(this.mediaPosition, MEDIA_POSITIONS, 'top');
    const overlayPosition = enumOr(
      this.overlayPosition,
      OVERLAY_POSITIONS,
      'top-end',
    );
    const metaPosition = enumOr(this.metaPosition, META_POSITIONS, 'header');
    const customHeader = has('header');
    const title = customHeader ? '' : this.heading;
    const subtitle = customHeader ? '' : this.subtitle;
    const metaInHeader =
      !customHeader && metaPosition === 'header' && this.meta;
    const metaInFooter = metaPosition === 'footer' && this.meta;
    const hasBodyContent =
      has('body') || has('default') || this.body.trim() !== '';
    const hasFooterContent =
      has('footer') || this.footer.trim() !== '' || !!metaInFooter;
    const declared = this.actions.list().length > 0;
    const hasActions = has('actions') || declared;
    const responsive = this.responsive();
    const mediaUrl = safeMediaUrl(this.mediaSrc);
    const generated = !has('media') && mediaUrl !== undefined;
    const hasMedia = has('media') || generated;
    const hideMedia = responsive.hide;
    const replacement =
      !hideMedia && responsive.replace && has('media-replacement');
    const mediaHidden = hideMedia || (responsive.replace && !replacement);
    const sideMedia = mediaPosition === 'start' || mediaPosition === 'end';
    const effectivePosition =
      responsive.stack && sideMedia
        ? mediaPosition === 'start'
          ? 'top'
          : 'bottom'
        : mediaPosition;
    const hasLeading = has('leading') || !!this.icon || !!this.avatar;
    const toggleable = this.collapsible && hasBodyContent && !loading;
    const headerPresent =
      customHeader ||
      hasLeading ||
      !!(title || subtitle || metaInHeader) ||
      toggleable ||
      this.favouritable;
    const isEmpty =
      !loading &&
      !hasBodyContent &&
      !hasMedia &&
      !hasFooterContent &&
      !hasActions &&
      (has('empty') || this.empty !== '');
    const variant = enumOr(
      this.variant,
      VARIANTS,
      enumOr(this.appearance, APPEARANCES, 'filled'),
    );
    const resting = levelOf(this.elevation, variant === 'elevated' ? 2 : 0);
    const hoverLevel =
      this.hoverElevation === ''
        ? undefined
        : levelOf(this.hoverElevation, resting);
    const focusLevel =
      this.focusElevation === ''
        ? undefined
        : levelOf(this.focusElevation, resting);
    const shape = enumOr(this.shape, WAR_SHAPES, 'rounded');
    const radius =
      radiusOf(this.radius) ??
      (shape === 'square'
        ? '0'
        : shape === 'rounded'
          ? undefined
          : 'var(--war-radius-full)');
    const tone = toneOf(this.surfaceTone) || toneOf(this.tone) || 'primary';
    const accent = this.accent.trim().toLowerCase();
    const accentTone =
      accent && accent !== 'none' ? toneOf(accent) || 'primary' : '';
    const blur = blurOf(this.blurRadius);
    const baseAlign = alignOf(this.align);
    const headerAlign = alignOf(this.headerAlign) ?? baseAlign;
    const bodyAlign = alignOf(this.contentAlign) ?? baseAlign;
    const footerAlign = alignOf(this.footerAlign) ?? baseAlign;
    const actionsAlign = alignOf(this.actionsAlign) ?? baseAlign;
    const valign = alignOf(this.verticalAlign);
    const maxHeight = cssLength(this.maxHeight);
    const maxBody = cssLength(this.maxBodyHeight);
    const scrollable = this.bodyScroll || !!maxBody || !!maxHeight;
    const touch = touchTarget(this.minTouchTarget);
    const styles = [
      headerAlign && `--_ta-header:${headerAlign}`,
      bodyAlign && `--_ta-body:${bodyAlign}`,
      footerAlign && `--_ta-footer:${footerAlign}`,
      actionsAlign && `--_ja-actions:${FLEX_ALIGN[actionsAlign]}`,
      hasLeading && `--_lead:${leadingSize(this)}`,
      radius && `--_radius:${radius}`,
      `--_tone:var(--war-color-${tone}-container)`,
      `--_on-tone:var(--war-color-on-${tone}-container)`,
      accentTone && `--_accent:var(--war-color-${accentTone})`,
      blur && `--_blur:${blur}`,
      touch > 0 && `--_touch:${touch}px`,
    ]
      .filter(Boolean)
      .join(';');
    // A native-like role per interaction. `option` needs a listbox parent, so
    // selection is a toggle button (radio inside a named group). Cards with
    // nested actions stay a plain group: a button or link may not contain controls.
    const selection = this.selected || this.selectable;
    const role =
      this.checked || this.checkable
        ? 'checkbox'
        : selection
          ? this.name
            ? 'radio'
            : 'button'
          : hasActions
            ? undefined
            : this.linkTarget
              ? 'link'
              : this.interactive
                ? 'button'
                : undefined;
    const hasContext = this.hasContext();
    const authoredRole = this.autoAttrs.has('role')
      ? null
      : this.getAttribute('role');
    const slottedHeader = has('header')
      ? this.querySelector<HTMLElement>(':scope > [slot="header"]')
      : null;
    this.hostA11y = {
      role: role ?? (hasActions && this.actionable ? 'group' : undefined),
      pressed:
        role === 'button' && selection ? String(this.selected) : undefined,
      checked:
        role === 'checkbox'
          ? String(this.checked)
          : role === 'radio'
            ? String(this.selected)
            : undefined,
      popup:
        hasContext && (role === 'button' || role === 'link')
          ? 'menu'
          : undefined,
      name: this.label || title || (slottedHeader ? nameOf(slottedHeader) : ''),
    };
    const hostRole = this.hostA11y.role ?? authoredRole;
    const bodyOpen = !this.collapsible || this.expanded;

    // Regions in visual order; dividers sit between consecutive present regions.
    const regions: string[] = [];
    if (headerPresent) regions.push('header');
    if (loading || hasBodyContent || isEmpty) regions.push('body');
    if (!loading && hasFooterContent) regions.push('footer');
    if (!loading && hasActions) regions.push('actions');
    const dividers = new Set<string>();
    if (this.divided && this.showDivider)
      regions.slice(1).forEach((name) => dividers.add(name));

    const ratio = parseRatio(this.mediaRatio);
    const name = this.label || undefined;
    const labelledBy = !name && title ? `${this.uid}-title` : undefined;
    const hasOverlay =
      !loading &&
      (!!this.badge ||
        has('badge') ||
        OVERLAY_POSITIONS.some((position) => has(`overlay-${position}`)));

    const overlay = hasOverlay
      ? html`<div
          part="overlay"
          aria-hidden=${ifDefined(this.overlayDecorative ? 'true' : undefined)}
        >
          <div
            class=${overlayPosition}
            role=${ifDefined(this.badgeLabel ? 'group' : undefined)}
            aria-label=${ifDefined(this.badgeLabel || undefined)}
          >
            ${this.badge ? html`<span class="badge-text">${this.badge}</span>` : nothing}
            <slot name="badge"></slot>
          </div>
          ${OVERLAY_POSITIONS.map(
            (position) =>
              html`<div class=${position}>
                <slot name=${`overlay-${position}`}></slot>
              </div>`,
          )}
        </div>`
      : nothing;

    const fit = enumOr(this.objectFit, OBJECT_FITS, '');
    const position = objectPositionOf(this.objectPosition);
    const mediaWidth = cssLength(this.mediaWidth);
    const mediaStyle = [
      ratio && `--war-card-media-ratio:${ratio}`,
      fit && `--_fit:${fit}`,
      position && `--_position:${position}`,
      mediaWidth && `--_media-w:${mediaWidth}`,
    ]
      .filter(Boolean)
      .join(';');
    const ready =
      !this.lazyMedia ||
      this.printing ||
      typeof IntersectionObserver !== 'function' ||
      this.mediaReady;
    const pending = generated && !replacement && this.mediaState === 'idle';
    const mediaName = !this.mediaDecorative && !loading ? this.mediaLabel : '';
    const mediaTemplate =
      !mediaHidden && (hasMedia || (loading && ratio) || replacement)
        ? html`<div
            part="media"
            style=${ifDefined(mediaStyle || undefined)}
            data-state=${this.mediaState}
            ?data-generated=${generated && !replacement && !loading}
            aria-busy=${ifDefined(pending && !loading ? 'true' : undefined)}
            aria-hidden=${ifDefined(
              this.mediaDecorative || loading ? 'true' : undefined,
            )}
            role=${ifDefined(mediaName && !replacement ? 'group' : undefined)}
            aria-label=${ifDefined(
              mediaName && !replacement ? mediaName : undefined,
            )}
          >
            ${
              loading
                ? html`<div class="bar block" part="skeleton"></div>`
                : replacement
                  ? html`<slot name="media-replacement"></slot>`
                  : generated
                    ? html`${this.mediaItem(
                          mediaUrl,
                          ready,
                          safeSrcset(this.mediaSrcset),
                          this.mediaKind === 'video'
                            ? this.mediaAlt
                            : this.mediaDecorative
                              ? ''
                              : this.mediaAlt,
                        )}
                        <div
                          part="media-placeholder"
                          ?data-pending=${this.mediaState === 'idle'}
                        >
                          ${
                            this.mediaState === 'idle'
                              ? html`<span class="sr-only"
                                  >${this.i18n.message('cardMediaLoading')}</span
                                >`
                              : this.mediaState === 'error'
                                ? html`<span class="sr-only"
                                    >${this.i18n.message('cardMediaFailed')}</span
                                  >`
                                : nothing
                          }
                        </div>`
                    : html`<slot name="media"></slot>`
            }
            ${overlay}
          </div>`
        : nothing;

    const tLines = linesOf(this.titleLines) || linesOf(this.lineClamp);
    const sLines = linesOf(this.lineClamp);
    const bLines = linesOf(this.bodyLines) || linesOf(this.lineClamp);
    const clampOn = (lines: number): boolean =>
      lines > 0 && !this.clampExpanded;
    const clampStyle = (lines: number): string | undefined =>
      clampOn(lines) ? `--_lines:${lines}` : undefined;
    const showClampToggle =
      this.clampExpandable &&
      !loading &&
      (tLines > 0 || sLines > 0 || bLines > 0) &&
      (this.clampExpanded || this.clampOverflow);
    const clampInBody = hasBodyContent;
    const clampToggle = (id: string): TemplateResult | typeof nothing =>
      showClampToggle
        ? html`<button
            type="button"
            part="clamp-toggle"
            aria-expanded=${this.clampExpanded ? 'true' : 'false'}
            aria-controls=${id}
            @click=${() => {
              this.clampExpanded = !this.clampExpanded;
            }}
          >
            ${this.i18n.message(
              this.clampExpanded ? 'cardShowLess' : 'cardShowMore',
            )}
          </button>`
        : nothing;
    const leadingImage = safeMediaUrl(this.avatar);
    const leading = hasLeading
      ? html`<span
          part="leading"
          role=${ifDefined(this.avatarLabel ? 'img' : undefined)}
          aria-label=${ifDefined(this.avatarLabel || undefined)}
          aria-hidden=${ifDefined(this.avatarLabel ? undefined : 'true')}
          >${
            has('leading')
              ? html`<slot name="leading"></slot>`
              : this.avatar
                ? leadingImage && !this.avatarFailed
                  ? html`<img
                      alt=""
                      src=${leadingImage}
                      @error=${() => {
                        this.avatarFailed = true;
                      }}
                    />`
                  : initialsOf(this.heading) || this.icon
                : this.icon
          }</span
        >`
      : nothing;

    const toggleName = title
      ? this.i18n.message('cardToggleNamed', { title })
      : this.i18n.message('cardToggle');

    const header = headerPresent
      ? this.region(
          'header',
          dividers,
          html`<div class="head" ?data-leading=${hasLeading}>
            ${leading}
            <div class="titles">
              ${
                customHeader
                  ? html`<slot name="header"></slot>`
                  : html`${
                      title
                        ? html`<div
                            part="title"
                            dir="auto"
                            id=${`${this.uid}-title`}
                            role="heading"
                            aria-level=${level}
                            class=${clampOn(tLines) ? 'clamp' : ''}
                            style=${ifDefined(clampStyle(tLines))}
                            title=${ifDefined(
                              this.clampTitle && clampOn(tLines)
                                ? title
                                : undefined,
                            )}
                          >
                            ${title}
                          </div>`
                        : nothing
                    }
                    ${
                      subtitle
                        ? html`<div
                            part="subtitle"
                            dir="auto"
                            class=${clampOn(sLines) ? 'clamp' : ''}
                            style=${ifDefined(clampStyle(sLines))}
                            title=${ifDefined(
                              this.clampTitle && clampOn(sLines)
                                ? subtitle
                                : undefined,
                            )}
                          >
                            ${subtitle}
                          </div>`
                        : nothing
                    }
                    ${
                      metaInHeader
                        ? html`<div part="meta">${this.meta}</div>`
                        : nothing
                    }${clampInBody ? nothing : clampToggle(`${this.uid}-title`)}`
              }
            </div>
            ${
              this.favouritable
                ? html`<button
                    type="button"
                    part="favourite"
                    aria-label=${this.i18n.message(
                      this.favourited ? 'cardUnfavourite' : 'cardFavourite',
                    )}
                    ?data-on=${this.favourited}
                    ?disabled=${this.disabled}
                    @click=${() => this.toggleFavourite()}
                  >
                    <span aria-hidden="true"
                      >${this.favourited ? '★' : '☆'}</span
                    >
                  </button>`
                : nothing
            }
            ${
              toggleable
                ? html`<button
                    type="button"
                    part="toggle"
                    aria-expanded=${bodyOpen ? 'true' : 'false'}
                    aria-controls=${`${this.uid}-body`}
                    aria-label=${toggleName}
                    @click=${() => this.toggle()}
                  >
                    <span aria-hidden="true">▾</span>
                  </button>`
                : nothing
            }
          </div>`,
        )
      : nothing;

    const lines = Math.min(
      12,
      Math.max(1, Math.round(this.skeletonLines) || 3),
    );
    const skeleton = has('skeleton')
      ? html`<slot name="skeleton"></slot>`
      : html`${Array.from(
          { length: lines },
          (_, index) =>
            html`<div
              class="bar"
              style=${index === lines - 1 ? 'width:60%' : ''}
            ></div>`,
        )}`;

    let bodyContent: TemplateResult;
    const deferred = this.contentPhase === 'deferred' && hasBodyContent;
    if (this.fault?.source === 'content' && hasBodyContent)
      bodyContent = this.fallbackRegion();
    else if (deferred && !loading)
      bodyContent = html`<div part="deferred" aria-hidden="true"></div>`;
    else if (loading)
      bodyContent = html`<div part="skeleton" aria-hidden="true">
        ${skeleton}
      </div>`;
    else if (hasBodyContent) {
      const columns = Math.min(6, Math.floor(Number(this.bodyColumns)) || 1);
      const columned = columns > 1 && !clampOn(bLines) && bLines === 0;
      const gap = cssLength(this.columnGap);
      const textStyle = [
        clampOn(bLines) && `--_lines:${bLines}`,
        columned && `--_cols:${columns}`,
        columned && gap && `--_col-gap:${gap}`,
      ]
        .filter(Boolean)
        .join(';');
      bodyContent = html`<div
          class=${clampOn(bLines) ? 'text clamp' : 'text'}
          style=${ifDefined(textStyle || undefined)}
          ?data-columns=${columned}
          title=${ifDefined(
            this.clampTitle && clampOn(bLines) ? this.bodyText() : undefined,
          )}
        >
          <slot name="body"></slot>${
            has('body') ? nothing : html`<slot></slot>`
          }${has('body') || has('default') ? nothing : this.body}
        </div>
        ${clampInBody ? clampToggle(`${this.uid}-body`) : nothing}`;
    } else bodyContent = html``;

    const body =
      loading || hasBodyContent
        ? html`<div
            class="region"
            part="body"
            id=${`${this.uid}-body`}
            ?hidden=${!loading && !bodyOpen && !this.closing}
            ?data-divider=${dividers.has('body')}
            ?data-scroll=${scrollable && !loading}
            data-valign=${ifDefined(valign ?? undefined)}
            style=${ifDefined(
              [
                scrollable && maxBody && `--_max-body:${maxBody}`,
                valign && `--_valign:${FLEX_ALIGN[valign]}`,
              ]
                .filter(Boolean)
                .join(';') || undefined,
            )}
            tabindex=${ifDefined(
              scrollable && !loading && this.scrollOverflow
                ? '0'
                : this.focusOnExpand && this.collapsible
                  ? '-1'
                  : undefined,
            )}
            role=${ifDefined(
              scrollable && !loading && this.scrollOverflow
                ? 'region'
                : undefined,
            )}
            aria-label=${ifDefined(
              scrollable && !loading && this.scrollOverflow && !labelledBy
                ? this.label || this.i18n.message('cardBodyScroll')
                : undefined,
            )}
            aria-labelledby=${ifDefined(
              scrollable && !loading && this.scrollOverflow && labelledBy
                ? labelledBy
                : undefined,
            )}
          >
            ${bodyContent}
          </div>`
        : nothing;

    const emptyState = isEmpty
      ? html`<div class="region" ?data-divider=${dividers.has('body')}>
          <div part="empty"><slot name="empty">${this.empty}</slot></div>
        </div>`
      : nothing;

    const footer =
      !loading && hasFooterContent
        ? this.region(
            'footer',
            dividers,
            html`<slot name="footer"></slot
              >${has('footer') ? nothing : this.footer}${
                metaInFooter
                  ? html`<div part="meta">${this.meta}</div>`
                  : nothing
              }`,
          )
        : nothing;

    const actions =
      !loading && hasActions
        ? this.region(
            'actions',
            dividers,
            html`${declared ? this.actions.renderRegion() : nothing}
              <div class="slotted" ?inert=${this.busy || this.actionsDisabled}>
                <slot name="actions"></slot>
              </div>`,
          )
        : nothing;

    const visibleLabel =
      this.labelVisible && this.label
        ? html`<div part="label" id=${`${this.uid}-label`}>${this.label}</div>`
        : nothing;
    const content = html`<div class="content" part="content">
      ${visibleLabel}${header}${this.renderFormatted()}${isEmpty ? nothing : body}
      <div role="status">${emptyState}</div>
      ${this.renderValidation()}${footer}${actions}
    </div>`;
    const mediaFirst =
      effectivePosition === 'top' || effectivePosition === 'start';
    // Without media the overlay sits on the card surface instead.
    const surfaceOverlay = mediaTemplate === nothing ? overlay : nothing;

    return html`<article
        part="base container"
        data-density=${this.effectiveDensity}
        ?data-unstyled=${this.unstyled}
        data-media=${effectivePosition}
        data-variant=${variant}
        data-elevation=${resting}
        data-hover-elevation=${ifDefined(hoverLevel)}
        data-focus-elevation=${ifDefined(focusLevel)}
        data-light=${enumOr(this.lightDirection, LIGHTS, 'top')}
        data-surface=${this.surface === 'glass' ? 'glass' : 'solid'}
        ?data-gradient=${this.gradient}
        ?data-selected=${this.selected || this.checked}
        data-accent=${ifDefined(accentTone || undefined)}
        data-accent-position=${enumOr(this.accentPosition, ACCENT_POSITIONS, 'start')}
        lang=${this.i18n.locale}
        data-action-order=${ifDefined(declared ? resolveActionOrder(this.actionOrder, this.i18n.locale) : undefined)}
        data-read-only=${ifDefined(this.readOnly ? '' : undefined)}
        style=${ifDefined(styles || undefined)}
        role=${ifDefined(hostRole ? 'none' : undefined)}
        aria-grabbed=${ifDefined(
          this.reorderable ? String(this.dragging) : undefined,
        )}
        aria-keyshortcuts=${ifDefined(
          this.reorderable
            ? 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight'
            : undefined,
        )}
        ?data-pending=${this.pending}
        ?data-busy=${this.busy}
        data-result=${ifDefined(this.actionResult?.status)}
        aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
        ?data-nested=${this.nested}
        aria-label=${ifDefined(name)}
        aria-labelledby=${ifDefined(labelledBy)}
        aria-describedby=${ifDefined(
          hasBodyContent && !loading ? `${this.uid}-body` : undefined,
        )}
        aria-busy=${loading || this.pending ? 'true' : 'false'}
      >
        ${mediaFirst ? mediaTemplate : nothing}${content}${
          mediaFirst ? nothing : mediaTemplate
        }${surfaceOverlay}${
          this.pending
            ? html`<div part="spinner" aria-hidden="true"></div>`
            : nothing
        }
      </article>
      ${
        this.dropEdge
          ? html`<div
              part="drop-indicator"
              data-edge=${this.dropEdge}
              data-axis=${this.orientation === 'horizontal' ? 'horizontal' : 'vertical'}
            ></div>`
          : nothing
      }
      ${this.actions.renderPopup()}
      ${
        this.menu
          ? html`<div
              part="context-menu"
              role="menu"
              aria-label=${this.i18n.message('cardContextMenu')}
              style=${`inset-inline-start:${this.menu.left}px;inset-block-start:${this.menu.top}px`}
              @keydown=${(event: KeyboardEvent) => this.onMenuKey(event)}
              @click=${(event: MouseEvent) => this.onMenuClick(event)}
            >
              ${this.contextActions.map(
                (action) =>
                  html`<button
                    type="button"
                    part="context-item"
                    role="menuitem"
                    data-action=${action.id}
                    ?disabled=${action.disabled}
                  >
                    ${action.label}
                  </button>`,
              )}
              <slot name="context-menu"></slot>
            </div>`
          : nothing
      }
      <span
        class="sr-only"
        role=${this.politeness === 'assertive' ? 'alert' : 'status'}
        aria-live=${enumOr(this.politeness, POLITENESS, 'polite')}
        >${
          loading || this.pending
            ? this.i18n.message('cardLoading')
            : this.announcement
        }</span
      >`;
  }
}

defineWarElement('card', WarCard);
