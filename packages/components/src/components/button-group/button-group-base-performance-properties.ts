import type { PropertyDeclarations } from 'lit';
import { bool } from './button-group-constants.js';
import { text } from './button-group-slot-content.js';
import {
  type WarButtonGroupErrorState,
  DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS,
} from './button-group-reliability.js';
import { ButtonGroupThemePropertiesBase } from './button-group-base-theme-properties.js';

/** Declares the render budget, windowing, lazy loading, empty, invalid, clock and formatter properties of the button group. */
export class ButtonGroupPerformancePropertiesBase extends ButtonGroupThemePropertiesBase {
  static override properties: PropertyDeclarations = {
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    windowOffset: { type: Number, attribute: 'window-offset' },
    animated: { converter: bool, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    sharedObservers: { converter: bool, attribute: 'shared-observers' },
    lazy: { converter: bool },
    emptyMessage: { attribute: 'empty-content' },
    partial: { type: Boolean, reflect: true },
    partialContent: { attribute: 'partial-content' },
    invalid: { type: Boolean, reflect: true },
    invalidContent: { attribute: 'invalid-content' },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    fixedLocale: { attribute: 'fixed-locale' },
    clock: { attribute: false },
    focusReturn: { attribute: false },
    buttonFormatter: { attribute: false },
    compact: { state: true },
    partsReady: { state: true },
    errorInfo: { state: true },
    loadingFeature: { state: true },
  };

  declare renderBudget: number;

  declare maxPoints: number;

  declare sampling: 'window' | 'sample' | 'cap' | 'compact';

  declare windowing: boolean;

  declare windowOffset: number;

  declare animated: boolean;

  declare lazyParts: boolean;

  declare sharedObservers: boolean;

  declare lazy: boolean;

  declare emptyMessage: string;

  declare partial: boolean;

  declare partialContent: string;

  declare invalid: boolean;

  declare invalidContent: string;

  declare resizeMode: 'none' | 'observe' | 'adapt';

  declare minSize: number;

  declare fixedLocale: string | undefined;

  declare clock:
    { now(): number; setTimeout(callback: () => void, delay: number): unknown; clearTimeout(handle: unknown): void } | undefined;

  declare focusReturn: HTMLElement | null;

  declare buttonFormatter:
    | ((button: HTMLElement, text: string) => string)
    | undefined;

  declare protected compact: boolean;

  declare protected partsReady: boolean;

  declare protected errorInfo: WarButtonGroupErrorState | undefined;

  declare protected loadingFeature: string | null;

  constructor() {
    super();
    this.renderBudget = DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'window';
    this.windowing = false;
    this.windowOffset = 0;
    this.animated = true;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = true;
    this.emptyMessage = '';
    this.partial = false;
    this.partialContent = '';
    this.invalid = false;
    this.invalidContent = '';
    this.resizeMode = 'observe';
    this.minSize = 0;
    this.focusReturn = null;
    this.compact = false;
    this.partsReady = true;
    this.loadingFeature = null;
  }
}
