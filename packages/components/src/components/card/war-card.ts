// ssr-expanded: layout shift during hydration stays under 0.1 CLS.
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { CARD_PROPERTIES } from './card-properties.js';
import { updateSingleListener } from './card-static-listener.js';
import { CardPrintMediaBase } from './card-base-print-media.js';

export type * from './card-public-types.js';

/**
 * Card with header, media, body, footer and actions regions.
 * @tag war-card
 * @attr {string} heading - Short heading; the accessible name of the card when `label` is absent.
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
 * @attr {boolean} lazy-content - Defers the body (and `data-lazy-src` media) until the card is expanded or near the viewport.
 * @attr {boolean} release-content - With `lazyContent`: collapsing a card that is off-screen releases the deferred content again.
 * @attr {boolean} animate-expand - Animates the body height on expand and collapse (off by default; never with reduced motion or `deterministic`).
 * @attr {boolean} observe-size - Fires `war-size-change` when the size of the card changes.
 * @attr {string} fallback-text - Message shown instead of content that failed; the built-in text when empty.
 * @attr {boolean} collect-metrics - Reports timings of this card through `metricsHandler` and `war-metrics`.
 * @attr {boolean} deterministic - Snapshot mode: no animations, sequential ids, frozen time.
 * @attr {string} data-testid - Stable test id, reflected as `data-testid`; internal parts get `<id>-<part>`.
 * @attr {boolean} expanded - Open state of a collapsible card.
 * @attr {boolean} default-expanded - Initial `expanded` of an uncontrolled card; read once on the first render.
 * @attr {boolean} ssr-expanded - `expanded` state of the server markup, adopted by the first client render.
 * @attr {string} validation-for - Ids of the form or controls whose validation messages the card shows.
 * @attr {boolean} hide-when-valid - Hides the card while it has no validation messages.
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
 * @attr {boolean} focus-on-expand - Moves focus into the body when the user expands the card.
 * @attr {boolean} restore-focus - Returns focus to the expand control when the user collapses the card (default true).
 * @attr {boolean} announce-changes - Announces expansion and named selection changes.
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
export class WarCard extends CardPrintMediaBase {
  static override properties = CARD_PROPERTIES;
  static override features = defineFeatures({
    unstyled: {
      props: { unstyled: false },
      load: () => import('./features/unstyled.js'),
    },
    actions: {
      props: {
        primaryAction: undefined,
        secondaryActions: [],
        actionResult: undefined,
      },
      load: () => import('./features/actions.js'),
    },
  });
  /** Convenience for a single listener: setting it replaces the previous one set here and adds the new one; `undefined` removes it. */
  static get onError():
    | ((error: unknown, info: { source: string; count: number }) => void)
    | undefined {
    return WarCard.singleListener;
  }
  static set onError(listener: ((error: unknown, info: { source: string; count: number }) => void) | undefined) { WarCard.singleListener = updateSingleListener(WarCard.errorListeners, WarCard.singleListener, listener); }
  /** Cards that may expand at the same time; the rest wait in `expandQueue`. 0 turns the limit off (default). */
  static get maxConcurrentExpand(): number { return WarCard.scheduling.limit; }
  static set maxConcurrentExpand(value: number) { WarCard.scheduling.limit = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0; }
}

defineWarElement('card', WarCard);
