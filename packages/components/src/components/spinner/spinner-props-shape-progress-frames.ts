import type { PropertyDeclarations } from 'lit';
import { attributeUnlessFalse } from './spinner-constants.js';
import { SpinnerPropsAppearanceMotion } from './spinner-props-appearance-motion.js';

export class SpinnerPropsShapeProgressFrames extends SpinnerPropsAppearanceMotion {
  static override properties: PropertyDeclarations = {
    spinning: {
      reflect: true,
      converter: attributeUnlessFalse,
    },
    arcLength: { type: Number, attribute: 'arc-length' },
    breathe: { type: Boolean, reflect: true },
    dotCount: { type: Number, attribute: 'dot-count' },
    dotMotion: { attribute: 'dot-motion' },
    barCount: { type: Number, attribute: 'bar-count' },
    barWidth: { type: Number, attribute: 'bar-width' },
    phaseDelay: { type: Number, attribute: 'phase-delay' },
    barLayout: { attribute: 'bar-layout' },
    rippleCount: { type: Number, attribute: 'ripple-count' },
    interval: { type: Number },
    orbits: { type: Number },
    orbitSpeeds: { attribute: 'orbit-speeds' },
    determinate: { type: Boolean, reflect: true },
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    showValue: { type: Boolean, attribute: 'show-value' },
    valueFormat: { attribute: 'value-format' },
    labelPosition: { attribute: 'label-position' },
    segments: { type: Number },
    activeSegments: { type: Number, attribute: 'active-segments' },
    segmentGap: { type: Number, attribute: 'segment-gap' },
    artworkMotion: { attribute: 'artwork-motion' },
    src: {},
    imageMotion: { attribute: 'image-motion' },
    revealProgress: { type: Boolean, attribute: 'reveal-progress' },
    frameInterval: { type: Number, attribute: 'frame-interval' },
    frames: {},
    active: { reflect: true, converter: attributeUnlessFalse },
    name: { reflect: true },
    timeout: { type: Number },
    paused: { type: Boolean, reflect: true },
    pausedText: { attribute: 'paused-text' },
    outcome: { reflect: true },
    outcomeDuration: { type: Number, attribute: 'outcome-duration' },
  };

  declare spinning: boolean;

  declare arcLength: number;

  declare breathe: boolean;

  declare dotCount: number;

  declare dotMotion: string;

  declare barCount: number;

  declare barWidth: number;

  declare phaseDelay: number;

  declare barLayout: string;

  declare rippleCount: number;

  declare interval: number;

  declare orbits: number;

  declare orbitSpeeds: string | readonly number[] | undefined;

  declare determinate: boolean;

  declare value: number;

  declare min: number;

  declare max: number;

  declare transitionDuration: number | undefined;

  declare showValue: boolean;

  declare valueFormat: string | undefined;

  declare labelPosition: string;

  declare segments: number;

  declare activeSegments: number;

  declare segmentGap: number;

  declare artworkMotion: string;

  declare src: string | undefined;

  declare imageMotion: string;

  declare revealProgress: boolean;

  declare frameInterval: number;

  declare frames: string | readonly string[] | undefined;

  declare active: boolean;

  declare name: string;

  declare timeout: number | undefined;

  declare paused: boolean;

  declare pausedText: string;

  declare outcome: string | undefined;

  declare outcomeDuration: number | undefined;

  constructor() {
    super();
    this.spinning = true;
    this.arcLength = 90;
    this.breathe = false;
    this.dotCount = 3;
    this.dotMotion = 'bounce';
    this.barCount = 5;
    this.barWidth = 12;
    this.phaseDelay = 120;
    this.barLayout = 'linear';
    this.rippleCount = 2;
    this.interval = 800;
    this.orbits = 2;
    this.determinate = false;
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.showValue = false;
    this.labelPosition = 'center';
    this.segments = 0;
    this.activeSegments = 0;
    this.segmentGap = 8;
    this.artworkMotion = 'rotate';
    this.imageMotion = 'fade';
    this.revealProgress = false;
    this.frameInterval = 80;
    this.active = true;
    this.name = '';
    this.paused = false;
    this.pausedText = 'paused';
  }
}
