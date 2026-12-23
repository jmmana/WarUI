import type { LitElement, PropertyDeclarations } from 'lit';
import { SpinnerBaseVisibilityRequests } from './spinner-base-visibility-requests.js';
import { attributeUnlessFalse } from './spinner-constants.js';

/** Default ring stroke as a percentage of the size. */
export const DEFAULT_STROKE_WIDTH = 8;

/** Default milliseconds between rotating tips. */
export const DEFAULT_MESSAGE_INTERVAL_MS = 4000;

/** Values set on the element before it was upgraded, replayed at the end of the constructor chain. */
export const PRE_UPGRADE_VALUES = new WeakMap<object, Record<string, unknown>>();

export class SpinnerPropsAppearanceMotion extends SpinnerBaseVisibilityRequests {
  static override properties: PropertyDeclarations = {
    type: { reflect: true },
    size: { reflect: true },
    variant: { reflect: true },
    color: { reflect: true },
    theme: {},
    labelPlacement: { attribute: 'label-placement' },
    scrim: { reflect: true },
    showCard: { type: Boolean, attribute: 'show-card' },
    printMode: { attribute: 'print-mode', reflect: true },
    spinCustomSlot: {
      attribute: 'spin-custom-slot',
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    strokeWidth: { type: Number, attribute: 'stroke-width' },
    strokeCap: { attribute: 'stroke-cap' },
    track: { converter: attributeUnlessFalse },
    trackColor: { attribute: 'track-color' },
    trackOpacity: { type: Number, attribute: 'track-opacity' },
    gradient: { type: Boolean, reflect: true },
    gradientStops: { attribute: 'gradient-stops' },
    gradientAngle: { type: Number, attribute: 'gradient-angle' },
    duration: { type: Number },
    easing: {},
    speed: { type: Number },
    spinDirection: { attribute: 'direction' },
    phase: { type: Number },
    syncGroup: { attribute: 'sync-group' },
    messages: {},
    messageInterval: { type: Number, attribute: 'message-interval' },
    labelGap: { attribute: 'label-gap' },
    inline: { type: Boolean, reflect: true },
    verticalAlign: { attribute: 'vertical-align' },
    align: { reflect: true },
    fill: { type: Boolean, reflect: true },
    label: {},
  };

  declare type: string;

  declare size: string;

  declare variant: string;

  declare color: string | undefined;

  declare theme: string;

  declare labelPlacement: string | undefined;

  declare scrim: string | undefined;

  declare showCard: boolean;

  declare printMode: string | undefined;

  declare spinCustomSlot: boolean | undefined;

  declare strokeWidth: number;

  declare strokeCap: string;

  declare track: boolean;

  declare trackColor: string | undefined;

  declare trackOpacity: number;

  declare gradient: boolean;

  declare gradientStops: string | readonly string[] | undefined;

  declare gradientAngle: number;

  declare duration: number | undefined;

  declare easing: string | undefined;

  declare speed: number;

  declare spinDirection: string;

  declare phase: number;

  declare syncGroup: string | undefined;

  declare messages: string | readonly string[] | undefined;

  declare messageInterval: number;

  declare labelGap: string | undefined;

  declare inline: boolean;

  declare verticalAlign: string | undefined;

  declare align: string | undefined;

  declare fill: boolean;

  declare label: string;

  constructor() {
    super();
    const preUpgrade: Record<string, unknown> = {};
    // The instance's own class: no value import of war-spinner.js, and subclass properties count.
    for (const key of (
      this.constructor as typeof LitElement
    ).elementProperties.keys() as Iterable<string>) {
      if (Object.prototype.hasOwnProperty.call(this, key)) {
        preUpgrade[key] = (this as unknown as Record<string, unknown>)[key];
        delete (this as unknown as Record<string, unknown>)[key];
      }
    }
    PRE_UPGRADE_VALUES.set(this, preUpgrade);
    this.type = 'ring';
    this.size = 'md';
    this.variant = 'primary';
    this.theme = 'auto';
    this.showCard = false;
    this.strokeWidth = DEFAULT_STROKE_WIDTH;
    this.strokeCap = 'round';
    this.track = true;
    this.trackOpacity = 1;
    this.gradient = false;
    this.gradientAngle = 0;
    this.speed = 1;
    this.spinDirection = 'cw';
    this.phase = 0;
    this.messageInterval = DEFAULT_MESSAGE_INTERVAL_MS;
    this.inline = false;
    this.fill = false;
    this.label = 'Loading';
  }
}
