/** The properties of what links show: violations, hover and chains. */
import type { PropertyDeclarations } from 'lit';
import { GanttLinkProperties } from './gantt-link-properties.js';
import type {
  WarGanttLink,
  WarGanttLinkMetrics,
  WarGanttLinkUpdate,
  WarGanttViolation,
} from './gantt-types.js';

// No defaults in the constructor: unset reads as off, and the first load stays small.
export class GanttLinkViewProperties extends GanttLinkProperties {
  static override properties: PropertyDeclarations = {
    showViolations: { type: Boolean, attribute: 'show-violations' },
    violationLinkClass: { attribute: 'violation-link-class' },
    onViolationsChange: { attribute: false },
    linkHoverHighlight: { type: Boolean, attribute: 'link-hover-highlight' },
    dimUnrelatedLinks: { type: Boolean, attribute: 'dim-unrelated-links' },
    onLinkHover: { attribute: false },
    linkTooltip: { attribute: false },
    highlightChain: { attribute: 'highlight-chain' },
    chainDepth: { type: Number, attribute: 'chain-depth' },
    linkEditor: { attribute: 'link-editor' },
    linkAvoidBars: { type: Boolean, attribute: 'link-avoid-bars' },
    linkSegmentSpacing: { type: Number, attribute: 'link-segment-spacing' },
    linkRoutingBudget: { type: Number, attribute: 'link-routing-budget' },
    linkRenderer: { attribute: 'link-renderer' },
    linkRenderBatchSize: { type: Number, attribute: 'link-render-batch-size' },
    performanceMetrics: { attribute: false },
    onBeforeLinkUpdate: { attribute: false },
    onLinkUpdate: { attribute: false },
  };

  /** Draws the links that do not hold with a warning sign that says why. */
  declare showViolations: boolean | undefined;
  /** One more class for the connectors that do not hold. */
  declare violationLinkClass: string | undefined;
  /** The links that do not hold, when the answer changes. */
  declare onViolationsChange:
    ((violations: WarGanttViolation[]) => void) | undefined;
  /**
   * The link or task under the pointer, or with the keys, stands out with
   * what it joins.
   */
  declare linkHoverHighlight: boolean | undefined;
  /** Fades what is not part of the highlight or the chain. */
  declare dimUnrelatedLinks: boolean | undefined;
  /** The link under the pointer, `undefined` when it leaves. */
  declare onLinkHover: ((link: WarGanttLink | undefined) => void) | undefined;
  /** The tooltip of a highlighted link: your own text, or `false` for none. */
  declare linkTooltip: false | ((link: WarGanttLink) => string) | undefined;
  /** Lights up what the selected task depends on, or what depends on it. */
  declare highlightChain:
    'none' | 'upstream' | 'downstream' | 'both' | undefined;
  /** How many links away the chain goes; without it, to the end. */
  declare chainDepth: number | undefined;
  /**
   * Where the form of a link's type and lag opens, on a double click or Enter;
   * `popover` without it, `none` takes it away.
   */
  declare linkEditor: 'popover' | 'dialog' | 'none' | undefined;
  /** Return `false` to keep the link as it was. */
  declare onBeforeLinkUpdate:
    ((change: WarGanttLinkUpdate) => boolean | void) | undefined;
  /** A link got another type, lag or unit. */
  declare onLinkUpdate: ((change: WarGanttLinkUpdate) => void) | undefined;
  /** `orthogonal` links go round the bars of the rows they pass. */
  declare linkAvoidBars: boolean | undefined;
  /** Pixels kept between lines that run side by side; 4 without it. */
  declare linkSegmentSpacing: number | undefined;
  /**
   * The most rows a line may pass and still be taken round; a longer one is
   * drawn as without `linkAvoidBars`. 5000 without it.
   */
  declare linkRoutingBudget: number | undefined;
  /**
   * `canvas` paints the links on one canvas, for thousands of them; `linkClass`
   * and `link.style` do not reach painted lines. `svg` without it.
   */
  declare linkRenderer: 'svg' | 'canvas' | undefined;
  /** Painted links drawn in one frame; 2000 without it. */
  declare linkRenderBatchSize: number | undefined;
  /** How long each drawing of the links took, and how many it holds. */
  declare performanceMetrics:
    ((metrics: WarGanttLinkMetrics) => void) | undefined;
}
