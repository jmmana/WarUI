import { type PropertyDeclarations } from 'lit';
import { BackdropAppearancePropertiesBase } from './backdrop-base-appearance-properties.js';

/** Declares the locale, theme, accessibility and focus properties of the backdrop. */
export class BackdropLocalePropertiesBase extends BackdropAppearancePropertiesBase {
  static override properties: PropertyDeclarations = {
    messages: { attribute: false },
    pseudo: { type: Boolean, reflect: true },
    locale: { reflect: true },
    textDirection: { attribute: 'direction', reflect: true },
    numberFormat: { attribute: 'number-format' },
    numberingSystem: { attribute: 'numbering-system' },
    eta: {},
    etaMode: { attribute: 'eta-mode' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    amount: { type: Number },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    showCount: { type: Boolean, attribute: 'show-count' },
    maxLabel: { type: Number, attribute: 'max-label' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    size: { reflect: true },
    label: { reflect: true },
    description: { reflect: true },
    textAlt: { attribute: 'text-alt', reflect: true },
    verbosity: { reflect: true },
    motion: { reflect: true },
    trapFocus: { type: Boolean, attribute: 'trap-focus' },
    focusFallback: { attribute: 'focus-fallback' },
    closeHint: { attribute: 'close-hint' },
    hintOpen: { state: true },
    edge: { reflect: true },
    adaptiveDim: { type: Number, attribute: 'adaptive-dim' },
    adaptiveThreshold: { type: Number, attribute: 'adaptive-threshold' },
    tour: { attribute: false },
    tourStep: { type: Number, attribute: 'tour-step' },
    focusContent: { type: Boolean, attribute: 'focus-content' },
    focusTarget: { attribute: 'focus-target' },
    inertPage: { type: Boolean, attribute: 'inert-page' },
    inertScope: { attribute: 'inert-scope' },
    portal: { type: Boolean },
    routeRule: { attribute: 'route-rule' },
    print: { reflect: true },
    lightDim: { state: true },
  };

  declare messages: Readonly<Record<string, string>> | undefined;

  declare pseudo: boolean;

  declare locale: string | undefined;

  declare textDirection: 'auto' | 'ltr' | 'rtl';

  declare numberFormat: 'standard' | 'compact';

  declare numberingSystem: string | undefined;

  declare eta: string | number | Date | undefined;

  declare etaMode: 'absolute' | 'relative';

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare amount: number | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare unitSystem: 'metric' | 'imperial';

  declare showCount: boolean;

  declare maxLabel: number | undefined;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare size: 'sm' | 'md' | 'lg';

  declare label: string | undefined;

  declare description: string | undefined;

  declare textAlt: 'visible' | 'sr' | undefined;

  declare verbosity: 'off' | 'brief' | 'verbose';

  declare motion: 'auto' | 'reduce' | 'full';

  declare trapFocus: boolean;

  declare focusFallback: string | undefined;

  declare closeHint: string | undefined;

  declare protected hintOpen: boolean;

  declare edge: 'start' | 'end' | 'top' | 'bottom' | undefined;

  declare adaptiveDim: number | undefined;

  declare adaptiveThreshold: number;

  declare tour:
    readonly { target: string; title?: string; text?: string }[] | undefined;

  declare tourStep: number;

  declare focusContent: boolean;

  declare focusTarget: string | undefined;

  declare inertPage: boolean;

  declare inertScope: string | undefined;

  declare portal: boolean;

  declare routeRule: 'keep' | 'close';

  declare print: 'hide' | 'show' | undefined;

  declare protected lightDim: number | undefined;

  constructor() {
    super();
    this.pseudo = false;
    this.textDirection = 'auto';
    this.numberFormat = 'standard';
    this.etaMode = 'absolute';
    this.unitSystem = 'metric';
    this.showCount = false;
    this.writingMode = 'horizontal-tb';
    this.theme = 'auto';
    this.density = 'comfortable';
    this.size = 'md';
    this.verbosity = 'brief';
    this.motion = 'auto';
    this.trapFocus = false;
    this.hintOpen = false;
    this.adaptiveThreshold = 40000;
    this.tourStep = 0;
    this.focusContent = false;
    this.inertPage = false;
    this.portal = false;
    this.routeRule = 'keep';
  }
}
