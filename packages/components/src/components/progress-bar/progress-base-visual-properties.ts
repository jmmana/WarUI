import { ProgressBaseValueProperties } from './progress-base-value-properties.js';
import { nothing } from 'lit';
import { increment, pause, resume, cancel } from './progress-api.js';
import { at, state, text, number, restore } from './progress-metrics.js';
import { count, announce } from './progress-lifecycle.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de forma, color, etiquetas, tiempo estimado, interactividad y persistencia de `WarProgressBar`. */
export class ProgressBaseVisualProperties extends ProgressBaseValueProperties {
  static override properties: PropertyDeclarations = {
    minimal: { type: Boolean },
    remainingItems: { type: Number, attribute: 'remaining-items' },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    blocks: { type: Number },
    color: { type: String },
    striped: { type: Boolean, reflect: true },
    animated: { type: Boolean, reflect: true },
    gradient: { type: Boolean, reflect: true },
    shimmer: { type: Boolean, reflect: true },
    pattern: { type: Boolean, reflect: true },
    indeterminateStyle: {
      type: String,
      attribute: 'indeterminate-style',
      reflect: true,
    },
    orientation: { type: String, reflect: true },
    density: { type: String, reflect: true },
    contrast: { type: String, reflect: true },
    showDelay: { type: Number, attribute: 'show-delay' },
    minVisible: { type: Number, attribute: 'min-visible' },
    autoHide: { type: Number, attribute: 'auto-hide' },
    celebrate: { type: Boolean, reflect: true },
    pauseWhenHidden: { type: Boolean, attribute: 'pause-when-hidden' },
    loop: { type: Boolean },
    pulse: { type: Boolean, reflect: true },
    frameSync: { type: Boolean, attribute: 'frame-sync' },
    countUp: { type: Number, attribute: 'count-up' },
    interactive: { type: Boolean, reflect: true },
    step: { type: Number },
    disabled: { type: Boolean, reflect: true },
    controls: { type: Boolean },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    describeChanges: { type: Boolean, attribute: 'describe-changes' },
    announceEvery: { type: Number, attribute: 'announce-every' },
    messages: { type: Object },
    persistKey: { type: String, attribute: 'persist-key' },
    storage: { attribute: false },
    clock: { attribute: false },
    onUsage: { attribute: false },
    announcement: { state: true },
    shownValue: { state: true },
    counted: { state: true },
  };

  /** Only the track is visible; text stays available to assistive tools. */
  declare minimal: boolean;

  /** Pending item count, worded with plural rules. */
  declare remainingItems: number | null;

  declare size: 'sm' | 'md' | 'lg';

  declare shape: 'linear' | 'circle' | 'semicircle' | 'blocks' | 'top';

  /** Number of cells of the blocks shape. */
  declare blocks: number;

  /** Theme colour name or `var(--token)` of the fill. */
  declare color: string;

  declare striped: boolean;

  declare animated: boolean;

  declare gradient: boolean;

  declare shimmer: boolean;

  /** Adds textures so parts differ without colour. */
  declare pattern: boolean;

  declare indeterminateStyle: 'slide' | 'pulse' | 'stripes';

  declare orientation: 'horizontal' | 'vertical';

  declare density: 'compact' | 'regular' | 'comfortable';

  declare contrast: 'normal' | 'high';

  /** Milliseconds to wait before appearing. */
  declare showDelay: number;

  /** Minimum milliseconds on screen once shown, before auto hide. */
  declare minVisible: number;

  /** Milliseconds after completion before hiding; negative never hides. */
  declare autoHide: number;

  declare celebrate: boolean;

  declare pauseWhenHidden: boolean;

  declare loop: boolean;

  declare pulse: boolean;

  /** Renders at most once per animation frame. */
  declare frameSync: boolean;

  /** Milliseconds over which the number counts to a new value. */
  declare countUp: number;

  /** Lets users choose the value by pointer or keyboard. */
  declare interactive: boolean;

  /** Keyboard increment of an interactive bar. */
  declare step: number;

  declare disabled: boolean;

  /** Shows pause, resume, cancel and retry buttons. */
  declare controls: boolean;

  /** Adds a table of all values for non-visual reading. */
  declare textAlternative: boolean;

  /** Announces how much changed, not only the current value. */
  declare describeChanges: boolean;

  /** Percent between announcements. */
  declare announceEvery: number;

  /** Per-instance string overrides. */
  declare messages: Record<
    string,
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: { other: string } & Record<string, string>;
      }
  > | null;

  /** Storage key to restore the value after a reload. */
  declare persistKey: string;

  declare storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;

  /** Time source in milliseconds; replace it for deterministic output. */
  declare clock: () => number;

  /** Local usage hook; nothing is ever sent anywhere. */
  declare onUsage:
    ((name: string, detail: Record<string, unknown>) => void) | null;

  /** @internal */
  declare private announcement: string;

  /** @internal */
  declare private shownValue: number;

  /** @internal */
  declare private counted: number | null;

  constructor() {
    super();
    this.remainingItems = this.formatOptions = this.formatter = null;
    this.size = 'md';
    this.shape = 'linear';
    this.blocks = 10;
    this.animated = this.gradient = this.shimmer = this.pattern = false;
    this.indeterminateStyle = 'slide';
    this.orientation = 'horizontal';
    this.density = 'regular';
    this.contrast = 'normal';
    this.autoHide = -1;
    this.celebrate = this.pauseWhenHidden = this.loop = this.pulse = false;
    this.frameSync = this.interactive = this.disabled = false;
    this.countUp = this.shownValue = 0;
    this.step = 1;
    this.controls = this.textAlternative = this.describeChanges = false;
    this.announceEvery = 25;
    this.messages = this.storage = this.onUsage = this.counted = null;
    this.color = this.persistKey = this.announcement = '';
    this.showDelay = this.minVisible = 0;
    this.showStateIcon = this.minimal = this.striped = false;
    this.clock = () => Date.now();
  }
}
