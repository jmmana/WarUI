import { type WarSparklineFormatter } from './sparkline-types.js';
import { type WarSparklinePoint, type WarSparklineShape } from './sparkline-core.js';
import { type PropertyDeclarations } from 'lit';
import { SparklineProperties2 } from './sparkline-properties-2.js';

/** Reactive properties group 3 of the sparkline. */
export class SparklineProperties3 extends SparklineProperties2 {
  static override properties: PropertyDeclarations = {
    tooltip: { type: Boolean },
    tooltipFormat: { attribute: 'tooltip-format' },
    tooltipTemplate: { type: String, attribute: 'tooltip-template' },
    renderLabel: { attribute: false },
    tooltipPlacement: { type: String, attribute: 'tooltip-placement' },
    tooltipBoundary: { attribute: false },
    tooltipTrigger: { type: String, attribute: 'tooltip-trigger' },
    tooltipDismiss: { type: Number, attribute: 'tooltip-dismiss' },
    crosshair: { type: String },
    interactive: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    focusable: { type: Boolean },
    wrap: { type: Boolean },
    activeIndex: { type: Number, attribute: 'active-index' },
    group: { type: String },
    pauseOnInteract: { type: Boolean, attribute: 'pause-on-interact' },
    label: { type: String },
    description: { type: String },
    summary: { type: Boolean },
    summaryParts: { type: String, attribute: 'summary-parts' },
    summaryFn: { attribute: false },
    decorative: { type: Boolean, reflect: true },
    tableView: { type: Boolean, reflect: true, attribute: 'table-view' },
    tableToggle: { type: Boolean, attribute: 'table-toggle' },
    announce: { type: String },
    announceFormat: { attribute: false },
    announceDelay: { type: Number, attribute: 'announce-delay' },
    contrastMode: { type: String, reflect: true, attribute: 'contrast-mode' },
    forcedColors: { type: Boolean, attribute: 'forced-colors' },
    motion: { type: String },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    encodings: { type: Boolean },
    dashSet: { type: Array },
    markerShapes: { type: Array },
  };

  declare tooltip: boolean;

  declare tooltipFormat: WarSparklineFormatter | string | undefined;

  declare tooltipTemplate: string;

  declare renderLabel: WarSparklineFormatter | undefined;

  declare tooltipPlacement: 'auto' | 'top' | 'bottom' | 'start' | 'end';

  declare tooltipBoundary: HTMLElement | undefined;

  declare tooltipTrigger: string;

  declare tooltipDismiss: number;

  declare crosshair: 'none' | 'x' | 'y' | 'both';

  declare interactive: boolean;

  declare focusable: boolean;

  declare wrap: boolean;

  declare activeIndex: number;

  declare group: string;

  declare pauseOnInteract: boolean;

  declare label: string;

  declare description: string;

  declare summary: boolean;

  declare summaryParts: string;

  declare summaryFn: ((points: WarSparklinePoint[]) => string) | undefined;

  declare decorative: boolean;

  declare tableView: boolean;

  declare tableToggle: boolean;

  declare announce: 'off' | 'value' | 'full';

  declare announceFormat: WarSparklineFormatter | undefined;

  declare announceDelay: number;

  declare contrastMode: 'auto' | 'more' | 'forced';

  declare forcedColors: boolean;

  declare motion: 'auto' | 'full' | 'none';

  declare respectReducedMotion: boolean;

  declare encodings: boolean;

  declare dashSet: string[] | undefined;

  declare markerShapes: WarSparklineShape[] | undefined;

  constructor() {
    super();
    this.tooltip = true;
    this.tooltipTemplate = '';
    this.tooltipPlacement = 'auto';
    this.tooltipTrigger = 'hover focus tap';
    this.tooltipDismiss = 0;
    this.crosshair = 'none';
    this.interactive = true;
    this.focusable = true;
    this.wrap = false;
    this.activeIndex = -1;
    this.group = '';
    this.pauseOnInteract = false;
    this.label = '';
    this.description = '';
    this.summary = false;
    this.summaryParts = 'direction extremes last';
    this.decorative = false;
    this.tableView = false;
    this.tableToggle = false;
    this.announce = 'value';
    this.announceDelay = 100;
    this.contrastMode = 'auto';
    this.forcedColors = false;
    this.motion = 'auto';
    this.respectReducedMotion = true;
    this.encodings = false;
  }
}
