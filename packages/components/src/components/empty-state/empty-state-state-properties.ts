import { type WarEmptyStateSampling, type WarEmptyStateDataMessage, type WarEmptyStateContent, type WarEmptyStateClock } from './reliability.js';
import { type PropertyDeclarations } from 'lit';
import { EmptyStateLocaleProperties } from './empty-state-locale-properties.js';

/** State and diagnostics properties of the empty state. */
export class EmptyStateStateProperties extends EmptyStateLocaleProperties {
  static override properties: PropertyDeclarations = {
    metric: { type: Number },
    currency: { type: String },
    unit: { type: String },
    unitSystem: { type: String, attribute: 'unit-system' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { type: String },
    animateContent: { type: Boolean, attribute: 'animate-content' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    readyArt: { state: true },
    compact: { state: true },
    resizeMode: { type: String, attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    errorState: { state: true },
    invalid: { type: Boolean },
    emptyBodies: { attribute: false },
    testHooks: { type: Boolean, attribute: 'test-hooks' },
    fixedLocale: { type: String, attribute: 'fixed-locale' },
    clock: { attribute: false },
    tutorialStatus: { state: true },
    lazy: { type: Boolean },
  };

  /** Optional numeric metric displayed below the primary message. */
  declare metric: number | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  /** Hint for a metric unit; conversions and source values are owned by the host. */
  declare unitSystem: 'metric' | 'imperial' | undefined;

  declare pseudoLocale: boolean;

  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;

  declare lineHeight: number | undefined;

  /** Opt-in budget for the JavaScript update phase, in milliseconds. */
  declare renderBudget: number | undefined;

  /** Maximum rendered entries per guidance list when a limit is set. */
  declare maxPoints: number | undefined;

  /** Select the first entries or sample positions across the whole list. */
  declare sampling: WarEmptyStateSampling | undefined;

  /** Animate changed feed text when motion is allowed. */
  declare animateContent: boolean;

  /** Defer decorative built-in artwork until the instance intersects the viewport. */
  declare lazyParts: boolean;

  declare protected readyArt: boolean;

  /** Observe host width and use the compact layout below minSize. */
  declare resizeMode: 'compact' | undefined;

  declare minSize: number | undefined;

  declare protected compact: boolean;

  /** Whether the last content producer failed. */
  declare errorState: boolean;

  /** Show the invalid data message without scanning application records. */
  declare invalid: boolean;

  /** Override the message copy for empty, loading, partial or invalid data. */
  declare emptyBodies:
    Partial<Record<WarEmptyStateDataMessage, WarEmptyStateContent>> | undefined;

  /** Include internal stable test selectors and record recent event names. */
  declare testHooks: boolean;

  /** Use a fixed locale and UTC for coming-soon dates. */
  declare fixedLocale: string | undefined;

  /** Optional scheduling source for skeleton, undo and retry timers. */
  declare clock: WarEmptyStateClock | undefined;

  /** Defer the tutorial chunk until its button is activated. */
  declare lazy: boolean;

  declare protected tutorialStatus: 'closed' | 'loading' | 'open' | 'failed';

  constructor() {
    super();
    this.pseudoLocale = false;
    this.animateContent = false;
    this.lazyParts = false;
    this.readyArt = true;
    this.compact = false;
    this.errorState = false;
    this.invalid = false;
    this.testHooks = false;
    this.tutorialStatus = 'closed';
    this.lazy = true;
  }
}
