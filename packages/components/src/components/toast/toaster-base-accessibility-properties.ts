import { ToasterBaseBehaviorProperties } from './toaster-base-behavior-properties.js';
import type { WarToasterMotion, WarToasterSize, WarToasterDensity, WarToasterPoliteness, WarToasterClassNames } from './toaster-types.js';
import { text } from './toaster-lifecycle.js';
import { directions, travel } from './toaster-gestures.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de accesibilidad, idioma, regiones live y slots de `WarToaster`. */
export class ToasterBaseAccessibilityProperties extends ToasterBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    enterDuration: { type: Number, attribute: 'enter-duration' },
    exitDuration: { type: Number, attribute: 'exit-duration' },
    motion: { type: String, reflect: true },
    reducedMotion: { type: String, attribute: 'reduced-motion' },
    reducedMotionDurationMultiplier: {
      type: Number,
      attribute: 'reduced-motion-duration-multiplier',
    },
    swipe: { type: Boolean, reflect: true },
    swipeDirections: { type: String, attribute: 'swipe-directions' },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    swipeVelocity: { type: Number, attribute: 'swipe-velocity' },
    size: { type: String, reflect: true },
    density: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    severityLabel: { type: Boolean, attribute: 'severity-label' },
    liveRegions: { type: String, attribute: 'live-regions' },
    announceSeverity: { type: Boolean, attribute: 'announce-severity' },
    minAnnounceGap: { type: Number, attribute: 'min-announce-gap' },
    batchThreshold: { type: Number, attribute: 'batch-threshold' },
    batchTemplate: { type: String, attribute: 'batch-template' },
    liveUsed: { state: true },
    theme: { type: String, reflect: true },
    progressDirection: { type: String, attribute: 'progress-direction' },
    progressAxis: { type: String, attribute: 'progress-axis' },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    textOrientation: {
      type: String,
      attribute: 'text-orientation',
      reflect: true,
    },
    relativeTimeRefresh: { type: Number, attribute: 'relative-time-refresh' },
    themeTransition: {
      type: Boolean,
      attribute: 'theme-transition',
      reflect: true,
    },
    politenessMap: { attribute: false },
    classNames: { attribute: false },
  };

  declare enterDuration: number | undefined;

  declare exitDuration: number | undefined;

  declare motion: WarToasterMotion;

  /** `auto` follows prefers-reduced-motion; the countdown then moves in steps. */
  declare reducedMotion: 'auto' | 'always' | 'never' | undefined;

  /** Multiplies finite durations while reduced motion is active. */
  declare reducedMotionDurationMultiplier: number | undefined;

  declare swipe: boolean;

  /** Space separated; defaults to the side the region is anchored to. */
  declare swipeDirections: string | undefined;

  /** Pixels a toast must travel to be dismissed. */
  declare swipeThreshold: number;

  /** Pixels per millisecond that dismiss a shorter flick. */
  declare swipeVelocity: number;

  declare size: WarToasterSize;

  declare density: WarToasterDensity;

  /** Drop the built-in look, to style the parts yourself. */
  declare unstyled: boolean;

  declare severityLabel: boolean;

  /**
   * `eager` mounts the two live regions before any toast, so the first
   * message is announced; `lazy` creates them on first use; `off` leaves
   * announcing to each toast's own role.
   */
  declare liveRegions: 'off' | 'eager' | 'lazy';

  /** Start announcements with the severity, for example "Error:". */
  declare announceSeverity: boolean | undefined;

  declare minAnnounceGap: number | undefined;

  declare batchThreshold: number | undefined;

  declare batchTemplate: string | undefined;

  declare liveUsed: boolean;

  /**
   * `light`, `dark` or `high-contrast` pin the theme on this toaster through
   * `data-war-theme`; `auto` (default) follows the page and the system
   * (prefers-color-scheme and prefers-contrast).
   */
  declare theme: string;

  /** `drain` empties the countdown; `fill` fills it. */
  declare progressDirection: 'drain' | 'fill';

  /** `inline` follows the writing direction; `physical-ltr` always runs left to right. */
  declare progressAxis: 'inline' | 'physical-ltr';

  /** Writing mode of the region, for vertical interfaces. */
  declare writingMode:
    'inherit' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare textOrientation: 'mixed' | 'upright' | 'sideways';

  /** Milliseconds between updates of relative timestamps. */
  declare relativeTimeRefresh: number;

  /** Crossfade colours when the theme changes. */
  declare themeTransition: boolean;

  declare politenessMap: WarToasterPoliteness | undefined;

  declare classNames: WarToasterClassNames | undefined;

  constructor() {
    super();
    this.motion = 'system';
    this.swipe = false;
    this.swipeThreshold = 80;
    this.swipeVelocity = 0.5;
    this.size = 'md';
    this.density = 'comfortable';
    this.unstyled = false;
    this.severityLabel = false;
    this.liveRegions = 'off';
    this.liveUsed = false;
    this.theme = 'auto';
    this.progressDirection = 'drain';
    this.progressAxis = 'inline';
    this.writingMode = 'inherit';
    this.textOrientation = 'mixed';
    this.relativeTimeRefresh = 30000;
    this.themeTransition = false;
  }
}
