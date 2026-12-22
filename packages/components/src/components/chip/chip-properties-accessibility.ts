import type { PropertyDeclarations } from 'lit';

import { defaultTrue } from './chip-constants.js';
import type {
  WarChipAnnounceLevel,
  WarChipTextAlternative,
  WarChipMotion,
  WarChipTheme,
  WarChipDensity,
} from './chip-types.js';

import { WarChipRuntimeProperties } from './chip-properties-runtime.js';

/** Declares the theme, accessible-name, announcement and tooltip properties of the chip. */
export abstract class WarChipAccessibilityProperties extends WarChipRuntimeProperties {
  static override properties: PropertyDeclarations = {
    theme: { reflect: true },
    density: { reflect: true },
    groupDisabled: { attribute: false },
    groupReadonly: { attribute: false },
    groupSelectable: { attribute: false },
    groupDisableEmpty: { attribute: false },
    rovingTabStop: { attribute: false },
    avatarFailed: { state: true },
    ariaLabelText: { attribute: 'aria-label' },
    ariaLabelledbyIds: { attribute: 'aria-labelledby' },
    ariaDescribedbyIds: { attribute: 'aria-describedby' },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    tooltip: { reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay', reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: defaultTrue },
    showOnHover: { attribute: 'show-on-hover', converter: defaultTrue },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    tooltipOpen: { state: true },
    hasSlottedTooltipContent: { state: true },
    changeSummary: { state: true },
    menuOpen: { state: true },
    hasMenuContent: { state: true },
  };

  /** Set by `war-chip-group`: disable chips whose count is 0. */
  declare groupDisableEmpty: boolean;
  /** Set by `war-chip-group` when roving: false removes the chip from the tab order. */
  declare rovingTabStop: boolean;
  declare protected menuOpen: boolean;
  declare protected hasMenuContent: boolean;
  declare theme: WarChipTheme | undefined;
  declare density: WarChipDensity | undefined;
  /** Set by `war-chip-group`: the group is disabled. */
  declare groupDisabled: boolean;
  /** Set by `war-chip-group`: the group is read-only. */
  declare groupReadonly: boolean;
  /** Set by `war-chip-group`: the group manages selection of this chip. */
  declare groupSelectable: boolean;
  declare protected avatarFailed: boolean;
  declare ariaLabelText: string | null | undefined;
  declare ariaLabelledbyIds: string | null | undefined;
  declare ariaDescribedbyIds: string | null | undefined;
  declare announceLevel: WarChipAnnounceLevel;
  declare textAlternative: WarChipTextAlternative;
  declare tooltip: string | undefined;
  declare tooltipDelay: number;
  declare showOnFocus: boolean;
  declare showOnHover: boolean;
  declare motion: WarChipMotion;
  declare touchTargets: boolean;
  declare protected tooltipOpen: boolean;
  declare protected hasSlottedTooltipContent: boolean;
  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;

  constructor() {
    super();
    this.announceLevel = 'off';
    this.textAlternative = 'hidden';
    this.tooltipDelay = 0;
    this.showOnFocus = true;
    this.showOnHover = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.tooltipOpen = false;
    this.hasSlottedTooltipContent = false;
    this.changeSummary = '';
    this.groupDisabled = false;
    this.groupReadonly = false;
    this.groupSelectable = false;
    this.avatarFailed = false;
    this.groupDisableEmpty = false;
    this.rovingTabStop = true;
    this.menuOpen = false;
    this.hasMenuContent = false;
  }
}
