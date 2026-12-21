import type { PropertyDeclarations } from 'lit';


import { DEFAULT_EASING, adaptiveDuration } from './scroll-motion.js';

import { BackToTopBaseRender } from './back-to-top-base-render.js';

/** Declares the first group of properties of the war component: BackToTopPropertiesPlacement. */
export abstract class BackToTopPropertiesPlacement extends BackToTopBaseRender {
  static override properties: PropertyDeclarations = {
    container: { reflect: true },
    threshold: {},
    showOnUp: { type: Boolean, attribute: 'show-on-up' },
    upTolerancePx: { type: Number, attribute: 'up-tolerance-px' },
    delayMs: { type: Number, attribute: 'delay-ms' },
    transition: { reflect: true },
    visible: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    minPageRatio: { type: Number, attribute: 'min-page-ratio' },
    avoidFooter: { attribute: 'avoid-footer' },
    footerOffsetPx: { type: Number, attribute: 'footer-offset-px' },
    footerBehavior: { attribute: 'footer-behavior' },
    showIn: { attribute: 'show-in' },
    showOnJump: { type: Boolean, attribute: 'show-on-jump' },
    viewportMode: { attribute: 'viewport-mode' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    durationMs: { type: Number, attribute: 'duration-ms' },
    easing: {},
    adaptiveDuration: { type: Boolean, attribute: 'adaptive-duration' },
    speedPxPerMs: { type: Number, attribute: 'speed-px-per-ms' },
    minDurationMs: { type: Number, attribute: 'min-duration-ms' },
    maxDurationMs: { type: Number, attribute: 'max-duration-ms' },
    interruptible: {
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    target: {},
    offsetPx: { type: Number, attribute: 'offset-px' },
    focusTarget: { attribute: 'focus-target' },
    hashMode: { attribute: 'hash-mode' },
    hashHistory: { attribute: 'hash-history' },
    scrollAncestors: { type: Boolean, attribute: 'scroll-ancestors' },
  };
  declare container: string | Element | null | undefined;
  declare threshold: string | number;
  declare showOnUp: boolean;
  declare upTolerancePx: number;
  declare delayMs: number;
  declare transition: 'fade' | 'slide' | 'scale' | 'none';
  declare visible: boolean | undefined;
  declare minPageRatio: number;
  declare avoidFooter: string | undefined;
  declare footerOffsetPx: number;
  declare footerBehavior: 'lift' | 'hide';
  declare showIn: string | undefined;
  declare showOnJump: boolean;
  declare viewportMode: 'layout' | 'visual' | 'stable';
  declare scrollBehavior: 'smooth' | 'auto';
  declare durationMs: number;
  declare easing: string;
  declare adaptiveDuration: boolean;
  declare speedPxPerMs: number;
  declare minDurationMs: number;
  declare maxDurationMs: number;
  declare interruptible: boolean;
  declare target: string | Element | null | undefined;
  declare offsetPx: number;
  declare focusTarget: string | undefined;
  declare hashMode: 'keep' | 'clear' | 'set';
  declare hashHistory: 'replace' | 'push';
  declare scrollAncestors: boolean;
  constructor() {
    super();
    this.threshold = 300;
    this.showOnUp = false;
    this.upTolerancePx = 8;
    this.delayMs = 0;
    this.transition = 'fade';
    this.minPageRatio = 0;
    this.footerOffsetPx = 16;
    this.footerBehavior = 'lift';
    this.showOnJump = false;
    this.viewportMode = 'layout';
    this.scrollBehavior = 'smooth';
    this.durationMs = 0;
    this.easing = DEFAULT_EASING;
    this.adaptiveDuration = false;
    this.speedPxPerMs = 2;
    this.minDurationMs = 200;
    this.maxDurationMs = 1000;
    this.interruptible = true;
    this.offsetPx = 0;
    this.hashMode = 'keep';
    this.hashHistory = 'replace';
    this.scrollAncestors = false;
  }
}
