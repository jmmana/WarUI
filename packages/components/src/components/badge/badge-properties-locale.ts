import type { PropertyDeclarations } from 'lit';


import type * as Flip from './features/flip.js';
import type * as Clear from './features/clear.js';
import type * as Aggregate from './features/aggregate.js';

import { DEFAULT_RENDER_BUDGET_MS, type WarBadgeClock, type WarBadgeFeatureState } from './reliability.js';

import { DEFAULT_TOOLTIP_DELAY } from './badge-constants.js';
import { type WarBadgeMotion, type WarBadgeTextAlternative, type WarBadgeAnnounceLevel, type WarBadgeErrorState, type WarBadgeClearOn } from './badge-types.js';

import { BadgePropertiesContent } from './badge-properties-content.js';

/** Declares the first group of properties of the war component: BadgePropertiesLocale. */
export abstract class BadgePropertiesLocale extends BadgePropertiesContent {
  static override properties: PropertyDeclarations = {
    clearOn: { attribute: 'clear-on', reflect: true },
    tooltip: { reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay', reflect: true },
    aggregate: { reflect: true },
    column: { reflect: true },
    persistKey: { attribute: 'persist-key', reflect: true },
    announced: { state: true },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    announce: { type: Boolean, reflect: true },
    announceLevel: { attribute: 'announce-level', reflect: true },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    forcedPreview: {
      type: Boolean,
      attribute: 'forced-preview',
      reflect: true,
    },
    changeSummary: { state: true },
    announcement: { state: true },
    tooltipOpen: { state: true },
    slottedText: { state: true },
    slottedIcon: { state: true },
    slottedTooltip: { state: true },
    slottedEmpty: { state: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points', reflect: true },
    sampling: { reflect: true },
    paused: { type: Boolean, reflect: true },
    lazy: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size', reflect: true },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    emptyText: { attribute: 'empty-text' },
    invalidContent: { attribute: 'invalid-content' },
    clock: { attribute: false },
    formatter: { attribute: false },
    focusReturn: { attribute: false },
    errorInfo: { state: true },
    compact: { state: true },
    partsReady: { state: true },
    featureStates: { state: true },
  };
  declare clearOn: WarBadgeClearOn;
  declare tooltip: string;
  declare tooltipDelay: number;
  declare aggregate: string | undefined;
  declare column: string | number | undefined;
  declare persistKey: string | undefined;
  declare private announced: string;
  declare showOnFocus: boolean;
  declare textAlternative: WarBadgeTextAlternative;
  declare announce: boolean;
  declare announceLevel: WarBadgeAnnounceLevel;
  declare motion: WarBadgeMotion;
  declare touchTargets: boolean;
  declare forcedPreview: boolean;
  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;
  declare private announcement: string;
  declare private tooltipOpen: boolean;
  declare private slottedText: string;
  declare private slottedIcon: boolean;
  declare private slottedTooltip: boolean;
  declare private slottedEmpty: boolean;
  /** Time budget of one render in milliseconds; renders above it are counted. */
  declare renderBudget: number;
  /** Counts above this are summarised (see `sampling`); 0 shows every count in full. */
  declare maxPoints: number;
  /** How a count above `maxPoints` is summarised: `cap`, `compact` or `round`. */
  declare sampling: string;
  /** While true the badge does no rendering work; changes are applied on `resume()`. */
  declare paused: boolean;
  /** When true, registered features load on first use; when false they load at once. */
  declare lazy: boolean;
  /** Creates the decorative heavy parts (delta, pulse) only once the badge is visible. */
  declare lazyParts: boolean;
  /** `none` (default), `observe` (track the container size) or `adapt` (also drop detail when narrow). */
  declare resizeMode: string;
  /** Container width in pixels below which `resizeMode="adapt"` drops detail. */
  declare minSize: number;
  /** A locale that wins over every other source so output is identical everywhere. */
  declare fixedLocale: string | undefined;
  /** Shown when there is no data at all. */
  declare emptyText: string;
  /** Shown when the data is invalid (NaN, negative, text). */
  declare invalidContent: string;
  /** Replaces the time source and timers of the badge (tests, demos). */
  declare clock: WarBadgeClock | undefined;
  /** Optional custom text for a count; a throwing formatter is contained. */
  declare formatter: ((count: number) => string) | undefined;
  /** Where focus goes when `destroy()` removes a focused badge. */
  declare focusReturn: HTMLElement | undefined;
  declare private errorInfo: WarBadgeErrorState | undefined;
  declare private compact: boolean;
  declare private partsReady: boolean;
  declare private featureStates: Record<string, WarBadgeFeatureState>;
  constructor() {
    super();
    this.clearOn = 'none';
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY;
    this.announced = '';
    this.tooltip = '';
    this.showOnFocus = true;
    this.textAlternative = 'sr';
    this.announce = false;
    this.announceLevel = 'concise';
    this.motion = 'auto';
    this.touchTargets = false;
    this.forcedPreview = false;
    this.changeSummary = '';
    this.announcement = '';
    this.tooltipOpen = false;
    this.slottedText = '';
    this.slottedIcon = false;
    this.slottedTooltip = false;
    this.slottedEmpty = false;
    this.renderBudget = DEFAULT_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'cap';
    this.paused = false;
    this.lazy = true;
    this.lazyParts = false;
    this.resizeMode = 'none';
    this.minSize = 0;
    this.emptyText = '';
    this.invalidContent = '';
    this.compact = false;
    this.partsReady = false;
    this.featureStates = {};
  }
}
