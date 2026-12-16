import {
  css,
  html,
  nothing,
  svg,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  inheritedCopyDensity,
  resolveCopyTheme,
} from '../copy-button/copy-theming.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
  type WarSize,
} from '../../base/variants.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  DIAL_DIRECTIONS,
  DIAL_LAYOUTS,
  directionAngle,
  normalizeActions,
  parseLabelMode,
  parseTriggers,
  radialOffsets,
  resolveDirection,
  typeaheadIndex,
  type PhysicalDirection,
  type WarFabAction,
  type WarFabActionItem,
} from './fab-dial.js';
import { dialStyles } from './fab-dial-styles.js';
import { placementStyles } from './fab-placement-styles.js';
import type { FabPlacement } from './fab-placement-controller.js';
import type * as Placement from './features/placement.js';
import type { FabEffective } from './fab-placement.js';
import {
  FAB_MODES,
  FAB_POSITIONS,
  FAB_SNAPS,
  parseResponsive,
} from './fab-placement.js';
import {
  FabActions,
  type WarFabActionHandler,
  type WarFabPermissionCheck,
} from './fab-actions-controller.js';
import { cssom } from './fab-cssom.js';
import {
  fabPseudoLocalize,
  fabSystemClock,
  normalizeFabDigits,
  type WarFabClock,
} from './fab-platform.js';
import { formatFabMessage, type WarFabMessages } from './fab-messages.js';
import {
  FAB_DENSITIES,
  FAB_THEMES,
  fabPaletteColor,
  fabThemeStyles,
} from './fab-theme.js';
import { defineFeatures } from '../../base/features.js';

const FAB_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];
const FAB_COLORS = ['primary', 'secondary', 'surface', 'tonal'] as const;
const TOOLTIP_PLACEMENTS = ['top', 'bottom', 'start', 'end'] as const;
const MAX_ELEVATION = 3;
const DEFAULT_ELEVATION = 2;
const MIN_SIZE_PX = 24;
const MAX_SIZE_PX = 160;
const MAX_TOOLTIP_DELAY_MS = 5000;
const DEFAULT_TOOLTIP_DELAY_MS = 500;
const LONG_PRESS_MS = 500;
const LONG_PRESS_VISIBLE_MS = 2000;
const DEFAULT_BADGE_MAX = 99;
const DEFAULT_STAGGER_MS = 40;
const MAX_STAGGER_MS = 500;
const TYPEAHEAD_RESET_MS = 500;
const MOVE_SHORTCUTS = 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight';
const ARROWS: Record<PhysicalDirection, string> = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};
const OPPOSITE: Record<PhysicalDirection, PhysicalDirection> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export type WarFabSize = (typeof FAB_SIZES)[number];
export type WarFabColor = (typeof FAB_COLORS)[number];
export type WarFabTooltipPlacement = (typeof TOOLTIP_PLACEMENTS)[number];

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

/** One line of the local diagnostics report. */
export interface WarFabDiagnostics {
  renders: number;
  lastRenderMs: number;
  warnings: string[];
}

export type {
  WarFabAction,
  WarFabDialDirection,
  WarFabDialLayout,
  WarFabDialTrigger,
  WarFabLabelMode,
} from './fab-dial.js';

/** Why the open state changed or was requested. */
export type WarFabOpenReason =
  | 'click'
  | 'hover'
  | 'focus'
  | 'blur'
  | 'keyboard'
  | 'escape'
  | 'select'
  | 'backdrop'
  | 'outside'
  | 'long-press';

/** What one screen context replaces while it is current. */
export interface WarFabContext {
  label?: string;
  icon?: string;
  actions?: readonly object[];
}

export type WarFabAnnounceLevel = 'off' | 'polite' | 'verbose';
export type WarFabTheme = (typeof FAB_THEMES)[number];
export type WarFabDensity = (typeof FAB_DENSITIES)[number];
export type WarFabMotion = 'auto' | 'reduce' | 'full';
export type WarFabTextAlternative = 'none' | 'hidden' | 'visible';

/** One key the FAB responds to. */
export interface WarFabKey {
  keys: string;
  action: string;
}

/** A plain snapshot of the FAB for tests and diagnostics. */
export interface WarFabState {
  label: string;
  open: boolean;
  disabled: boolean;
  busy: boolean;
  error: boolean;
  permission: 'allowed' | 'denied' | 'pending';
  context: string;
  actions: string[];
}

/** Detail of the cancelable `war-open-change` event: the requested open state. */
export interface WarFabOpenChangeDetail {
  open: boolean;
  reason: WarFabOpenReason;
}

/** Detail of the cancelable `war-action` event. */
export interface WarFabActionDetail {
  id: string;
  label: string;
  /** The action object exactly as passed in `actions`. */
  action: WarFabAction;
}

/** Detail of the cancelable `war-click` event. */
export interface WarFabClickDetail {
  href: string | undefined;
}

/** Detail of `war-visibility-change`: the FAB was hidden or shown by a placement rule. */
export interface WarFabVisibilityChangeDetail {
  visible: boolean;
  reason: 'scroll' | 'route' | 'responsive' | 'embedded';
}

/** Detail of `war-collapse-change`: the extended label collapsed or expanded while scrolling. */
export interface WarFabCollapseChangeDetail {
  collapsed: boolean;
}

/** Detail of `war-avoid-change`: extra bottom offset (px) applied to clear footers and bars. */
export interface WarFabAvoidChangeDetail {
  inset: number;
}

/** Detail of `war-move`: the FAB was dragged or moved with the keyboard (px from the area's top-left). */
export interface WarFabMoveDetail {
  x: number;
  y: number;
  reason: 'drag' | 'keyboard';
}

/** Parses the `badge` attribute: `dot`, or a positive integer shown as a count (`99+` above `max`). */
export function parseBadge(
  value: unknown,
  max: number = DEFAULT_BADGE_MAX,
): { kind: 'dot' } | { kind: 'count'; text: string } | undefined {
  if (typeof value !== 'string') return undefined;
  const text = normalizeFabDigits(value.trim());
  if (text === 'dot') return { kind: 'dot' };
  if (!/^\d{1,9}$/.test(text)) return undefined;
  const count = Number(text);
  if (count <= 0) return undefined;
  return { kind: 'count', text: count > max ? `${max}+` : String(count) };
}

let nextId = 0;

interface Snapshot {
  label: string;
  badge: string;
  progress: number | undefined;
  actions: string[];
}

