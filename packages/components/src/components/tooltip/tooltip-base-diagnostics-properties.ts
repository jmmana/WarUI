import type { PropertyDeclarations } from 'lit';
import { TooltipRuntimeBase } from './tooltip-base-runtime.js';

/** Declares the diagnostics panel and touch target properties of the tooltip. */
export class TooltipDiagnosticsPropertiesBase extends TooltipRuntimeBase {
  static override properties: PropertyDeclarations = {
    provider: {},
    delegate: {},
    selector: { type: String },
    pattern: { type: String },
    chartPoints: { attribute: false },
    chartTemplate: { attribute: false },
    lines: { type: Number },
    feedbackDuration: { type: Number, attribute: 'feedback-duration' },
    interaction: { type: Boolean },
    progressive: { type: Boolean },
    debug: { type: Boolean },
    accessibleLabel: { type: String, attribute: 'accessible-label' },
    announce: { type: Boolean },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String },
    touchTargets: { type: String, attribute: 'touch-targets' },
    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },
  };

  /** Shows the local diagnostics panel; never active in production. */
  declare diagnosticsPanel: boolean;

  /** Explicit provider element or selector. Otherwise uses the nearest ancestor. */
  declare provider: string | HTMLElement | null;

  /** Root element or selector for one bubble shared by its descendant triggers. */
  declare delegate: string | HTMLElement | null;

  /** CSS selector matched within the delegated root. */
  declare selector: string;

  /** Integration pattern for chart, table, field, ellipsis or feedback usage. */
  declare pattern: 'chart' | 'table' | 'field' | 'ellipsis' | 'feedback' | '';

  /** Chart points positioned as fractions of the target's bounds. */
  declare chartPoints: readonly { x: number; y: number; label: string }[];

  /** Renders point data as plain text. */
  declare chartTemplate:
    ((point: { x: number; y: number; label: string }) => string) | null;

  /** Maximum lines of text before truncation in the ellipsis pattern. */
  declare lines: number;

  /** Time in milliseconds before feedback closes. */
  declare feedbackDuration: number;

  /** Emits a local usage event after each successful showing. */
  declare interaction: boolean;

  /** Enhances a target's native title and restores it when detached. */
  declare progressive: boolean;

  /** Shows resolved positioning state adjacent to the tooltip trigger. */
  declare debug: boolean;

  /** Name given to a trigger that has no accessible name of its own. */
  declare accessibleLabel: string;

  /** Announces opening and content changes through one polite live region. */
  declare announce: boolean;

  /** Announcement verbosity: the tip text only, or the full description. */
  declare announceLevel: 'brief' | 'detailed';

  /** Text form of the description: not rendered, shown, or assistive-only. */
  declare textAlternative: 'hidden' | 'visible' | 'assistive';

  /** Motion preference: follow the system, always reduce, or always animate. */
  declare motion: 'auto' | 'reduce' | 'full';

  /** Minimum size of tip controls: finger-sized or compact. */
  declare touchTargets: 'comfortable' | 'compact';

  constructor() {
    super();
    this.provider = null;
    this.delegate = null;
    this.selector = '';
    this.pattern = '';
    this.chartPoints = [];
    this.chartTemplate = null;
    this.lines = 1;
    this.feedbackDuration = 1500;
    this.interaction = false;
    this.progressive = false;
    this.debug = false;
    this.accessibleLabel = '';
    this.announce = false;
    this.announceLevel = 'brief';
    this.textAlternative = 'hidden';
    this.motion = 'auto';
    this.touchTargets = 'comfortable';
    this.diagnosticsPanel = false;
  }
}
