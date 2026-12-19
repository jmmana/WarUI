import { NumericBaseInputProperties } from './numeric-base-input-properties.js';
import { text } from './numeric-state.js';
import { parse, display } from './numeric-formula.js';
import { spinner } from './numeric-render.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de presentación, spinners, barra de rango, etiquetas, tooltips y temas de `WarNumericTextBox`. */
export class NumericBaseUiProperties extends NumericBaseInputProperties {
  static override properties: PropertyDeclarations = {
    notice: { state: true },
    badInput: { state: true },
    dirty: { type: Boolean, reflect: true },
    touched: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    warning: { type: Boolean, reflect: true },
    submitFormat: { attribute: 'submit-format' },
    controlled: { type: Boolean },
    cell: { type: Boolean, reflect: true },
    formula: {},
    linkedFields: { attribute: 'linked-fields' },
    pairWith: { attribute: 'pair-with' },
    convertTo: { attribute: 'convert-to' },
    rates: {
      converter: (text: string | null) => {
        try {
          return text
            ? (JSON.parse(text) as Record<string, number>)
            : undefined;
        } catch {
          return undefined;
        }
      },
    },
    persistKey: { attribute: 'persist-key' },
    interaction: { type: Boolean },
    testing: { type: Boolean, reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    startAdornment: { attribute: 'start-adornment' },
    endAdornment: { attribute: 'end-adornment' },
    spinnerStyle: { attribute: 'spinner-style', reflect: true },
    width: { reflect: true },
    digits: { type: Number },
    inline: { type: Boolean, reflect: true },
    signColors: { type: Boolean, attribute: 'sign-colors' },
    sign: { reflect: true },
    thresholds: {},
    band: { type: Number, reflect: true },
    animateChanges: { type: Boolean, attribute: 'animate' },
    duration: { type: Number },
    motion: {},
    density: { reflect: true },
    caption: {},
    showRange: { type: Boolean, attribute: 'show-range' },
    shown: { state: true },
    announce: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
  };

  declare private notice: string;

  declare private badInput: boolean;

  declare dirty: boolean;

  declare touched: boolean;

  declare invalid: boolean;

  declare warning: boolean;

  declare submitFormat: 'raw' | 'display' | 'minor';

  declare controlled: boolean;

  declare cell: boolean;

  declare formula: string;

  declare linkedFields: string;

  declare pairWith: string;

  declare convertTo: string;

  declare rates: Record<string, number> | undefined;

  declare persistKey: string;

  declare interaction: boolean;

  declare testing: boolean;

  declare labelPosition: 'top' | 'start' | 'floating' | 'hidden';

  declare startAdornment: string;

  declare endAdornment: string;

  declare spinnerStyle: 'inline' | 'stacked' | 'split';

  declare width: 'auto' | 'content' | 'full';

  declare digits: number;

  declare inline: boolean;

  declare signColors: boolean;

  declare sign: '' | 'positive' | 'negative' | 'zero';

  declare thresholds: string;

  declare band: number;

  declare animateChanges: boolean;

  declare duration: number;

  declare motion: 'auto' | 'reduce' | 'full';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare caption: string;

  declare showRange: boolean;

  declare private shown: number | null;

  declare announce: boolean;

  declare announceLevel: 'polite' | 'assertive';

  constructor() {
    super();
    this.notice = '';
    this.badInput = false;
    this.dirty = false;
    this.touched = false;
    this.invalid = false;
    this.warning = false;
    this.submitFormat = 'raw';
    this.controlled = false;
    this.cell = false;
    this.formula = '';
    this.linkedFields = '';
    this.pairWith = '';
    this.convertTo = '';
    this.interaction = false;
    this.testing = false;
    this.labelPosition = 'top';
    this.startAdornment = '';
    this.endAdornment = '';
    this.spinnerStyle = 'inline';
    this.width = 'auto';
    this.digits = 0;
    this.inline = false;
    this.signColors = false;
    this.sign = '';
    this.thresholds = '';
    this.band = 0;
    this.animateChanges = false;
    this.duration = 400;
    this.motion = 'auto';
    this.density = 'comfortable';
    this.caption = '';
    this.showRange = false;
    this.shown = null;
    this.announce = false;
    this.announceLevel = 'polite';
  }
}