const NO_PLACEMENT: FabEffective = {
  position: undefined,
  offset: { x: 16, y: 16 },
  size: undefined,
  extended: undefined,
  hidden: false,
};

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
export class WarFab extends WarElement {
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
  static override properties = {
    icon: { reflect: true },
    label: { reflect: true },
    extended: { type: Boolean, reflect: true },
    size: { reflect: true },
    sizePx: { type: Number, attribute: 'size-px' },
    shape: { reflect: true },
    color: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    elevation: { type: Number },
    loading: { type: Boolean, reflect: true },
    badge: { reflect: true },
    badgeMax: { type: Number, attribute: 'badge-max' },
    badgeLabel: { attribute: 'badge-label' },
    progress: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null || value.trim() === '' ? undefined : Number(value),
      },
    },
    indeterminate: { type: Boolean, reflect: true },
    tooltip: {},
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    tooltipPlacement: { attribute: 'tooltip-placement' },
    activeIcon: { attribute: 'active-icon' },
    active: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    open: { type: Boolean, reflect: true },
    controlled: { type: Boolean, reflect: true },
    actions: { attribute: false },
    dialDirection: { attribute: 'dial-direction', reflect: true },
    trigger: {},
    showLabels: { attribute: 'show-labels' },
    stagger: { type: Number },
    backdrop: { type: Boolean, reflect: true },
    menu: { type: Boolean, reflect: true },
    layout: { reflect: true },
    angle: { type: Number },
    arc: { type: Number },
    radius: { type: Number },
    closeOnSelect: {
      attribute: 'close-on-select',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    position: {},
    offset: {},
    mode: {},
    hideOnScroll: { type: Boolean, attribute: 'hide-on-scroll' },
    scrollThreshold: { type: Number, attribute: 'scroll-threshold' },
    scrollTarget: { attribute: 'scroll-target' },
    collapseOnScroll: { type: Boolean, attribute: 'collapse-on-scroll' },
    collapseDelay: { type: Number, attribute: 'collapse-delay' },
    avoid: {},
    group: {},
    priority: { type: Number },
    groupGap: { type: Number, attribute: 'group-gap' },
    showIn: { attribute: 'show-in' },
    route: {},
    responsive: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : parseResponsive(value),
      },
    },
    movable: { type: Boolean },
    snap: {},
    persistKey: { attribute: 'persist-key' },
    zIndex: { type: Number, attribute: 'z-index' },
    safeArea: {
      attribute: 'safe-area',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    printHidden: { attribute: 'print-hidden' },
    opens: {},
    confirm: {},
    undo: { type: Number },
    actionTimeout: { type: Number, attribute: 'action-timeout' },
    actionHandler: { attribute: false },
    shortcut: {},
    longPress: { type: Boolean, attribute: 'long-press' },
    context: { reflect: true },
    contexts: { attribute: false },
    permission: {},
    checkPermission: { attribute: false },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    accessibleLabel: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
    describedByIds: { attribute: 'aria-describedby' },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', reflect: true },
    theme: {},
    density: {},
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    timestamp: {},
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    sortActions: { type: Boolean, attribute: 'sort-actions' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    adapter: { attribute: false },
    maxActions: { type: Number, attribute: 'max-actions' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    loadActions: { attribute: false },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    testId: { attribute: 'test-id' },
    clock: { attribute: false },
    announcement: { state: true },
    slotted: { state: true },
    tooltipOpen: { state: true },
    path: { state: true },
    autoDirection: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        --war-fab-fill: var(--war-color-primary);
        --war-fab-text: var(--war-color-on-primary);
        --war-fab-stroke: var(--war-color-primary);
        --war-fab-e0: var(--war-elevation-none, none);
        --war-fab-e1: var(
          --war-elevation-sm,
          0 1px 3px var(--war-color-border)
        );
        --war-fab-e2: var(
          --war-elevation-md,
          0 2px 8px var(--war-color-border)
        );
        --war-fab-e3: var(
          --war-elevation-lg,
          0 6px 16px var(--war-color-border)
        );
        --war-fab-gap: var(--war-space-xs);
        display: inline-block;
        position: relative;
      }
      :host([size='sm']) {
        --war-fab-size: 40px;
      }
      :host([size='lg']) {
        --war-fab-size: 96px;
      }
      :host([color='secondary']) {
        --war-fab-fill: var(--war-color-secondary);
        --war-fab-text: var(--war-color-on-secondary);
        --war-fab-stroke: var(--war-color-secondary);
      }
      :host([color='surface']) {
        --war-fab-fill: var(--war-color-surface);
        --war-fab-text: var(--war-color-primary);
        --war-fab-stroke: var(--war-color-border);
      }
      :host([color='tonal']) {
        --war-fab-fill: var(--war-color-primary-container);
        --war-fab-text: var(--war-color-on-primary-container);
        --war-fab-stroke: var(--war-color-primary-container);
      }
      ${toneStyles('fab')}
      [part='base'] {
        --war-fab-size-effective: var(--war-fab-size, 56px);
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-fab-gap);
        box-sizing: border-box;
        min-inline-size: var(--war-fab-size-effective);
        block-size: var(--war-fab-size-effective);
        max-inline-size: 100%;
        padding: 0;
        border: var(--war-border-width, 1px) solid
          var(--war-fab-border, var(--war-fab-stroke));
        border-radius: var(
          --war-fab-radius,
          var(--shape-radius, var(--war-radius-full, 50%))
        );
        background: var(--war-fab-background, var(--war-fab-fill));
        color: var(--war-fab-foreground, var(--war-fab-text));
        box-shadow: var(--war-fab-rest);
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: none;
        cursor: pointer;
        transition:
          box-shadow var(--war-duration-fast, 150ms) ease,
          transform var(--war-duration-fast, 150ms) ease;
      }
      /* Keeps a mini or custom small FAB at a 44px touch target. */
      [part='base']::after {
        content: '';
        position: absolute;
        inset: min(0px, calc((var(--war-fab-size-effective) - 44px) / 2));
      }
      [part='base'][data-extended] {
        padding-inline: var(--war-space-md, 16px);
      }
      :host([shape='rounded']) {
        --shape-radius: var(--war-radius-lg, 16px);
      }
      :host([shape='square']) {
        --shape-radius: var(--war-radius-sm, 4px);
      }
      :host([shape='pill']) {
        --shape-radius: 9999px;
      }
      :host([shape='circle']) [part='base'][data-extended] {
        --shape-radius: 9999px;
      }
      [part='base']:hover:not([aria-disabled='true']) {
        box-shadow: var(--war-fab-hover);
      }
      [part='base']:active:not([aria-disabled='true']) {
        box-shadow: var(--war-fab-press);
        transform: scale(0.97);
      }
      [part='base'][aria-disabled='true'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        border-color: transparent;
        box-shadow: none;
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
      }
      [part='icon'],
      [part='active-icon'],
      [part='content'] {
        display: inline-grid;
        place-items: center;
        line-height: 1;
        font-size: calc(var(--war-fab-size-effective) * 0.43);
      }
      [part='icon'],
      [part='active-icon'] {
        grid-area: 1 / 1;
        transition:
          opacity var(--war-duration-fast, 150ms) ease,
          rotate var(--war-duration-fast, 150ms) ease;
      }
      .stack {
        display: inline-grid;
        place-items: center;
      }
      [part='active-icon'] {
        opacity: 0;
        rotate: 90deg;
      }
      [data-morph][data-active] [part='icon'] {
        opacity: 0;
        rotate: -90deg;
      }
      [data-morph][data-active] [part='active-icon'] {
        opacity: 1;
        rotate: 0deg;
      }
      [data-active]:not([data-morph]) [part='icon'] {
        rotate: 45deg;
      }
      [part='content'] {
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        border-radius: inherit;
      }
      [part='content'] ::slotted(*) {
        max-inline-size: 100%;
        max-block-size: 100%;
        object-fit: cover;
      }
      [data-content] .stack {
        display: none;
      }
      /* Empty wrappers must not push the icon off centre. */
      [part='base']:not([data-content]) [part='content'] {
        display: none;
      }
      [part='label'][data-collapsed] {
        margin-inline-start: calc(-1 * var(--war-fab-gap));
      }
      [part='label'] {
        max-inline-size: var(--war-fab-label-max-inline-size, 16rem);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        transition:
          max-inline-size var(--war-duration-fast, 150ms) ease,
          opacity var(--war-duration-fast, 150ms) ease;
      }
      [part='label'][data-collapsed] {
        max-inline-size: 0;
        opacity: 0;
      }
      [data-loading] .stack,
      [data-loading] [part='content'],
      [data-loading] [part='label'] {
        visibility: hidden;
      }
      [part='spinner'] {
        position: absolute;
        inset: 0;
        margin: auto;
        inline-size: 40%;
        block-size: 40%;
        max-inline-size: 28px;
        max-block-size: 28px;
        border: 2px solid currentColor;
        border-inline-end-style: dotted;
        border-radius: 50%;
        animation: war-fab-spin var(--war-duration-slow, 600ms) linear infinite;
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: -4px;
        inset-inline-end: -4px;
        min-inline-size: 18px;
        block-size: 18px;
        padding-inline: 5px;
        border-radius: 9px;
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-size: 11px;
        font-weight: var(--war-font-weight-semibold);
        line-height: 18px;
        text-align: center;
        pointer-events: none;
      }
      [part='badge'][data-dot] {
        min-inline-size: 10px;
        inline-size: 10px;
        block-size: 10px;
        padding: 0;
        border-radius: 50%;
      }
      [part='progress'] {
        position: absolute;
        inset: -6px;
        inline-size: calc(100% + 12px);
        block-size: calc(100% + 12px);
        overflow: visible;
        pointer-events: none;
        fill: none;
        stroke-width: 2.5;
      }
      [part='progress'] .track {
        stroke: var(--war-color-border);
      }
      [part='progress'] .arc {
        stroke: var(--war-fab-fill);
        stroke-linecap: round;
        transform: rotate(-90deg);
        transform-origin: center;
        transition: stroke-dasharray var(--war-duration-fast, 150ms) ease;
      }
      [part='progress'][data-indeterminate] {
        animation: war-fab-spin 1.2s linear infinite;
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 1;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm, 4px);
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
        pointer-events: none;
      }
      [part='tooltip'][data-placement='top'],
      [part='tooltip'][data-placement='bottom'] {
        inset-inline: 0;
        margin-inline: auto;
      }
      [part='tooltip'][data-placement='top'] {
        inset-block-end: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='bottom'] {
        inset-block-start: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='start'],
      [part='tooltip'][data-placement='end'] {
        inset-block: 0;
        block-size: fit-content;
        margin-block: auto;
      }
      [part='tooltip'][data-placement='start'] {
        inset-inline-end: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='end'] {
        inset-inline-start: calc(100% + 8px);
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
        clip-path: inset(50%);
      }
      @keyframes war-fab-spin {
        to {
          transform: rotate(1turn);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'],
        :host(:not([motion='full'])) [part='icon'],
        :host(:not([motion='full'])) [part='active-icon'],
        :host(:not([motion='full'])) [part='label'],
        :host(:not([motion='full'])) [part='progress'] .arc {
          transition: none;
        }
        :host(:not([motion='full']))
          [part='base']:active:not([aria-disabled='true']) {
          transform: none;
        }
        :host(:not([motion='full'])) [part='spinner'],
        :host(:not([motion='full'])) [part='progress'][data-indeterminate] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
        }
        [part='base'][aria-disabled='true'] {
          border-color: GrayText;
          color: GrayText;
        }
        [part='badge'] {
          border: 1px solid ButtonText;
          background: Canvas;
          color: CanvasText;
        }
        [part='progress'] .arc {
          stroke: Highlight;
        }
        [part='progress'] .track {
          stroke: GrayText;
        }
      }
      @media print {
        [part='base'] {
          box-shadow: none;
        }
      }
    `,
    dialStyles,
    placementStyles,
    ...fabThemeStyles,
    css`
      :host([data-permission-hidden]) {
        display: none;
      }
      :host([motion='reduce']) * {
        transition: none !important;
        animation: none !important;
      }
      [part='tooltip'] {
        pointer-events: auto;
      }
      /* Bridges the gap so the pointer can move onto the tooltip. */
      [part='tooltip']::before {
        content: '';
        position: absolute;
        z-index: -1;
        inset: -10px;
      }
      [part='confirm'],
      [part='undo'],
      [part='text-alternative'] {
        position: absolute;
        z-index: 4;
        inset-inline-end: 0;
        inline-size: max-content;
        max-inline-size: 16rem;
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 4px);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
      }
      [part='confirm'],
      [part='undo'] {
        inset-block-end: calc(100% + 8px);
        padding: var(--war-space-sm, 8px);
      }
      [part='text-alternative'] {
        inset-block-start: calc(100% + 8px);
        padding: var(--war-space-xs, 4px);
      }
      [part='confirm'] button,
      [part='undo'] {
        font: inherit;
        cursor: pointer;
      }
      [part='confirm'] button {
        min-block-size: 32px;
        margin-inline-end: 6px;
      }
      :host([writing-mode^='vertical']) [part='base'][data-extended] {
        flex-direction: column;
        block-size: auto;
        min-block-size: var(--war-fab-size-effective);
        inline-size: var(--war-fab-size-effective);
        padding: var(--war-space-md, 16px) 0;
      }
      :host([writing-mode='vertical-rl']) [part='label'] {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) [part='label'] {
        writing-mode: vertical-lr;
      }
      :host([writing-mode^='vertical']) [part='label'] {
        max-inline-size: var(--war-fab-label-max-inline-size, 16rem);
        line-height: var(--war-fab-line-height, 1.6);
      }
      [part='base'][data-error] {
        outline: 3px solid var(--war-color-danger);
        outline-offset: 2px;
      }
    `,
  ];

  declare icon: string;
  declare label: string;
  declare extended: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare sizePx: number | undefined;
  declare shape: 'circle' | 'rounded' | 'square' | 'pill';
  declare color: 'primary' | 'secondary' | 'surface' | 'tonal';
  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;
  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;
  declare elevation: number;
  declare loading: boolean;
  declare badge: string | undefined;
  declare badgeMax: number;
  declare badgeLabel: string;
  declare progress: number | undefined;
  declare indeterminate: boolean;
  declare tooltip: string | undefined;
  declare tooltipDelay: number;
  declare tooltipPlacement: 'top' | 'bottom' | 'start' | 'end';
  declare activeIcon: string;
  declare active: boolean;
  declare disabled: boolean;
  declare softDisabled: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare open: boolean;
  declare controlled: boolean;
  declare actions: readonly object[] | undefined;
  declare dialDirection:
    'up' | 'down' | 'left' | 'right' | 'start' | 'end' | 'auto';
  declare trigger: string;
  declare showLabels: string;
  declare stagger: number;
  declare backdrop: boolean;
  declare menu: boolean;
  declare layout: 'linear' | 'radial';
  declare angle: number | undefined;
  declare arc: number;
  declare radius: number | undefined;
  declare closeOnSelect: boolean;
  declare position:
    | 'top-start'
    | 'top'
    | 'top-end'
    | 'start'
    | 'end'
    | 'bottom-start'
    | 'bottom'
    | 'bottom-end'
    | undefined;
  declare offset: string | number | undefined;
  declare mode: 'fixed' | 'anchored';
  declare hideOnScroll: boolean;
  declare scrollThreshold: number;
  declare scrollTarget: string | undefined;
  declare collapseOnScroll: boolean;
  declare collapseDelay: number;
  declare avoid: string | undefined;
  declare group: string | undefined;
  declare priority: number;
  declare groupGap: number;
  declare showIn: string | readonly string[] | undefined;
  declare route: string | undefined;
  declare responsive: readonly object[] | undefined;
  declare movable: boolean;
  declare snap: 'edge' | 'corner' | 'none';
  declare persistKey: string | undefined;
  declare zIndex: number | undefined;
  declare safeArea: boolean;
  declare printHidden: string | undefined;
  declare opens: string | undefined;
  declare confirm: string | undefined;
  declare undo: number | undefined;
  declare actionTimeout: number | undefined;
  declare actionHandler: WarFabActionHandler | undefined;
  declare shortcut: string | undefined;
  declare longPress: boolean;
  declare context: string | undefined;
  declare contexts: Readonly<Record<string, WarFabContext>> | undefined;
  declare permission: string | undefined;
  declare checkPermission: WarFabPermissionCheck | undefined;
  declare announceLevel: WarFabAnnounceLevel;
  declare textAlternative: WarFabTextAlternative | undefined;
  declare accessibleLabel: string | undefined;
  declare labelledBy: string | undefined;
  declare describedByIds: string | undefined;
  declare showOnFocus: boolean;
  declare motion: WarFabMotion | undefined;
  declare touchTargets: string | undefined;
  declare theme: WarFabTheme | undefined;
  declare density: WarFabDensity | undefined;
  declare palette: string | readonly string[] | undefined;
  declare fontScale: number | undefined;
  declare messages: Partial<WarFabMessages> | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare numberingSystem: string | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare timestamp: string | Date | undefined;
  declare timeZone: string | undefined;
  declare calendar: string | undefined;
  declare sortActions: boolean;
  declare pseudoLocale: boolean;
  declare writingMode: string | undefined;
  declare adapter: ((entry: unknown) => object) | undefined;
  declare maxActions: number | undefined;
  declare lazyParts: boolean;
  declare loadActions: (() => Promise<readonly object[]>) | undefined;
  declare collapseBelow: number | undefined;
  declare testId: string | undefined;
  declare clock: WarFabClock | undefined;
  declare private announcement: string;
  declare private slotted: ReadonlySet<string>;
  declare private tooltipOpen: boolean;
  declare private path: readonly string[];
  declare private autoDirection: 'up' | 'down';

  private readonly localize = new LocalizeController(this);
  /** Created once the placement feature has loaded. */
  private placement: FabPlacement | undefined;
  private readonly work = new FabActions(this);
  private live: LiveRegionController | undefined;
  private unwatchTheme: (() => void) | undefined;
  private internals: ElementInternals | undefined;
  private hovered = false;
  private focusedWithin = false;
  private longTimer: unknown;
  private seen: Snapshot | undefined;
  private summary = '';
  private spokenLocale: string | undefined;
  private loaded: readonly object[] | undefined;
  private loading_: 'idle' | 'pending' | 'failed' = 'idle';
  private loadRun = 0;
  private opened = false;
  private held = false;
  private narrow = false;
  private resizer: ResizeObserver | undefined;
  private renders = 0;
  private renderMs = 0;
  private renderStart = 0;
  private readonly events: { type: string; detail: unknown }[] = [];
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly uid = `war-fab-${++nextId}`;
  private showTimer: ReturnType<typeof setTimeout> | undefined;
  private pressTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;
  private swallowClick = false;
  private items: WarFabActionItem[] = [];
  private hintOpen = false;
  private keyIntent = false;
  private suppressFocusOpen = false;
  private pendingFocus: (() => HTMLElement | undefined) | undefined;
  private typeahead = '';
  private typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.icon = '';
    this.label = '';
    this.extended = false;
    this.size = 'md';
    this.shape = 'circle';
    this.color = 'primary';
    this.elevation = DEFAULT_ELEVATION;
    this.loading = false;
    this.badgeMax = DEFAULT_BADGE_MAX;
    this.badgeLabel = '';
    this.indeterminate = false;
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY_MS;
    this.tooltipPlacement = 'top';
    this.activeIcon = '';
    this.active = false;
    this.disabled = false;
    this.softDisabled = false;
    this.mode = 'fixed';
    this.hideOnScroll = false;
    this.scrollThreshold = 10;
    this.collapseOnScroll = false;
    this.collapseDelay = 300;
    this.priority = 0;
    this.groupGap = 12;
    this.movable = false;
    this.snap = 'edge';
    this.safeArea = true;
    this.announcement = '';
    this.slotted = new Set();
    this.tooltipOpen = false;
    this.open = false;
    this.controlled = false;
    this.dialDirection = 'up';
    this.trigger = 'click';
    this.showLabels = 'always';
    this.stagger = DEFAULT_STAGGER_MS;
    this.backdrop = false;
    this.menu = false;
    this.layout = 'linear';
    this.arc = 90;
    this.closeOnSelect = true;
    this.path = [];
    this.autoDirection = 'up';
    this.longPress = false;
    this.announceLevel = 'polite';
    this.showOnFocus = true;
    this.sortActions = false;
    this.pseudoLocale = false;
    this.lazyParts = false;
    try {
      this.internals = this.attachInternals?.();
    } catch {
      this.internals = undefined;
    }
    this.disposables.add(() => this.clearTimers());
    this.addEventListener('keydown', this.handleHostKeydown);
    this.addEventListener('pointerenter', this.handleHostEnter);
    this.addEventListener('pointerleave', this.handleHostLeave);
    this.addEventListener('focusin', this.handleHostFocusIn);
    this.addEventListener('focusout', this.handleHostFocusOut);
    this.addEventListener('pointerdown', () => (this.keyIntent = false));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.open) this.listenOutside(true);
    if (this.hasUpdated) {
      this.applyTheme();
      this.watchSize();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.listenOutside(false);
    this.stopLongPress();
    this.unwatchTheme?.();
    this.unwatchTheme = undefined;
    this.resizer?.disconnect();
    this.resizer = undefined;
    this.loadRun++;
    if (this.loading_ === 'pending') this.loading_ = 'idle';
  }

  /** True when no placement rule (scroll, route, responsive, embedded) hides the FAB. */
  get shown(): boolean {
    return this.placement?.shown ?? true;
  }

  /** True while an `extended` label is collapsed because the page is scrolling. */
  get collapsed(): boolean {
    return this.placement?.collapsed ?? false;
  }

  /** Re-evaluates routes, sections, obstacles and the viewport (call after a router navigation). */
  refreshPlacement(): void {
    this.placement?.refresh();
  }

  /** Returns a dragged or keyboard-moved FAB to its `position`. */
  resetPosition(): void {
    this.placement?.reset();
  }

  /** @internal Fires a placement event; used by the placement controller. */
  emitPlacement(name: string, detail: object): void {
    this.emit(name, detail);
  }

  /** @internal Announces that the FAB was moved. */
  announceMoved(): void {
    this.announcement = this.messages?.moved ?? this.localize.message('moved');
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => (this.announcement = ''), 1000);
  }

  /** Speaks `message` politely; bursts are grouped. Silent when `announce-level="off"`. */
  announce(message: string): void {
    if (this.announceLevel === 'off' || !message) return;
    this.live ??= new LiveRegionController(this);
    this.live.announce(message);
  }

  /** @internal Announces a built-in message; `verbose` ones need `announce-level="verbose"`. */
  announceKey(
    key: keyof WarFabMessages,
    values: Record<string, string | number> = {},
    level: 'polite' | 'verbose' = 'polite',
  ): void {
    if (level === 'verbose' && this.announceLevel !== 'verbose') return;
    this.announce(this.text(key, values));
  }

  private text(
    key: keyof WarFabMessages,
    values: Record<string, string | number> = {},
  ): string {
    return this.shownText(
      formatFabMessage(
        key,
        this.localize.locale,
        values,
        this.messages,
        (value) => this.formatNumber(value),
      ),
    );
  }

  private formatNumber(
    value: number,
    options: Intl.NumberFormatOptions = {},
  ): string {
    const system = this.numberingSystem;
    try {
      return new Intl.NumberFormat(this.localize.locale, {
        ...this.numberFormat,
        ...options,
        ...(system ? { numberingSystem: system } : {}),
      }).format(value);
    } catch {
      return String(value);
    }
  }

  /** The badge as shown: money, a measure or a localised count. */
  private badgeText(count: string): string {
    const raw = Number(normalizeFabDigits((this.badge ?? '').trim()));
    if (this.currency)
      return this.formatNumber(raw, {
        style: 'currency',
        currency: this.currency,
      });
    if (this.unit)
      return this.formatNumber(raw, { style: 'unit', unit: this.unit });
    const plus = count.endsWith('+');
    return `${this.formatNumber(Number(count.replace('+', '')))}${plus ? '+' : ''}`;
  }

  private shownText(text: string): string {
    return this.pseudoLocale ? fabPseudoLocalize(text) : text;
  }

  /** `timestamp` in the chosen locale, calendar and time zone. */
  get formattedTimestamp(): string {
    const date = new Date(this.timestamp ?? Number.NaN);
    if (Number.isNaN(date.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(this.localize.locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: this.timeZone || undefined,
        calendar: this.calendar || undefined,
        numberingSystem: this.numberingSystem || undefined,
      }).format(date);
    } catch {
      return date.toISOString();
    }
  }

  /** Pauses rendering; changes are kept and drawn once by `resume()`. */
  pause(): void {
    this.held = true;
  }

  resume(): void {
    this.held = false;
    this.requestUpdate();
  }

  /** Recent `war-*` events of this element, newest last (at most 20). */
  get eventLog(): readonly { type: string; detail: unknown }[] {
    return this.events;
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.events.push({ type: `war-${name}`, detail });
    if (this.events.length > 20) this.events.shift();
    return super.emit(name, detail, options);
  }

  /** Local timings and configuration warnings. Nothing leaves the page. */
  diagnostics(): WarFabDiagnostics {
    const warnings: string[] = [];
    if (!this.accessibleName) warnings.push('missing accessible name');
    if (this.badge !== undefined && !parseBadge(this.badge))
      warnings.push('invalid badge');
    if (this.progress !== undefined && !Number.isFinite(this.progress))
      warnings.push('invalid progress');
    if (this.timestamp && !this.formattedTimestamp)
      warnings.push('invalid timestamp');
    if (this.work.failed) warnings.push(`last action ${this.work.failed}`);
    return {
      renders: this.renders,
      lastRenderMs: this.renderMs,
      warnings,
    };
  }

  /** Builds the action list: loader result, adapter, sort and overflow. */
  private buildItems(): WarFabActionItem[] {
    let source: readonly unknown[] | undefined =
      this.currentContext?.actions ?? this.loaded ?? this.actions;
    if (this.adapter && Array.isArray(source)) {
      const adapted: object[] = [];
      for (const entry of source) {
        try {
          adapted.push(this.adapter(entry));
        } catch (error) {
          this.emit('error', { error, source: 'adapter' });
        }
      }
      source = adapted;
    }
    let items = normalizeActions(source);
    if (this.sortActions) {
      const collator = new Intl.Collator(this.localize.locale, {
        sensitivity: 'base',
        numeric: true,
      });
      items = items.sort((a, b) => collator.compare(a.label, b.label));
    }
    const max = Math.floor(this.maxActions ?? 0);
    if (max > 1 && items.length > max) {
      const rest = items.slice(max - 1);
      const [more] = normalizeActions([
        { id: 'war-more', label: `+${rest.length}`, icon: '…' },
      ]);
      items = [...items.slice(0, max - 1), { ...more!, children: rest }];
    }
    return items;
  }

  /** Fetches the dial the first time it is wanted; `retry()` tries again. */
  private fetchActions(): void {
    if (!this.loadActions || this.loaded || this.loading_ === 'pending') return;
    const run = ++this.loadRun;
    this.loading_ = 'pending';
    this.requestUpdate();
    const failed = (error: unknown) => {
      if (run !== this.loadRun) return;
      this.loading_ = 'failed';
      this.emit('error', { error, source: 'loadActions' });
      this.announceKey('failed', { label: this.shownLabel });
      this.requestUpdate();
    };
    try {
      this.loadActions().then((actions) => {
        if (run !== this.loadRun || !this.isConnected) return;
        this.loaded = actions;
        this.loading_ = 'idle';
        this.items = this.buildItems();
        this.open = this.items.length > 0;
        this.requestUpdate();
      }, failed);
    } catch (error) {
      failed(error);
    }
  }

  private watchSize(): void {
    this.resizer?.disconnect();
    this.resizer = undefined;
    const limit = this.collapseBelow ?? 0;
    const box = this.parentElement;
    if (!(limit > 0) || !box || typeof ResizeObserver !== 'function') {
      if (this.narrow) {
        this.narrow = false;
        this.requestUpdate();
      }
      return;
    }
    this.resizer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      // A hidden container measures zero: keep the last answer.
      if (!width || width < limit === this.narrow) return;
      this.narrow = width < limit;
      this.requestUpdate();
    });
    this.resizer.observe(box);
  }

  protected override shouldUpdate(): boolean {
    return !this.held;
  }

  /** @internal Fires a `war-*` event for the actions controller. */
  emitFab(name: string, detail: object): void {
    this.emit(name, detail);
  }

  private record(type: string, id: string): void {
    this.emit('interaction', { type, id, timestamp: Date.now() });
  }

  /** Closes the dial; same as `hide()`. */
  close(): void {
    this.hide();
  }

  /** Opens or closes the dial without firing `war-open-change`. */
  toggle(): void {
    this.open = !this.isOpen;
  }

  /** Cancels the undo window and fires `war-undo`; false when there is nothing to undo. */
  undoLast(): boolean {
    return this.work.undo();
  }

  /** Runs the failed activation again. */
  retry(): void {
    if (this.loading_ === 'failed') {
      this.loading_ = 'idle';
      this.fetchActions();
    } else this.work.retry();
  }

  /** Asks `checkPermission` again, for example after the user's role changed. */
  refreshPermission(): void {
    this.work.checkPermission();
  }

  override focus(options?: FocusOptions): void {
    this.baseElement?.focus(options);
  }

  override blur(): void {
    (this.shadowRoot?.activeElement as HTMLElement | null)?.blur();
  }

  /** The label in use: the current context's, otherwise `label`. */
  private get shownLabel(): string {
    return (this.currentContext?.label ?? this.label ?? '').trim();
  }

  private get currentContext(): WarFabContext | undefined {
    const name = this.context;
    return name && this.contexts && Object.hasOwn(this.contexts, name)
      ? this.contexts[name]
      : undefined;
  }

  private referenced(ids: string | undefined): string {
    if (!ids) return '';
    const root = this.getRootNode() as Document | ShadowRoot;
    return ids
      .split(/\s+/)
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }

  private get accessibleName(): string {
    return (
      this.referenced(this.labelledBy) ||
      this.accessibleLabel?.trim() ||
      this.shownLabel
    );
  }

  /** The FAB and its actions as a sentence. */
  describe(): string {
    const parts = [this.accessibleName];
    const badge = parseBadge(this.badge, this.badgeMax);
    if (badge && this.badgeLabel.trim()) parts.push(this.badgeLabel.trim());
    if (this.items.length) {
      const names = this.items.map((item) =>
        item.disabled
          ? `${item.label} (${item.reason || this.text('unavailable')})`
          : item.label,
      );
      parts.push(
        `${this.text('actionCount', { count: this.items.length })}: ${names.join(', ')}`,
      );
    }
    return parts.filter(Boolean).join('. ');
  }

  private snapshot(): Snapshot {
    return {
      label: this.shownLabel,
      badge: this.badge ?? '',
      progress: this.progress,
      actions: this.items.map((item) => item.label),
    };
  }

  private changesSince(before: Snapshot): string {
    const now = this.snapshot();
    const parts: string[] = [];
    if (now.label !== before.label)
      parts.push(this.text('changedLabel', { value: now.label }));
    if (now.badge !== before.badge)
      parts.push(this.text('changedBadge', { value: now.badge || '0' }));
    if (now.progress !== before.progress && typeof now.progress === 'number')
      parts.push(this.text('changedProgress', { value: now.progress }));
    for (const value of now.actions)
      if (!before.actions.includes(value))
        parts.push(this.text('added', { value }));
    for (const value of before.actions)
      if (!now.actions.includes(value))
        parts.push(this.text('removed', { value }));
    return parts.join('. ');
  }

  /** Words describing the latest change of label, badge, progress or actions. */
  get changeSummary(): string {
    return this.summary || this.text('noChange');
  }

  /** Same as `changeSummary`, and speaks it. */
  describeChanges(): string {
    const summary = this.changeSummary;
    this.announce(summary);
    return summary;
  }

  /** Every key the FAB responds to in its current configuration. */
  get keymap(): WarFabKey[] {
    const keys: WarFabKey[] = [{ keys: 'Enter / Space', action: 'activate' }];
    if (this.hasActions) {
      keys.push(
        { keys: 'Arrow keys', action: 'open and move between actions' },
        { keys: 'Home / End', action: 'first or last action' },
        { keys: 'Escape', action: 'close one level' },
      );
      if (this.menu)
        keys.push({ keys: 'Letters', action: 'jump to an action by name' });
      if (this.longPress)
        keys.push({
          keys: 'Shift+F10 / Menu',
          action: 'open the actions (same as holding)',
        });
    }
    if (this.movable) keys.push({ keys: 'Alt+Arrows', action: 'move' });
    if (this.work.ariaShortcut)
      keys.push({
        keys: this.work.ariaShortcut,
        action: 'activate from anywhere',
      });
    if (this.tooltipText)
      keys.push({ keys: 'Escape', action: 'dismiss the tooltip' });
    return keys;
  }

  /** Each pointer gesture in use and its keyboard or button equivalent. */
  get keyboardAlternatives(): { gesture: string; alternative: string }[] {
    const list = [{ gesture: 'click', alternative: 'Enter or Space' }];
    if (this.tooltipText)
      list.push({ gesture: 'hover tooltip', alternative: 'focus the button' });
    if (this.hasActions && this.triggers.has('hover'))
      list.push({ gesture: 'hover to open', alternative: 'Arrow keys' });
    if (this.hasActions && this.longPress)
      list.push({
        gesture: 'hold and drag to an action',
        alternative: 'Shift+F10, arrows, Enter',
      });
    if (this.movable)
      list.push({ gesture: 'drag to move', alternative: 'Alt+Arrow keys' });
    return list;
  }

  /** A plain snapshot for tests and diagnostics. */
  getState(): WarFabState {
    return {
      label: this.shownLabel,
      open: this.isOpen,
      disabled: this.disabled || this.softDisabled,
      busy: this.loading || this.work.pending,
      error: this.work.failed !== undefined,
      permission: this.work.permission,
      context: this.currentContext ? this.context! : '',
      actions: this.items.map((item) => item.id),
    };
  }

  /** Opens the dial without firing `war-open-change` (also in controlled mode). */
  show(): void {
    this.open = true;
  }

  /** Closes the dial without firing `war-open-change` (also in controlled mode). */
  hide(): void {
    this.open = false;
  }

  /** True while the dial is expanded: `open`, enabled, and with at least one visible action. */
  get isOpen(): boolean {
    return this.open && !this.disabled && this.items.length > 0;
  }

  private get hasActions(): boolean {
    return this.items.length > 0;
  }

  private get triggers() {
    return parseTriggers(this.trigger);
  }

  private get baseElement(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part=base]');
  }

  private get physicalDirection(): PhysicalDirection {
    return resolveDirection(
      this.dialDirection,
      this.direction === 'rtl',
      this.autoDirection,
    );
  }

  /**
   * Asks to open or close the dial. Fires a cancelable `war-open-change`; in uncontrolled mode the
   * change is applied unless cancelled. Returns whether the request was not cancelled.
   */
  private requestOpen(open: boolean, reason: WarFabOpenReason): boolean {
    if (open === this.isOpen || (open && (this.blocked || !this.hasActions)))
      return false;
    const detail: WarFabOpenChangeDetail = { open, reason };
    if (!this.emit('open-change', detail, { cancelable: true })) return false;
    if (!this.controlled) this.open = open;
    this.record(open ? 'open' : 'close', reason);
    if (open)
      this.announceKey('opened', { count: this.items.length }, 'verbose');
    else this.announceKey('closed', {}, 'verbose');
    return true;
  }

  private returnFocus(): void {
    const base = this.baseElement;
    if (!base || !this.shadowRoot?.activeElement) return;
    this.suppressFocusOpen = true;
    base.focus();
    this.suppressFocusOpen = false;
  }

  private listenOutside(on: boolean): void {
    const doc = this.ownerDocument;
    if (on) doc.addEventListener('pointerdown', this.handleOutsidePointer);
    else doc.removeEventListener('pointerdown', this.handleOutsidePointer);
  }

  private readonly handleOutsidePointer = (event: Event): void => {
    if (this.isOpen && !event.composedPath().includes(this)) {
      this.requestOpen(false, 'outside');
    }
  };

  private readonly handleHostEnter = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' || !this.triggers.has('hover')) return;
    if (this.requestOpen(true, 'hover')) this.hintOpen = true;
  };

  private readonly handleHostLeave = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' || !this.triggers.has('hover')) return;
    this.hintOpen = false;
    this.requestOpen(false, 'hover');
  };

  private readonly handleHostFocusIn = (): void => {
    this.focusedWithin = true;
    this.applyStates();
    if (
      this.suppressFocusOpen ||
      !this.triggers.has('focus') ||
      this.shadowRoot?.activeElement !== this.baseElement
    )
      return;
    if (this.requestOpen(true, 'focus')) this.hintOpen = true;
  };

  private readonly handleHostFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    this.focusedWithin = false;
    this.applyStates();
    if (
      next &&
      next !== this &&
      !this.contains(next) &&
      !this.shadowRoot?.contains(next)
    )
      this.requestOpen(false, 'blur');
  };

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  private get blocked(): boolean {
    return (
      this.disabled ||
      this.softDisabled ||
      this.loading ||
      this.work.pending ||
      this.work.permission !== 'allowed'
    );
  }

  private get tooltipText(): string {
    const text = this.tooltip ?? (this.extended ? '' : this.shownLabel);
    return typeof text === 'string' ? text.trim() : '';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('mode')) this.mode = enumOr(this.mode, FAB_MODES, 'fixed');
    if (changed.has('snap')) this.snap = enumOr(this.snap, FAB_SNAPS, 'edge');
    if (changed.has('position') && this.position !== undefined)
      this.position = enumOr(this.position, FAB_POSITIONS, undefined);
    this.placement ??=
      this.feature<typeof Placement>('placement')?.create(this);
    this.placement?.update(changed);
    if (changed.has('size')) this.size = enumOr(this.size, FAB_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, WAR_SHAPES, 'circle');
    if (changed.has('color'))
      this.color = enumOr(this.color, FAB_COLORS, 'primary');
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('tooltipPlacement'))
      this.tooltipPlacement = enumOr(
        this.tooltipPlacement,
        TOOLTIP_PLACEMENTS,
        'top',
      );
    this.renderStart = performance.now();
    if (changed.has('actions') || changed.has('loadActions')) {
      this.loaded = undefined;
      this.loading_ = 'idle';
      this.loadRun++;
    }
    const locale = this.localize.locale;
    const keys = [
      'actions',
      'context',
      'contexts',
      'loadActions',
      'adapter',
      'sortActions',
      'maxActions',
    ];
    if (
      keys.some((key) => (changed as Map<string, unknown>).has(key)) ||
      (this.sortActions && locale !== this.spokenLocale)
    )
      this.items = this.buildItems();
    if (this.spokenLocale && locale !== this.spokenLocale)
      this.emit('locale-change', { locale });
    this.spokenLocale = locale;
    if (changed.has('permission') || changed.has('checkPermission'))
      this.work.checkPermission();
    if (!this.hasUpdated) this.work.restoreOpen();
    if (changed.has('dialDirection'))
      this.dialDirection = enumOr(this.dialDirection, DIAL_DIRECTIONS, 'up');
    if (changed.has('layout'))
      this.layout = enumOr(this.layout, DIAL_LAYOUTS, 'linear');
    if (changed.has('open') && !this.open && this.path.length) this.path = [];
    if (
      (changed.has('open') || changed.has('dialDirection')) &&
      this.open &&
      this.dialDirection === 'auto'
    )
      this.autoDirection = this.freeSpaceDirection();
    if (this.blocked && this.tooltipOpen && this.disabled) this.hideTooltip();
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.placement?.afterRender();
    this.renders++;
    this.renderMs = performance.now() - this.renderStart;
    if (changed.has('collapseBelow')) this.watchSize();
    if (changed.has('pseudoLocale')) {
      if (this.pseudoLocale) this.setAttribute('dir', 'rtl');
      else if (changed.get('pseudoLocale')) this.removeAttribute('dir');
    }
    if (changed.has('shortcut')) this.work.listen(Boolean(this.shortcut));
    if (changed.has('theme') || changed.has('density')) this.applyTheme();
    if (changed.has('open') && changed.get('open') !== undefined)
      this.work.saveOpen();
    if (changed.has('context') && changed.get('context') !== undefined)
      this.emit('context-change', { context: this.context ?? '' });
    this.applyStates();
    const now = this.snapshot();
    if (this.seen) {
      const summary = this.changesSince(this.seen);
      if (summary) {
        this.summary = summary;
        this.emit('change-summary', { summary });
        this.announceKey('changedLabel', { value: now.label }, 'verbose');
      }
    }
    this.seen = now;
    if (changed.has('open')) this.listenOutside(this.open);
    const focus = this.pendingFocus;
    this.pendingFocus = undefined;
    if (focus && this.isOpen) focus()?.focus();
    if (this.focusedWithin && changed.has('actions') && this.shadowRoot) {
      const active = this.shadowRoot.activeElement;
      if (!active || !active.isConnected) this.focus();
    }
    if (
      (changed.has('label') ||
        (changed as Map<PropertyKey, unknown>).has('slotted') ||
        changed.has('extended')) &&
      !this.accessibleName &&
      !this.textContent?.trim()
    ) {
      devWarn(
        'war-fab',
        'requires a label: an icon-only FAB has no accessible name.',
        WarFab.development || isDevMode(),
      );
    }
  }

  private applyTheme(): void {
    const theme = enumOr(this.theme, FAB_THEMES, undefined);
    const view = this.ownerDocument.defaultView;
    if (!theme) this.removeAttribute('data-fab-theme');
    else
      this.setAttribute(
        'data-fab-theme',
        resolveCopyTheme(
          this,
          theme,
          view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
        ),
      );
    if (theme === 'auto') {
      this.unwatchTheme ??= watchTheme(this.ownerDocument, () =>
        this.applyTheme(),
      );
    } else {
      this.unwatchTheme?.();
      this.unwatchTheme = undefined;
    }
    const density =
      enumOr(this.density, FAB_DENSITIES, undefined) ??
      inheritedCopyDensity(this);
    if (density) this.setAttribute('data-density', density);
    else this.removeAttribute('data-density');
  }

  private applyStates(): void {
    const on: Record<string, boolean> = {
      open: this.isOpen,
      hovered: this.hovered,
      focused: this.focusedWithin,
      selected: this.active,
      disabled: this.disabled || this.softDisabled,
      loading: this.loading || this.work.pending,
      error: this.work.failed !== undefined,
      empty: this.actions !== undefined && !this.items.length,
    };
    const names = Object.keys(on).filter((name) => on[name]);
    this.setAttribute('data-state', names.join(' '));
    for (const [name, active] of Object.entries(on)) {
      try {
        if (active) this.internals?.states?.add(name);
        else this.internals?.states?.delete(name);
      } catch {
        // Older engines only accept dashed state names; data-state remains.
      }
    }
    this.toggleAttribute('data-permission-hidden', this.work.permissionHidden);
  }

  private clearTimers(): void {
    clearTimeout(this.announceTimer);
    clearTimeout(this.showTimer);
    clearTimeout(this.pressTimer);
    clearTimeout(this.hideTimer);
    clearTimeout(this.typeaheadTimer);
    (this.clock ?? fabSystemClock).clearTimeout(this.longTimer);
    this.showTimer = this.pressTimer = this.hideTimer = undefined;
  }

  private showTooltipSoon(delay: number): void {
    if (!this.tooltipText || this.disabled) return;
    clearTimeout(this.showTimer);
    const ms = clamp(delay, 0, MAX_TOOLTIP_DELAY_MS, DEFAULT_TOOLTIP_DELAY_MS);
    this.showTimer = setTimeout(() => (this.tooltipOpen = true), ms);
  }

  private readonly hideTooltip = (): void => {
    clearTimeout(this.showTimer);
    clearTimeout(this.pressTimer);
    clearTimeout(this.hideTimer);
    this.tooltipOpen = false;
  };

  private startLongPress(): void {
    this.stopLongPress();
    this.longTimer = (this.clock ?? fabSystemClock).setTimeout(() => {
      if (!this.requestOpen(true, 'long-press')) return;
      this.swallowClick = true;
      this.record('long-press', 'primary');
      this.ownerDocument.addEventListener('pointerup', this.handleDrop);
    }, LONG_PRESS_MS);
  }

  private stopLongPress(): void {
    (this.clock ?? fabSystemClock).clearTimeout(this.longTimer);
    this.ownerDocument.removeEventListener('pointerup', this.handleDrop);
  }

  /** Releasing a held pointer over an action chooses it. */
  private readonly handleDrop = (event: PointerEvent): void => {
    this.stopLongPress();
    const path = event.composedPath();
    const hit =
      (path[0] as Element | undefined)?.closest?.('[data-action]') ??
      this.shadowRoot
        ?.elementFromPoint?.(event.clientX, event.clientY)
        ?.closest('[data-action]');
    if (hit && this.shadowRoot?.contains(hit)) (hit as HTMLElement).click();
  };

  private readonly handlePointerEnter = (event: PointerEvent): void => {
    this.hovered = true;
    this.applyStates();
    if (event.pointerType === 'touch') return;
    this.showTooltipSoon(this.tooltipDelay);
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    this.swallowClick = false;
    if (this.longPress && this.hasActions && !this.blocked) {
      this.startLongPress();
      return;
    }
    if (event.pointerType !== 'touch' || !this.tooltipText || this.disabled)
      return;
    clearTimeout(this.pressTimer);
    this.pressTimer = setTimeout(() => {
      this.tooltipOpen = true;
      this.swallowClick = true;
      this.hideTimer = setTimeout(
        () => (this.tooltipOpen = false),
        LONG_PRESS_VISIBLE_MS,
      );
    }, LONG_PRESS_MS);
  };

  private readonly handlePointerEnd = (event: PointerEvent): void => {
    (this.clock ?? fabSystemClock).clearTimeout(this.longTimer);
    if (event.type === 'pointerleave') {
      this.hovered = false;
      this.applyStates();
      const to = event.relatedTarget as Element | null;
      if (to?.closest?.('[part=tooltip]')) return;
    }
    if (event.type === 'pointerup' && event.pointerType !== 'touch') return;
    if (event.pointerType === 'touch') clearTimeout(this.pressTimer);
    else this.hideTooltip();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.tooltipOpen) this.hideTooltip();
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.swallowClick) {
      this.swallowClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (this.blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const detail: WarFabClickDetail = { href: this.href };
    if (!this.emit('click', detail, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    if (this.loadActions && !this.loaded && !this.longPress) {
      event.preventDefault();
      this.fetchActions();
      return;
    }
    if (!this.hasActions || this.longPress) {
      this.record('activate', 'primary');
      if (this.opens || this.confirm) event.preventDefault();
      this.work.activate(
        { id: 'primary', label: this.accessibleName, source: 'primary' },
        this.confirm,
      );
      return;
    }
    event.preventDefault();
    const keyboard = this.keyIntent;
    this.keyIntent = false;
    if (this.hintOpen) {
      this.hintOpen = false;
      if (this.isOpen) return;
    }
    const next = !this.isOpen;
    if (
      this.requestOpen(next, keyboard ? 'keyboard' : 'click') &&
      next &&
      keyboard
    )
      this.focusAfterUpdate(() => this.topButtons()[0]);
  };

  private focusAfterUpdate(find: () => HTMLElement | undefined): void {
    this.pendingFocus = find;
    this.requestUpdate();
  }

  private freeSpaceDirection(): 'up' | 'down' {
    const rect = this.getBoundingClientRect();
    const height = this.ownerDocument.defaultView?.innerHeight ?? 0;
    return rect.top >= height - rect.bottom ? 'up' : 'down';
  }

  private listButtons(list: Element | null): HTMLElement[] {
    return Array.from(list?.children ?? []).flatMap((item) =>
      Array.from(item.children).filter((child): child is HTMLElement =>
        child.hasAttribute('data-action'),
      ),
    );
  }

  private topButtons(): HTMLElement[] {
    return this.listButtons(
      this.renderRoot.querySelector('.list[data-level="0"]'),
    );
  }

  private actionButton(id: string): HTMLElement | undefined {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('[data-action]'),
    ).find((button) => button.dataset.id === id);
  }

  /** Lists currently shown: the top level plus every expanded group. */
  private shownLists(): { items: WarFabActionItem[]; level: number }[] {
    const lists = [{ items: this.items, level: 0 }];
    for (const [index, id] of this.path.entries()) {
      const parent = lists[index]?.items.find((item) => item.id === id);
      if (!parent?.children.length) break;
      lists.push({ items: parent.children, level: index + 1 });
    }
    return lists;
  }

  private expand(level: number, id: string, focus: boolean): void {
    const closing = this.path[level] === id;
    this.path = closing
      ? this.path.slice(0, level)
      : [...this.path.slice(0, level), id];
    if (!closing && focus)
      this.focusAfterUpdate(
        () =>
          this.listButtons(
            this.actionButton(id)?.parentElement?.querySelector('.list') ??
              null,
          )[0],
      );
  }

  /** Runs an action: opens a group, or fires `war-action` and then closes the dial when the rule says so. */
  private activate(
    item: WarFabActionItem,
    level: number,
    keyboard: boolean,
  ): void {
    if (item.disabled) return;
    if (item.children.length) {
      this.expand(level, item.id, keyboard);
      return;
    }
    const detail: WarFabActionDetail = {
      id: item.id,
      label: item.label,
      action: item.source,
    };
    if (!this.emit('action', detail, { cancelable: true })) return;
    this.record('action', item.id);
    this.work.activate(
      { id: item.id, label: item.label, source: 'action' },
      (item.source as { confirm?: unknown }).confirm,
    );
    if (item.closeOnSelect ?? this.closeOnSelect) {
      if (this.requestOpen(false, 'select')) this.returnFocus();
    }
  }

  private readonly handleActionClick = (
    item: WarFabActionItem,
    level: number,
    event: MouseEvent,
  ): void => {
    const keyboard = this.keyIntent;
    this.keyIntent = false;
    if (item.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    this.activate(item, level, keyboard);
  };

  private readonly handleHostKeydown = (event: KeyboardEvent): void => {
    const active = this.shadowRoot?.activeElement as HTMLElement | null;
    const base = this.baseElement;
    const onBase = active !== null && active === base;
    const current = active?.hasAttribute('data-action') ? active : null;
    if (!this.hasActions || (!onBase && !current) || this.disabled) return;
    const key = event.key;
    if (
      this.longPress &&
      onBase &&
      (key === 'ContextMenu' || (key === 'F10' && event.shiftKey))
    ) {
      event.preventDefault();
      if (this.requestOpen(true, 'keyboard'))
        this.focusAfterUpdate(() => this.topButtons()[0]);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      this.keyIntent = true;
      this.hintOpen = false;
      return;
    }
    const arrow = Object.values(ARROWS).includes(key);
    if (key === 'Escape' && this.isOpen) {
      event.preventDefault();
      event.stopPropagation();
      const level = current ? Number(current.dataset.level) : 0;
      if (level > 0) {
        const parent = this.path[level - 1] ?? '';
        this.path = this.path.slice(0, level - 1);
        this.focusAfterUpdate(() => this.actionButton(parent));
      } else if (this.requestOpen(false, 'escape')) this.returnFocus();
      return;
    }
    if (!this.isOpen) {
      if (onBase && arrow && !this.blocked) {
        event.preventDefault();
        if (this.requestOpen(true, 'keyboard'))
          this.focusAfterUpdate(() => this.topButtons()[0]);
      }
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (key.length === 1 && key !== ' ' && this.runShortcut(key, event)) return;
    const level = current ? Number(current.dataset.level) : -1;
    const radial = this.layout === 'radial';
    const axis = radial && level > 0 ? 'up' : this.physicalDirection;
    const reading = radial && level <= 0;
    const step = reading
      ? key === 'ArrowRight' || key === 'ArrowDown'
        ? 1
        : key === 'ArrowLeft' || key === 'ArrowUp'
          ? -1
          : 0
      : key === ARROWS[axis]
        ? 1
        : key === ARROWS[OPPOSITE[axis]]
          ? -1
          : 0;
    if (onBase) {
      const buttons = this.topButtons();
      if (step === 0) return;
      event.preventDefault();
      (step > 0 ? buttons[0] : buttons.at(-1))?.focus();
      return;
    }
    if (!current) return;
    const siblings = this.listButtons(current.closest('.list'));
    const index = siblings.indexOf(current);
    if (step !== 0 || key === 'Home' || key === 'End') {
      event.preventDefault();
      if (key === 'Home') siblings[0]?.focus();
      else if (key === 'End') siblings.at(-1)?.focus();
      else if (index + step < 0 && level === 0) this.returnFocus();
      else
        siblings[(index + step + siblings.length) % siblings.length]?.focus();
      return;
    }
    const vertical = axis === 'up' || axis === 'down';
    const rtl = this.direction === 'rtl';
    const enter = vertical ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowUp';
    const leave = vertical ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowDown';
    if (key === enter && current.hasAttribute('aria-haspopup') && !reading) {
      event.preventDefault();
      const item = this.shownLists()[level]?.items[index];
      if (item && !item.disabled && this.path[level] !== item.id)
        this.expand(level, item.id, true);
    } else if (key === leave && level > 0 && !reading) {
      event.preventDefault();
      const parent = this.path[level - 1] ?? '';
      this.path = this.path.slice(0, level - 1);
      this.focusAfterUpdate(() => this.actionButton(parent));
    } else if (this.menu && key.length === 1 && key !== ' ') {
      this.typeaheadFocus(key, siblings, index);
    }
  };

  private runShortcut(key: string, event: KeyboardEvent): boolean {
    const wanted = key.toLowerCase();
    for (const { items, level } of this.shownLists()) {
      const item = items.find((entry) => entry.shortcut === wanted);
      if (!item) continue;
      event.preventDefault();
      this.activate(item, level, false);
      return true;
    }
    return false;
  }

  private typeaheadFocus(key: string, buttons: HTMLElement[], from: number) {
    clearTimeout(this.typeaheadTimer);
    this.typeahead += key;
    this.typeaheadTimer = setTimeout(
      () => (this.typeahead = ''),
      TYPEAHEAD_RESET_MS,
    );
    const labels = buttons.map(
      (button) => button.getAttribute('aria-label') ?? '',
    );
    buttons[typeaheadIndex(labels, this.typeahead, from)]?.focus();
  }

  private readonly handleSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const name = slot.name || 'content';
    const filled = slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType !== 3 || (node.textContent ?? '').trim());
    const next = new Set(this.slotted);
    if (filled) next.add(name);
    else next.delete(name);
    if (next.size !== this.slotted.size) this.slotted = next;
  };

  private renderProgress() {
    const indeterminate = this.indeterminate;
    const value =
      typeof this.progress === 'number' && Number.isFinite(this.progress)
        ? clamp(this.progress, 0, 100)
        : undefined;
    if (!indeterminate && value === undefined) return nothing;
    const arc = indeterminate ? 25 : value;
    return html`<svg
      part="progress"
      viewBox="0 0 36 36"
      aria-hidden="true"
      ?data-indeterminate=${indeterminate}
    >
      ${svg`<circle class="track" cx="18" cy="18" r="17" pathLength="100"></circle>
      <circle class="arc" cx="18" cy="18" r="17" pathLength="100"
        stroke-dasharray="${arc} 100"></circle>`}
    </svg>`;
  }

  private get description(): string {
    const parts: string[] = [];
    if (this.badgeLabel.trim() && parseBadge(this.badge, this.badgeMax))
      parts.push(this.badgeLabel.trim());
    if (
      !this.indeterminate &&
      typeof this.progress === 'number' &&
      Number.isFinite(this.progress)
    ) {
      const percent = clamp(this.progress, 0, 100) / 100;
      try {
        parts.push(
          new Intl.NumberFormat(this.localize.locale, {
            style: 'percent',
          }).format(percent),
        );
      } catch {
        parts.push(`${Math.round(percent * 100)}%`);
      }
    }
    return parts.join(', ');
  }

  private renderItem(
    item: WarFabActionItem,
    index: number,
    level: number,
    mode: string,
    style: Record<string, string>,
    size: number,
  ): TemplateResult {
    const base = `${this.uid}-${level}-${index}`;
    const badge = parseBadge(item.badge, DEFAULT_BADGE_MAX);
    const group = item.children.length > 0;
    const expanded = group && this.path[level] === item.id;
    const description = [
      item.disabled ? item.reason : '',
      badge ? item.badgeLabel : '',
    ]
      .filter(Boolean)
      .join(', ');
    const color = fabPaletteColor(this.palette, index);
    const describedBy =
      [description ? `${base}-d` : '', item.tooltip ? `${base}-t` : '']
        .filter(Boolean)
        .join(' ') || undefined;
    return html`<div class="item" ${cssom(style)}>
      ${
        mode !== 'none'
          ? html`<span part="action-label" dir="auto" aria-hidden="true"
              >${this.shownText(item.label)}</span
            >`
          : nothing
      }
      <button
        part="action"
        type="button"
        role=${this.menu ? 'menuitem' : nothing}
        tabindex=${ifDefined(this.menu ? -1 : undefined)}
        data-action
        data-id=${item.id}
        data-testid=${ifDefined(this.testId ? `${this.testId}-${item.id}` : undefined)}
        data-level=${level}
        ${cssom(
          color
            ? { background: color.background, color: color.foreground }
            : {},
        )}
        aria-posinset=${ifDefined(this.menu ? index + 1 : undefined)}
        aria-setsize=${ifDefined(this.menu ? size : undefined)}
        aria-label=${item.label}
        aria-disabled=${String(item.disabled)}
        aria-haspopup=${ifDefined(group ? (this.menu ? 'menu' : 'true') : undefined)}
        aria-expanded=${ifDefined(group ? String(expanded) : undefined)}
        aria-keyshortcuts=${ifDefined(item.shortcut || undefined)}
        aria-describedby=${ifDefined(describedBy)}
        @click=${(event: MouseEvent) =>
          this.handleActionClick(item, level, event)}
      >
        <span part="action-icon" aria-hidden="true"
          >${item.icon || item.label.slice(0, 1).toUpperCase()}</span
        >
      </button>
      ${
        badge
          ? html`<span
              part="action-badge"
              aria-hidden="true"
              ?data-dot=${badge.kind === 'dot'}
              >${badge.kind === 'count' ? badge.text : nothing}</span
            >`
          : nothing
      }
      ${
        item.tooltip
          ? html`<span part="action-tooltip" role="tooltip" id="${base}-t"
              >${item.tooltip}</span
            >`
          : nothing
      }
      ${
        description
          ? html`<span class="sr-only" id="${base}-d">${description}</span>`
          : nothing
      }
      ${expanded ? this.renderList(item.children, level + 1, true, item.label) : nothing}
    </div>`;
  }

  private renderList(
    items: WarFabActionItem[],
    level: number,
    open: boolean,
    label: string,
  ): TemplateResult {
    const direction = this.physicalDirection;
    const radial = level === 0 && this.layout === 'radial';
    const mode = parseLabelMode(this.showLabels);
    const reduced =
      this.motion === 'reduce' ||
      (this.motion !== 'full' &&
        this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        )?.matches === true);
    const stagger = reduced
      ? 0
      : clamp(this.stagger, 0, MAX_STAGGER_MS, DEFAULT_STAGGER_MS);
    const offsets = radial
      ? radialOffsets(
          items.length,
          typeof this.angle === 'number' && Number.isFinite(this.angle)
            ? this.angle
            : directionAngle(direction),
          clamp(this.arc, 1, 360, 90),
          typeof this.radius === 'number' && Number.isFinite(this.radius)
            ? clamp(this.radius, 24, 240)
            : undefined,
        )
      : [];
    return html`<div
      class="list"
      part=${level === 0 ? 'actions' : 'sub-actions'}
      id=${ifDefined(level === 0 ? `${this.uid}-dial` : undefined)}
      role=${this.menu ? 'menu' : 'group'}
      aria-label=${ifDefined(label || undefined)}
      data-level=${level}
      data-direction=${ifDefined(level === 0 ? direction : undefined)}
      data-sub=${ifDefined(
        level > 0 ? (this.layout === 'radial' ? 'up' : direction) : undefined,
      )}
      data-layout=${radial ? 'radial' : 'linear'}
      data-labels=${mode}
      ?data-open=${open}
      ?inert=${!open}
    >
      ${items.map((item, index) => {
        const style: Record<string, string> = {};
        if (level === 0) style['--war-fab-delay'] = `${index * stagger}ms`;
        const offset = offsets[index];
        if (offset) {
          style['--war-fab-dx'] = `${offset.x}px`;
          style['--war-fab-dy'] = `${offset.y}px`;
        }
        return this.renderItem(item, index, level, mode, style, items.length);
      })}
    </div>`;
  }

  private renderConfirm() {
    const asked = this.work.confirming;
    if (!asked) return nothing;
    return html`<div
      part="confirm"
      role="alertdialog"
      aria-label=${asked.message}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        this.answerConfirm(false);
      }}
    >
      <p>${asked.message}</p>
      <button type="button" data-yes @click=${() => this.answerConfirm(true)}>
        ${this.text('confirm')}
      </button>
      <button type="button" data-no @click=${() => this.answerConfirm(false)}>
        ${this.text('cancel')}
      </button>
    </div>`;
  }

  private answerConfirm(yes: boolean): void {
    this.work.answer(yes);
    this.focus();
  }

  private renderUndo() {
    return this.work.undoable
      ? html`<button
          part="undo"
          type="button"
          @click=${() => {
            this.work.undo();
            this.focus();
          }}
        >
          ${this.text('undo')}
        </button>`
      : nothing;
  }

  private renderAlternative() {
    if (this.textAlternative === 'visible')
      return html`<span part="text-alternative">${this.describe()}</span>`;
    return this.textAlternative === 'hidden'
      ? html`<span part="text-alternative" class="sr-only"
          >${this.describe()}</span
        >`
      : nothing;
  }

  override render() {
    const open = this.isOpen;
    this.opened ||= open;
    const popup = this.hasActions
      ? {
          expanded: String(open),
          haspopup: this.menu ? 'menu' : 'true',
          controls: `${this.uid}-dial`,
        }
      : undefined;
    const label = this.shownLabel;
    const name = this.accessibleName;
    const icon = this.currentContext?.icon ?? this.icon;
    const work = this.work;
    const effective = this.placement?.effective ?? NO_PLACEMENT;
    const extended =
      (effective.extended ?? this.extended) &&
      !this.placement?.collapsed &&
      !this.narrow;
    const badge = parseBadge(
      this.badge,
      clamp(this.badgeMax, 1, 999, DEFAULT_BADGE_MAX),
    );
    const hasActive = this.slotted.has('active-icon') || this.activeIcon !== '';
    const hasContent = this.slotted.has('content');
    const elevation = Math.round(
      clamp(this.elevation, 0, MAX_ELEVATION, DEFAULT_ELEVATION),
    );
    const styles: Record<string, string> = {
      '--war-fab-rest': `var(--war-fab-e${elevation})`,
      '--war-fab-hover': `var(--war-fab-e${Math.min(elevation + 1, MAX_ELEVATION)})`,
      '--war-fab-press': `var(--war-fab-e${Math.max(elevation - 1, 0)})`,
    };
    if (effective.size)
      styles['--war-fab-size'] =
        `${{ sm: 40, md: 56, lg: 96 }[effective.size]}px`;
    if (typeof this.fontScale === 'number' && Number.isFinite(this.fontScale))
      this.style.setProperty(
        '--war-fab-font-scale',
        String(clamp(this.fontScale, 0.75, 2)),
      );
    if (typeof this.sizePx === 'number' && Number.isFinite(this.sizePx))
      styles['--war-fab-size'] =
        `${clamp(this.sizePx, MIN_SIZE_PX, MAX_SIZE_PX)}px`;
    const tooltip = this.tooltipText;
    const description = this.description;
    const note = [
      this.referenced(this.describedByIds),
      this.formattedTimestamp,
      this.loading_ === 'failed' ? this.text('failed', { label }) : '',
      work.permission === 'denied'
        ? work.permissionReason || this.text('denied')
        : '',
      work.permission === 'pending' ? this.text('checking') : '',
      work.failed ? this.text(work.failed, { label }) : '',
    ]
      .filter(Boolean)
      .join(' ');
    const describedBy =
      [
        note ? `${this.uid}-note` : '',
        description ? `${this.uid}-desc` : '',
        this.tooltipOpen && tooltip && tooltip !== label
          ? `${this.uid}-tip`
          : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const contents = html`
      <span class="stack">
        <span part="icon"
          ><slot name="icon" @slotchange=${this.handleSlotChange}
            >${icon}</slot
          ></span
        >
        <span part="active-icon"
          ><slot name="active-icon" @slotchange=${this.handleSlotChange}
            >${this.activeIcon}</slot
          ></span
        >
      </span>
      <span part="content"
        ><slot @slotchange=${this.handleSlotChange}></slot
      ></span>
      ${
        label
          ? html`<span
              part="label"
              dir="auto"
              aria-hidden="true"
              ?data-collapsed=${!extended}
              ><slot name="label">${this.shownText(label)}</slot></span
            >`
          : nothing
      }
      ${
        this.loading || work.pending || this.loading_ === 'pending'
          ? html`<span part="spinner" aria-hidden="true"></span>`
          : nothing
      }
      ${
        badge
          ? html`<span
              part="badge"
              aria-hidden="true"
              ?data-dot=${badge.kind === 'dot'}
              >${badge.kind === 'count' ? this.badgeText(badge.text) : nothing}</span
            >`
          : nothing
      }
      ${this.renderProgress()}
    `;
    const spinning =
      this.loading || work.pending || this.loading_ === 'pending';
    const busy = String(spinning);
    const shortcuts =
      [this.movable ? MOVE_SHORTCUTS : '', work.ariaShortcut ?? '']
        .filter(Boolean)
        .join(' ') || undefined;
    const blocked = String(this.blocked);
    const base =
      this.href !== undefined
        ? html`<a
            part="base"
            data-testid=${ifDefined(this.testId)}
            ${cssom(styles)}
            href=${ifDefined(this.disabled ? undefined : this.href)}
            target=${ifDefined(this.target)}
            rel=${ifDefined(this.rel ?? (this.target === '_blank' ? 'noopener' : undefined))}
            role=${ifDefined(this.disabled ? 'link' : undefined)}
            tabindex=${ifDefined(this.disabled ? -1 : undefined)}
            aria-busy=${busy}
            aria-disabled=${blocked}
            aria-label=${ifDefined(name || undefined)}
            aria-describedby=${ifDefined(describedBy)}
            aria-keyshortcuts=${ifDefined(shortcuts)}
            ?data-error=${work.failed !== undefined}
            ?data-extended=${extended}
            ?data-active=${this.active || open}
            aria-expanded=${ifDefined(popup?.expanded)}
            aria-haspopup=${ifDefined(popup?.haspopup)}
            aria-controls=${ifDefined(popup?.controls)}
            ?data-morph=${hasActive}
            ?data-content=${hasContent}
            ?data-loading=${spinning}
            @click=${this.handleClick}
            @pointerenter=${this.handlePointerEnter}
            @pointerleave=${this.handlePointerEnd}
            @pointerdown=${this.handlePointerDown}
            @pointerup=${this.handlePointerEnd}
            @pointercancel=${this.handlePointerEnd}
            @focus=${() => this.showOnFocus && this.showTooltipSoon(0)}
            @blur=${this.hideTooltip}
            @keydown=${this.handleKeydown}
            >${contents}</a
          >`
        : html`<button
            part="base"
            data-testid=${ifDefined(this.testId)}
            type="button"
            ${cssom(styles)}
            ?disabled=${this.disabled}
            aria-busy=${busy}
            aria-disabled=${blocked}
            aria-label=${ifDefined(name || undefined)}
            aria-describedby=${ifDefined(describedBy)}
            aria-keyshortcuts=${ifDefined(shortcuts)}
            ?data-error=${work.failed !== undefined}
            ?data-extended=${extended}
            ?data-active=${this.active || open}
            aria-expanded=${ifDefined(popup?.expanded)}
            aria-haspopup=${ifDefined(popup?.haspopup)}
            aria-controls=${ifDefined(popup?.controls)}
            ?data-morph=${hasActive}
            ?data-content=${hasContent}
            ?data-loading=${spinning}
            @click=${this.handleClick}
            @pointerenter=${this.handlePointerEnter}
            @pointerleave=${this.handlePointerEnd}
            @pointerdown=${this.handlePointerDown}
            @pointerup=${this.handlePointerEnd}
            @pointercancel=${this.handlePointerEnd}
            @focus=${() => this.showOnFocus && this.showTooltipSoon(0)}
            @blur=${this.hideTooltip}
            @keydown=${this.handleKeydown}
          >
            ${contents}
          </button>`;
    return html`${
      this.backdrop && open
        ? html`<div
            part="backdrop"
            aria-hidden="true"
            @click=${() => this.requestOpen(false, 'backdrop')}
          ></div>`
        : nothing
    }
    ${base}
    ${
      this.movable
        ? html`<span class="sr-only" role="status" aria-live="polite"
            >${this.announcement}</span
          >`
        : nothing
    }
    ${
      this.hasActions && (!this.lazyParts || this.opened)
        ? this.renderList(this.items, 0, open, label)
        : nothing
    }
    ${note ? html`<span class="sr-only" id="${this.uid}-note">${note}</span>` : nothing}
    ${this.renderConfirm()} ${this.renderUndo()} ${this.renderAlternative()}
    ${
      description
        ? html`<span class="sr-only" id="${this.uid}-desc"
            >${description}</span
          >`
        : nothing
    }
    ${
      this.tooltipOpen && tooltip
        ? html`<span
            part="tooltip"
            role="tooltip"
            dir="auto"
            id="${this.uid}-tip"
            data-placement=${this.tooltipPlacement}
            @pointerleave=${this.hideTooltip}
            ><slot name="tooltip">${this.shownText(tooltip)}</slot></span
          >`
        : nothing
    }`;
  }
}

defineWarElement('fab', WarFab);
