import type { PropertyDeclarations } from 'lit';

import { WarElement } from '../../base/war-element.js';

import { defaultTrueConverter } from '../slider/slider-model.js';

import { type WarRangeSliderAdapter } from './range-slider-model.js';

import { type WarRangeSliderPalette, type WarRangeSliderTextFormat } from './range-slider-types.js';

/** Writing mode, announcements, accessibility, theme, brand and rendering properties of the range slider. */
export abstract class WarRangeSliderBaseThemeProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    announce: { converter: defaultTrueConverter },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    changeSummary: { type: Boolean, attribute: 'change-summary' },
    showKeymap: { type: Boolean, attribute: 'show-keymap' },
    keyboardAlternatives: { type: Boolean, attribute: 'keyboard-alternatives' },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    forcedColors: { attribute: 'forced-colors' },
    motion: {},
    touchTargets: { attribute: 'touch-targets' },
    theme: {},
    brand: {},
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: {},
    adapter: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    loadFormatter: { attribute: false },
    emptyContent: { attribute: 'empty-content' },
    testid: { attribute: 'data-testid' },
    clock: { attribute: false },
  };

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare lineHeight: number | null;
  declare announce: boolean;
  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';
  declare textAlternative: 'sr-only' | 'visible' | 'hidden';
  declare changeSummary: boolean;
  declare showKeymap: boolean;
  declare keyboardAlternatives: boolean;
  declare showOnFocus: boolean;
  declare forcedColors: 'auto' | 'active';
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: 'auto' | 'comfortable' | 'large';
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare brand: string;
  declare palette: WarRangeSliderPalette;
  declare fontScale: number | null;
  declare nonce: string;
  declare adapter: WarRangeSliderAdapter<never> | null;
  declare renderBudget: number;
  declare lazyParts: boolean;
  declare loadFormatter: (() => Promise<WarRangeSliderTextFormat>) | null;
  declare emptyContent: string;
  declare testid: string | null;
  declare clock: (() => number) | null;

  constructor() {
    super();
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.announce = true;
    this.announceLevel = 'normal';
    this.textAlternative = 'sr-only';
    this.changeSummary = this.showKeymap = false;
    this.keyboardAlternatives = this.showOnFocus = false;
    this.forcedColors = 'auto';
    this.motion = 'auto';
    this.touchTargets = 'auto';
    this.theme = 'auto';
    this.brand = '';
    this.palette = '';
    this.fontScale = null;
    this.nonce = '';
    this.adapter = null;
    this.renderBudget = 16;
    this.lazyParts = false;
    this.loadFormatter = null;
    this.emptyContent = '';
    this.testid = null;
    this.clock = null;
  }
}
