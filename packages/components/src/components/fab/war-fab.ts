import type { PropertyDeclarations } from 'lit';
import { type WarFabDiagnostics, type WarFabContext, type WarFabAnnounceLevel, type WarFabTheme, type WarFabDensity, type WarFabMotion, type WarFabTextAlternative, type WarFabKey, type WarFabState } from './fab-types.js';
import { FAB_OVERLAY_STYLES } from './fab-styles-overlays.js';
import { type WarFabActionHandler, type WarFabPermissionCheck } from './fab-actions-controller.js';
import { type WarFabMessages } from './fab-messages.js';
import { type WarFabClock } from './fab-platform.js';
import { defineFeatures } from '../../base/features.js';
import { type CSSResultGroup} from 'lit';
import { WarElement } from '../../base/war-element.js';
import { FAB_CORE_STYLES } from './fab-base-styles.js';
import { FAB_LAYOUT_STYLES } from './fab-styles-layout.js';
import { dialStyles } from './fab-dial-styles.js';
import { placementStyles } from './fab-placement-styles.js';
import { fabThemeStyles } from './fab-theme.js';
import { getFabHost } from './fab-host.js';
import { closeTimers } from './fab-tooltip.js';
import { defineWarElement } from '../../base/registration.js';
import { FabContentPropertiesBase } from './fab-base-content-properties.js';
import { FabBehaviorPropertiesBase } from './fab-base-behavior-properties.js';
import { FabLayoutPropertiesBase } from './fab-base-layout-properties.js';


export type { WarFabSize, WarFabColor, WarFabTooltipPlacement, WarFabDiagnostics, WarFabOpenReason, WarFabContext, WarFabAnnounceLevel, WarFabTheme, WarFabDensity, WarFabMotion, WarFabTextAlternative, WarFabKey, WarFabState, WarFabOpenChangeDetail, WarFabActionDetail, WarFabClickDetail, WarFabVisibilityChangeDetail, WarFabCollapseChangeDetail, WarFabAvoidChangeDetail, WarFabMoveDetail } from './fab-types.js';

export { parseBadge } from './fab-badge.js';

export type {
  WarFabMode,
  WarFabPosition,
  WarFabResponsiveRule,
  WarFabSnap,
} from './fab-placement.js';

export type { WarFabVisibilityReason } from './fab-placement-controller.js';

export type {
  WarFabActionContext,
  WarFabActionHandler,
  WarFabPermissionCheck,
  WarFabPermissionResult,
  WarFabPermissionState,
} from './fab-actions-controller.js';

export type { WarFabMessages, WarFabPluralForms } from './fab-messages.js';

export type { WarFabClock } from './fab-platform.js';

export type {
  WarFabAction,
  WarFabDialDirection,
  WarFabDialLayout,
  WarFabDialTrigger,
  WarFabLabelMode,
} from './fab-dial.js';


