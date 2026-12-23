import { type PropertyDeclarations } from 'lit';
import { DividerBaseBehavior3 } from './divider-base-behavior-3.js';

/** Reactive properties group 1 of the divider. */
export class DividerProperties1 extends DividerBaseBehavior3 {
  static override properties: PropertyDeclarations = {
    orientation: { reflect: true },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    numberFormat: { attribute: false },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    pseudoLocale: { attribute: 'pseudo-locale', reflect: true },
    bidi: { reflect: true },
    lineStyle: { attribute: 'line-style', reflect: true },
    thickness: { reflect: true },
    length: { reflect: true },
    align: { reflect: true },
    tone: { reflect: true },
    opacity: { reflect: true },
    gradient: { reflect: true },
    inset: { reflect: true },
    spacing: { reflect: true },
    cap: { reflect: true },
    hairline: { type: Boolean, reflect: true },
    drawIn: { type: Boolean, attribute: 'draw-in', reflect: true },
    label: { reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    labelOffset: { attribute: 'label-offset', reflect: true },
    decorative: { type: Boolean, reflect: true },
    printMode: { attribute: 'print-mode', reflect: true },
    surface: { reflect: true },
    hideWhenEmpty: {
      type: Boolean,
      attribute: 'hide-when-empty',
      reflect: true,
    },
    pattern: { reflect: true },
    loading: { type: Boolean, reflect: true },
    items: { attribute: false },
    theme: { reflect: true },
    density: { reflect: true },
  };

  declare orientation: string;

  declare locale: string | undefined;

  declare numberingSystem: string | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare unitSystem: 'metric' | 'imperial' | undefined;

  declare writingMode: string | undefined;

  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full' | undefined;

  declare bidi: 'isolate' | 'plaintext' | 'none' | undefined;

  declare lineStyle: string;

  declare thickness: string | undefined;

  declare length: string | undefined;

  declare align: string;

  declare tone: string | undefined;

  declare opacity: string | undefined;

  declare gradient: string;

  declare inset: string;

  declare spacing: string;

  declare cap: string;

  declare pattern: string;

  declare hairline: boolean;

  declare drawIn: boolean;

  declare label: string | undefined;

  declare labelPosition: string;

  declare labelOffset: string | undefined;

  declare decorative: boolean;

  declare printMode: string | undefined;

  declare surface: string | undefined;

  declare hideWhenEmpty: boolean;

  declare loading: boolean;

  declare items:
    | readonly (string | { label?: string; tone?: string; hidden?: boolean })[]
    | undefined;

  declare theme: string | undefined;

  declare density: string | undefined;

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.lineStyle = 'solid';
    this.align = 'center';
    this.gradient = 'none';
    this.inset = 'none';
    this.spacing = 'none';
    this.cap = 'butt';
    this.pattern = 'none';
    this.hairline = false;
    this.drawIn = false;
    this.labelPosition = 'center';
    this.decorative = false;
    this.hideWhenEmpty = false;
    this.loading = false;
  }
}
