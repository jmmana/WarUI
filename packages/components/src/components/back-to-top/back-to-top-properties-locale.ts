import type { PropertyDeclarations } from 'lit';


import { DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS, type WarBackToTopClock } from './back-to-top-reliability.js';

import { enabledAttribute } from './back-to-top-constants.js';

import { BackToTopPropertiesAppearance } from './back-to-top-properties-appearance.js';

/** Declares the first group of properties of the war component: BackToTopPropertiesLocale. */
export abstract class BackToTopPropertiesLocale extends BackToTopPropertiesAppearance {
  static override properties: PropertyDeclarations = {
    lineHeight: { type: Number, attribute: 'line-height' },
    changeSummary: { state: true },
    theme: { reflect: true },
    density: { reflect: true },
    colorScale: { attribute: 'color-scale', reflect: true },
    nonce: {},
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points', reflect: true },
    sampling: { reflect: true },
    windowOffset: { type: Number, attribute: 'window-offset' },
    animated: { converter: enabledAttribute, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    lazy: { converter: enabledAttribute },
    emptyMessage: { attribute: 'empty-message' },
    invalid: { converter: enabledAttribute, reflect: true },
    invalidMessage: { attribute: 'invalid-message' },
    partial: { type: Boolean, reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    diagnosticsEnabled: { type: Boolean, attribute: 'diagnostics-enabled' },
    clock: { attribute: false },
    focusReturn: { attribute: false },
    lift: { state: true },
    ratio: { state: true },
    announcement: { state: true },
    isTooltipOpen: { state: true },
    isConfirming: { state: true },
  };
  declare private ratio: number;
  declare private announcement: string;
  declare lineHeight: number;
  declare private changeSummary: string;
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare colorScale: 'accessible' | 'sequential' | 'diverging' | 'warm' | 'cool';
  declare nonce: string;
  declare renderBudget: number;
  declare maxPoints: number;
  declare sampling: 'cap' | 'compact' | 'round' | 'window';
  declare windowOffset: number;
  declare animated: boolean;
  declare lazyParts: boolean;
  declare lazy: boolean;
  declare emptyMessage: string;
  declare invalid: boolean;
  declare invalidMessage: string;
  declare partial: boolean;
  declare resizeMode: 'none' | 'observe' | 'adapt';
  declare minSize: number;
  declare fixedLocale: string;
  declare diagnosticsEnabled: boolean;
  declare clock: WarBackToTopClock | undefined;
  declare focusReturn: HTMLElement | undefined;
  declare private isTooltipOpen: boolean;
  declare private isConfirming: boolean;
  declare private lift: number;
  constructor() {
    super();
    this.lineHeight = 0;
    this.changeSummary = '';
    this.theme = 'auto';
    this.density = 'comfortable';
    this.colorScale = 'accessible';
    this.nonce = '';
    this.renderBudget = DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'cap';
    this.windowOffset = 0;
    this.animated = true;
    this.lazyParts = false;
    this.lazy = true;
    this.emptyMessage = '';
    this.invalid = false;
    this.invalidMessage = '';
    this.partial = false;
    this.resizeMode = 'none';
    this.minSize = 0;
    this.fixedLocale = '';
    this.diagnosticsEnabled = false;
    this.lift = 0;
    this.ratio = 0;
    this.announcement = '';
    this.isTooltipOpen = false;
    this.isConfirming = false;
  }
}
