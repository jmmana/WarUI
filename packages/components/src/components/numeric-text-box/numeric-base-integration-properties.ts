import { NumericBaseUiProperties } from './numeric-base-ui-properties.js';
import { focus } from './numeric-lifecycle.js';
import { text, model } from './numeric-state.js';
import { render } from './numeric-render.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de fórmulas, pares, persistencia, conversión, streaming y diagnóstico de `WarNumericTextBox`. */
export class NumericBaseIntegrationProperties extends NumericBaseUiProperties {
  static override properties: PropertyDeclarations = {
    textAlternative: { attribute: 'text-alternative' },
    posInSet: { type: Number, attribute: 'aria-posinset' },
    setSize: { type: Number, attribute: 'aria-setsize' },
    keyboardAlternatives: { type: Boolean, attribute: 'keyboard-alternatives' },
    tooltip: {},
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    touchTargets: { attribute: 'touch-targets' },
    touch: { type: Boolean, reflect: true },
    clock: { attribute: false },
    hovered: { state: true },
    tokens: { attribute: false },
    brand: {},
    theme: { reflect: true },
    colorScale: { attribute: 'color-scale' },
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    dateFormat: { attribute: 'date-format' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    bidi: {},
    isolate: { type: Boolean, reflect: true },
    messageFormat: { attribute: 'message-format' },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    fixedLocale: { type: Boolean, attribute: 'fixed-locale' },
    adapter: { attribute: false },
    perf: { type: Boolean },
    renderBudget: { type: Number, attribute: 'render-budget' },
    errorState: { attribute: false },
    emptyContent: { attribute: 'empty-content' },
    loading: { type: Boolean, reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    compact: { type: Boolean, reflect: true },
  };

  declare textAlternative: string;

  declare posInSet: number | undefined;

  declare setSize: number | undefined;

  declare keyboardAlternatives: boolean;

  declare tooltip: string;

  declare showOnFocus: boolean;

  declare forcedColors: boolean;

  declare touchTargets: 'auto' | 'on' | 'off';

  declare touch: boolean;

  declare clock: (() => number) | undefined;

  declare private hovered: boolean;

  declare tokens: Record<string, string> | undefined;

  declare brand: string;

  declare theme: '' | 'light' | 'dark' | 'auto' | 'high-contrast';

  declare colorScale: '' | 'sequential' | 'diverging';

  declare palette: 'primary' | 'success' | 'warning' | 'danger';

  declare fontScale: number;

  declare dateFormat: 'short' | 'medium' | 'long' | 'full';

  declare calendar: string;

  declare timeZone: string;

  declare bidi: '' | 'auto' | 'ltr' | 'rtl';

  declare isolate: boolean;

  declare messageFormat: string;

  declare abbreviate: boolean;

  declare pseudoLocale: boolean;

  declare writingMode: '' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare lineHeight: number;

  declare fixedLocale: boolean;

  declare adapter:
    | {
        toModel(value: number | null): unknown;
        fromModel(model: unknown): number | null;
      }
    | undefined;

  /** Maps between the number and the shape of an application model. */
  declare perf: boolean;

  declare renderBudget: number;

  /** Message of the last error thrown by a custom function; empty when healthy. */
  declare errorState: string;

  declare emptyContent: string;

  declare loading: boolean;

  declare resizeMode: 'fixed' | 'fluid';

  declare minSize: number;

  declare compact: boolean;

  constructor() {
    super();
    this.textAlternative = '';
    this.keyboardAlternatives = false;
    this.tooltip = '';
    this.showOnFocus = false;
    this.forcedColors = false;
    this.touchTargets = 'auto';
    this.touch = false;
    this.hovered = false;
    this.brand = '';
    this.theme = '';
    this.colorScale = '';
    this.palette = 'primary';
    this.fontScale = 1;
    this.dateFormat = 'medium';
    this.calendar = '';
    this.timeZone = '';
    this.bidi = '';
    this.isolate = false;
    this.messageFormat = '';
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.writingMode = '';
    this.lineHeight = 0;
    this.fixedLocale = false;
    this.perf = false;
    this.renderBudget = 16;
    this.errorState = '';
    this.emptyContent = '';
    this.loading = false;
    this.resizeMode = 'fixed';
    this.minSize = 0;
    this.compact = false;
  }
}
