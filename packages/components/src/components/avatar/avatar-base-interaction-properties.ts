import type { PropertyDeclarations } from 'lit';
import { type WarAvatarTextAlternative, type WarAvatarAnnounceLevel, type WarAvatarMotion, type WarAvatarState, defaultOn, DEFAULT_TOOLTIP_DELAY, DEFAULT_BADGE_MAX } from './avatar-constants.js';
import { type WarAvatarRing, type WarAvatarPresence, type WarAvatarCorner, type WarAvatarInitialsCase, type WarAvatarRoleMark, type WarAvatarFit, type WarAvatarPadding } from './avatar-types.js';
import { AvatarLifecycleBase } from './avatar-base-lifecycle.js';

/** Declares the interactive, tooltip, group, locale and theme properties of the avatar. */
export class AvatarInteractionPropertiesBase extends AvatarLifecycleBase {
  static override properties: PropertyDeclarations = {
    interactive: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    tooltip: { type: Boolean, reflect: true },
    tooltipDelay: {
      type: Number,
      attribute: 'tooltip-delay',
      reflect: true,
    },
    tooltipText: { attribute: 'tooltip-text', reflect: true },
    accessibleLabel: { attribute: 'accessible-label', reflect: true },
    description: { reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    decorative: { type: Boolean, reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: defaultOn },
    announceLevel: { attribute: 'announce-level', reflect: true },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', converter: defaultOn },
    bordered: { type: Boolean, reflect: true },
    ringColor: { attribute: 'ring-color', reflect: true },
    ring: { reflect: true },
    seen: { type: Boolean, reflect: true },
    status: { reflect: true },
    statusPosition: { attribute: 'status-position', reflect: true },
    badge: { reflect: true },
    badgeMax: { type: Number, attribute: 'badge-max', reflect: true },
    initialsCase: { attribute: 'initials-case', reflect: true },
    elevation: { type: Number, reflect: true },
    overlay: { reflect: true },
    mark: { reflect: true },
    fit: { reflect: true },
    padding: { reflect: true },
    isSlottedMark: { state: true },
    isSlottedOverlay: { state: true },
    isSlottedTooltip: { state: true },
    isSlottedEmpty: { state: true },
    phase: { state: true },
    resolvedSrc: { state: true },
    attempt: { state: true },
    isPlaceholderShown: { state: true },
    failedTiles: { state: true },
    isTipOpen: { state: true },
  };

  declare interactive: boolean;

  declare disabled: boolean;

  declare selectable: boolean;

  declare selected: boolean;

  declare tooltip: boolean;

  declare tooltipDelay: number;

  declare tooltipText: string | undefined;

  declare accessibleLabel: string | undefined;

  declare description: string | undefined;

  declare textAlternative: WarAvatarTextAlternative;

  declare decorative: boolean;

  declare showOnFocus: boolean;

  declare announceLevel: WarAvatarAnnounceLevel;

  declare motion: WarAvatarMotion;

  declare touchTargets: boolean;

  declare bordered: boolean;

  declare ringColor: string | undefined;

  declare ring: WarAvatarRing | undefined;

  declare seen: boolean;

  declare status: WarAvatarPresence | undefined;

  declare statusPosition: WarAvatarCorner;

  declare badge: string | number | undefined;

  declare badgeMax: number;

  declare initialsCase: WarAvatarInitialsCase;

  declare elevation: number;

  declare overlay: string | undefined;

  declare mark: WarAvatarRoleMark | undefined;

  declare fit: WarAvatarFit;

  declare padding: WarAvatarPadding | undefined;

  declare private isSlottedMark: boolean;

  declare private isSlottedOverlay: boolean;

  declare private isSlottedTooltip: boolean;

  declare private isSlottedEmpty: boolean;

  declare private phase: WarAvatarState;

  declare private resolvedSrc: string | undefined;

  declare private attempt: number;

  declare private isPlaceholderShown: boolean;

  declare private failedTiles: ReadonlySet<number>;

  declare private isTipOpen: boolean;

  constructor() {
    super();
    this.interactive = false;
    this.disabled = false;
    this.selectable = false;
    this.selected = false;
    this.tooltip = false;
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY;
    this.textAlternative = 'sr-only';
    this.decorative = false;
    this.showOnFocus = true;
    this.announceLevel = 'brief';
    this.motion = 'auto';
    this.touchTargets = true;
    this.bordered = false;
    this.seen = false;
    this.statusPosition = 'bottom-end';
    this.badgeMax = DEFAULT_BADGE_MAX;
    this.initialsCase = 'upper';
    this.elevation = 0;
    this.fit = 'cover';
    this.isSlottedMark = false;
    this.isSlottedOverlay = false;
    this.isSlottedTooltip = false;
    this.isSlottedEmpty = false;
    this.phase = 'idle';
    this.attempt = 0;
    this.isPlaceholderShown = false;
    this.failedTiles = new Set();
    this.isTipOpen = false;
  }
}