/**
 * Floating action button: the primary action of a screen. Renders a native
 * `<button>` (or `<a>` when `href` is set).
 * @tag war-fab
 * @attr {string} icon - Text glyph shown in the `icon` slot fallback (decorative).
 * @attr {string} label - Accessible name; required for an icon-only FAB. Shown as text when `extended`.
 * @attr {boolean} extended - Show the label next to the icon (pill). Removing it collapses the label; the accessible name stays.
 * @attr {WarFabSize} size - `sm` (mini) | `md` | `lg`. Invalid values fall back to `md`.
 * @attr {number} size-px - Custom diameter in pixels (24 to 160); overrides `size`. Touch targets stay at least 44px.
 * @attr {WarShape} shape - `circle | rounded | square | pill`. Invalid values fall back to `circle`. An extended circle renders as a pill.
 * @attr {WarFabColor} color - `primary | secondary | surface | tonal`. Invalid values fall back to `primary`. `tone` and `appearance` win when set.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - Fill treatment: `filled | outlined | soft`. Invalid values are ignored.
 * @attr {number} elevation - Resting shadow level 0 to 3 (default 2). Hover raises one level, press lowers one.
 * @attr {boolean} loading - Replaces the icon with a spinner and blocks activation; size stays stable.
 * @attr {string} badge - `dot` or a positive integer shown as a count. Decorative: never part of the accessible name.
 * @attr {number} badge-max - Largest count shown before `99+`-style truncation (1 to 999, default 99).
 * @attr {string} badge-label - Text read as the description of the badge.
 * @attr {number} progress - Ring progress 0 to 100. Invalid values hide the ring.
 * @attr {boolean} indeterminate - Ring of unknown progress.
 * @attr {string} tooltip - Tooltip text. Icon-only FABs default to `label`.
 * @attr {number} tooltip-delay - Hover delay in milliseconds (0 to 5000, default 500).
 * @attr {WarFabTooltipPlacement} tooltip-placement - `top | bottom | start | end`. Invalid values fall back to `top`.
 * @attr {string} active-icon - Text glyph shown instead of `icon` while `active`.
 * @attr {boolean} active - Active state; morphs the icon (for example plus to close).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {boolean} open - Speed dial expanded. Reflected; setting it never fires `war-open-change`.
 * @attr {boolean} controlled - The host owns `open`: user intents only fire `war-open-change` and never change it.
 * @attr {string} dial-direction - `up | down | left | right | start | end | auto`. Invalid values fall back to `up`; `auto` picks `up` or `down` by free space.
 * @attr {string} trigger - Space-separated `click | hover | focus` openers (default `click`; click always toggles).
 * @attr {string} show-labels - Action labels: `always` (default), `hover` or `none`/`false`.
 * @attr {number} stagger - Delay in milliseconds between consecutive actions while opening (0 to 500, default 40). Ignored under reduced motion.
 * @attr {boolean} backdrop - Dim the page while the dial is open; clicking it closes the dial.
 * @attr {boolean} menu - Expose the dial as a `menu` of `menuitem`s with arrow keys, typeahead and shortcuts.
 * @attr {string} layout - `linear` (default) or `radial`.
 * @attr {number} angle - Radial centre angle in degrees (0 = up, clockwise); defaults to the direction.
 * @attr {number} arc - Radial span in degrees (1 to 360, default 90; 360 is a full circle).
 * @attr {number} radius - Radial radius in pixels (24 to 240); defaults to a value that keeps actions apart.
 * @attr {boolean} close-on-select - Close after an action (default true; `close-on-select="false"` keeps it open). An action's own `closeOnSelect` wins.
 * @attr {string} href - Render a link instead of a button.
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @attr {WarFabPosition} position - Places the FAB: `top-start | top | top-end | start | end | bottom-start | bottom | bottom-end`. Without it the FAB stays in the page flow. `start`/`end` follow the writing direction.
 * @attr {string} offset - Distance from the edges in px: one number, or `x y` (default 16).
 * @attr {WarFabMode} mode - `fixed` (to the viewport, default) or `anchored` (inside the nearest positioned ancestor).
 * @attr {boolean} hide-on-scroll - Slide away while scrolling down and return on scroll up or at the top. Never hides while focused or on short pages.
 * @attr {number} scroll-threshold - Scroll travel in px before the direction counts (default 10).
 * @attr {string} scroll-target - Selector of a scrolling container to watch instead of the page.
 * @attr {boolean} collapse-on-scroll - Collapse an `extended` label while scrolling and expand it when idle.
 * @attr {number} collapse-delay - Idle time in ms before expanding again (0 to 5000, default 300).
 * @attr {string} avoid - `auto` (footers and `[data-war-avoid]`) or a selector list; bottom positions lift above matching elements.
 * @attr {string} group - Name of a stack: FABs of the same group and position stack instead of overlapping.
 * @attr {number} priority - Stacking priority inside a group; higher sits closest to the corner (default 0).
 * @attr {number} group-gap - Space in px between stacked FABs (default 12).
 * @attr {string} show-in - Rules as data: route patterns (`/docs/**`, `*` one segment, `:id`), section selectors (`#hero`) or `!` exclusions.
 * @attr {string} route - Current route used by `show-in` instead of `location.pathname` (for routers).
 * @attr {string} responsive - JSON list of rules `{minWidth, maxWidth, position, offset, size, extended, hidden}`; later matches win.
 * @attr {boolean} movable - Let users drag the FAB (snapping per `snap`); `Alt`+arrows move it from the keyboard.
 * @attr {string} snap - Where a dragged FAB settles: `edge` (default), `corner` or `none`.
 * @attr {string} persist-key - Remember a dragged position in `localStorage` under this key (letters, digits, `.:_-`).
 * @attr {number} z-index - Layer of a positioned FAB; defaults to `--war-z-fab` (900), below modal layers.
 * @attr {boolean} safe-area - Honour device safe areas and lift above the on-screen keyboard (default true; `safe-area="false"` disables).
 * @attr {string} print-hidden - `all` (default: hide when printing and when embedded in a frame), `print` or `false`.
 * @attr {string} opens - Id of a dialog, popover or panel to open on activation; focus returns when it closes.
 * @attr {string} confirm - Question asked before the activation runs (actions may set their own `confirm`).
 * @attr {number} undo - Milliseconds an Undo button stays after a successful activation.
 * @attr {number} action-timeout - Milliseconds before a pending `actionHandler` fails.
 * @attr {string} shortcut - Page shortcut such as `Mod+Shift+N`; ignored while typing.
 * @attr {boolean} long-press - A click runs the primary action and holding opens the dial.
 * @attr {string} context - Name of the current entry of `contexts`.
 * @attr {string} permission - Permission asked to `checkPermission`; denied FABs explain why or hide.
 * @attr {string} announce-level - Screen-reader verbosity: `off | polite | verbose`.
 * @attr {string} text-alternative - `describe()` as text: `none | hidden | visible`.
 * @attr {string} aria-label - Overrides the accessible name.
 * @attr {string} aria-labelledby - Ids whose text names the FAB.
 * @attr {string} aria-describedby - Ids whose text describes the FAB.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus (default true).
 * @attr {string} motion - `auto | reduce | full`.
 * @attr {string} touch-targets - `large` raises targets and spacing.
 * @attr {string} theme - `auto | light | dark | high-contrast`.
 * @attr {string} density - `compact | comfortable | spacious`; inherited from `data-war-density`.
 * @attr {string} palette - `okabe-ito | blues | orange-blue | brand` colours for the actions.
 * @attr {number} font-scale - Label and tooltip font multiplier (0.75 to 2).
 * @fires {CustomEvent<{ id: string, label: string, source: string }>} war-action-success - The activation finished.
 * @fires {CustomEvent<{ id: string, label: string, source: string, kind: string }>} war-action-error - `actionHandler` failed or timed out.
 * @fires {CustomEvent<{ id: string, label: string, source: string }>} war-confirmed - The confirmation was accepted.
 * @fires {CustomEvent<{ id: string, label: string, source: string }>} war-cancel - The confirmation was dismissed.
 * @fires {CustomEvent<{ id: string, label: string, source: string }>} war-undo - Undo was chosen.
 * @fires {CustomEvent<{ id: string, label: string, source: string }>} war-commit - The undo window ended.
 * @fires {CustomEvent<{ id: string }>} war-target-missing - `opens` matched no element.
 * @fires {CustomEvent<{ context: string }>} war-context-change - The current context changed.
 * @fires {CustomEvent<{ type: string, id: string, timestamp: number }>} war-interaction - Plain usage record for the host; the library sends nothing.
 * @fires {CustomEvent<{ summary: string }>} war-change-summary - Words describing what changed since the last render.
 * @csspart confirm - Confirmation panel.
 * @csspart undo - Undo button.
 * @csspart text-alternative - Visible text alternative.
 * @attr {string} numbering-system - Digits used for numbers, for example `arab` or `deva`.
 * @attr {string} currency - ISO currency code: the badge shows the value as money.
 * @attr {string} unit - Intl unit such as `kilobyte`: the badge shows the value with it.
 * @attr {string} timestamp - ISO date described next to the FAB (for example last sync).
 * @attr {string} time-zone - Time zone of `timestamp`.
 * @attr {string} calendar - Calendar of `timestamp`, for example `islamic` or `buddhist`.
 * @attr {boolean} sort-actions - Order actions by label with the locale collator.
 * @attr {boolean} pseudo-locale - Test locale: accented, longer, right to left.
 * @attr {string} writing-mode - `vertical-rl | vertical-lr` for the extended label.
 * @attr {number} max-actions - Extra actions move into a "More" group.
 * @attr {boolean} lazy-parts - Create the dial only when it is first opened.
 * @attr {number} collapse-below - Hide the extended label while the container is narrower (px).
 * @attr {string} test-id - `data-testid` of the button; actions get `<id>-<action id>`.
 * @fires {CustomEvent<{ locale: string }>} war-locale-change - The language in use changed.
 * @fires {CustomEvent<{ error: unknown, source: string }>} war-error - An adapter or loader failed.
 * @slot tooltip - Rich tooltip content.
 * @slot label - Custom visible label; the accessible name stays `label`.
 * @slot - Custom content (avatar, image) that replaces the icon.
 * @slot icon - Icon markup; falls back to the `icon` attribute.
 * @slot active-icon - Icon markup shown while `active`; falls back to `active-icon`.
 * @fires {CustomEvent<{ href: string | undefined }>} war-click - Cancelable event before activation.
 * @fires {CustomEvent<{ open: boolean, reason: 'click' | 'hover' | 'focus' | 'blur' | 'keyboard' | 'escape' | 'select' | 'backdrop' | 'outside' }>} war-open-change - Cancelable request to open or close the dial.
 * @fires {CustomEvent<{ id: string, label: string, action: Record<string, unknown> }>} war-action - Cancelable event when an enabled action is chosen; cancelling keeps the dial open.
 * @fires {CustomEvent<{ visible: boolean, reason: 'scroll' | 'route' | 'responsive' | 'embedded' }>} war-visibility-change - The FAB was hidden or shown by scroll, route, responsive or embedded rules.
 * @fires {CustomEvent<{ collapsed: boolean }>} war-collapse-change - The extended label collapsed or expanded on scroll.
 * @fires {CustomEvent<{ inset: number }>} war-avoid-change - The offset used to clear obstacles changed.
 * @fires {CustomEvent<{ x: number, y: number, reason: 'drag' | 'keyboard' }>} war-move - The FAB was dragged or moved by keyboard.
 * @csspart base - Native control.
 * @csspart icon - Icon wrapper.
 * @csspart active-icon - Active icon wrapper.
 * @csspart content - Custom content wrapper.
 * @csspart label - Visible label.
 * @csspart spinner - Loading indicator.
 * @csspart badge - Count or dot.
 * @csspart progress - Progress ring.
 * @csspart tooltip - Tooltip bubble.
 * @csspart backdrop - Page overlay while open.
 * @csspart actions - Action list (`sub-actions` is a nested group).
 * @csspart action - Action button.
 * @csspart action-label - Action label.
 * @csspart action-badge - Action count or dot.
 * @csspart action-tooltip - Action tooltip.
 * @cssprop --war-fab-background - Custom background.
 * @cssprop --war-fab-foreground - Custom foreground.
 * @cssprop --war-fab-border - Custom border colour.
 * @cssprop --war-fab-radius - Custom corner radius.
 * @cssprop --war-fab-size - Diameter (set by `size` and `size-px`).
 * @cssprop --war-fab-label-max-inline-size - Longest label before it is clipped with an ellipsis.
 * @cssprop --war-fab-backdrop - Backdrop colour.
 * @cssprop --war-fab-z-index - Stacking order while open (default 1000).
 * @cssprop --war-fab-offset-x - Inline distance from the edge (default 16px; `offset` wins).
 * @cssprop --war-fab-offset-y - Block distance from the edge (default 16px; `offset` wins).
 * @cssprop --war-z-fab - Layer token of a positioned FAB (default 900).
 * @cssprop --war-safe-area-inset-top - Safe area override (also right, bottom, left); defaults to `env(safe-area-inset-*)`.
 * @cssprop --war-fab-action-size - Action button diameter (default 44px).
 * @cssprop --war-fab-action-gap - Space between actions.
 * @cssprop --war-fab-action-background - Action background.
 * @cssprop --war-fab-action-foreground - Action foreground.
 * @cssprop --war-fab-action-label-max-inline-size - Longest action label before clipping.
 */
