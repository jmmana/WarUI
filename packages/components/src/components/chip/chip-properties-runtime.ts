import type { PropertyDeclarations } from 'lit';

import { WarElement } from '../../base/war-element.js';

import {
  DEFAULT_CHIP_RENDER_BUDGET_MS,
  type WarChipErrorState,
  type WarChipFeatureState,
} from './chip-reliability.js';

import { defaultTrue } from './chip-constants.js';

/** Declares the performance, partial-data and fault properties of the chip. */
export abstract class WarChipRuntimeProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points', reflect: true },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    animated: { attribute: 'animated', converter: defaultTrue },
    paused: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    lazy: { attribute: 'lazy', converter: defaultTrue },
    loading: { type: Boolean, reflect: true },
    partial: { type: Boolean, reflect: true },
    emptyContent: { attribute: 'empty-content' },
    invalidContent: { attribute: 'invalid-content' },
    partialContent: { attribute: 'partial-content' },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size', reflect: true },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    clock: { attribute: false },
    formatter: { attribute: false },
    labelFormatter: { attribute: false },
    focusReturn: { attribute: false },
    errorInfo: { state: true },
    compact: { state: true },
    partsReady: { state: true },
    featureStates: { state: true },
  };

  declare renderBudget: number;
  declare maxPoints: number;
  declare sampling: 'cap' | 'compact' | 'round' | 'window';
  declare windowing: boolean;
  declare animated: boolean;
  declare paused: boolean;
  declare lazyParts: boolean;
  declare lazy: boolean;
  declare loading: boolean;
  declare partial: boolean;
  declare emptyContent: string | undefined;
  declare invalidContent: string | undefined;
  declare partialContent: string | undefined;
  declare resizeMode: 'none' | 'observe' | 'adapt';
  declare minSize: number;
  declare fixedLocale: string | undefined;
  declare clock:
    | {
        now(): number;
        setTimeout(callback: () => void, delay: number): unknown;
        clearTimeout(handle: unknown): void;
      }
    | undefined;
  declare formatter: ((count: number) => string) | undefined;
  declare labelFormatter: ((label: string) => string) | undefined;
  declare focusReturn: HTMLElement | undefined;
  declare protected errorInfo: WarChipErrorState | undefined;
  declare protected compact: boolean;
  declare protected partsReady: boolean;
  declare protected featureStates: Record<string, WarChipFeatureState>;

  constructor() {
    super();
    this.renderBudget = DEFAULT_CHIP_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'cap';
    this.windowing = false;
    this.animated = true;
    this.paused = false;
    this.lazyParts = false;
    this.lazy = true;
    this.loading = false;
    this.partial = false;
    this.resizeMode = 'none';
    this.minSize = 0;
    this.compact = false;
    this.partsReady = true;
    this.featureStates = {};
  }
}