export class WarFab extends FabContentPropertiesBase {
  static override properties: PropertyDeclarations = {
    ...FabContentPropertiesBase.properties,
    ...FabBehaviorPropertiesBase.properties,
    ...FabLayoutPropertiesBase.properties,
  };

  /** Loaded when one of their properties is set; `fab/full` loads all. */
  static override features = defineFeatures({
    placement: {
      props: {
        position: undefined,
        mode: 'fixed',
        snap: 'edge',
        hideOnScroll: false,
        collapseOnScroll: false,
        collapseDelay: 300,
        scrollTarget: undefined,
        scrollThreshold: 10,
        avoid: undefined,
        showIn: undefined,
        route: undefined,
        responsive: undefined,
        movable: false,
        safeArea: true,
        printHidden: undefined,
        group: undefined,
        groupGap: 12,
        persistKey: undefined,
        priority: 0,
        zIndex: undefined,
        offset: undefined,
      },
      load: () => import('./features/placement.js'),
    },
  });

  static development = false;

  static override styles: CSSResultGroup = [
    WarElement.styles,
    FAB_CORE_STYLES,
    FAB_LAYOUT_STYLES,
    dialStyles,
    placementStyles,
    ...fabThemeStyles,
    FAB_OVERLAY_STYLES,
  ];
  constructor() {
    super();
    try {
      getFabHost(this).internals = this.attachInternals?.();
    } catch {
      getFabHost(this).internals = undefined;
    }
    this.disposables.add(() => closeTimers(getFabHost(this)));
    this.addEventListener('keydown', getFabHost(this).handleHostKeydown);
    this.addEventListener('pointerenter', getFabHost(this).handleHostEnter);
    this.addEventListener('pointerleave', getFabHost(this).handleHostLeave);
    this.addEventListener('focusin', getFabHost(this).handleHostFocusIn);
    this.addEventListener('focusout', getFabHost(this).handleHostFocusOut);
    this.addEventListener('pointerdown', () => (getFabHost(this).isKeyIntent = false));
  }

}


defineWarElement('fab', WarFab);
