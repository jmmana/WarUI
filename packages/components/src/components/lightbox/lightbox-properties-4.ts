import { type WarLightboxPalette, type WarLightboxTemplate } from './lightbox-types.js';
import { type WarLightboxAdapter } from './lightbox-model.js';
import { type PropertyDeclarations } from 'lit';
import { LightboxProperties3 } from './lightbox-properties-3.js';

/** Reactive properties group 4 of the lightbox. */
export class LightboxProperties4 extends LightboxProperties3 {
  static override properties: PropertyDeclarations = {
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
    size: { reflect: true },
    density: { reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: {},
    adapter: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    loadFeature: { attribute: false },
    loading: { type: Boolean },
    invalid: { type: Boolean, reflect: true },
    error: {},
    emptyContent: { attribute: 'empty-content' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    testid: { attribute: 'data-testid' },
    clock: { attribute: false },
  };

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

  declare palette: WarLightboxPalette;

  declare size: 'sm' | 'md' | 'lg';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare fontScale: number | null;

  declare nonce: string;

  declare adapter: WarLightboxAdapter<never> | null;

  declare renderBudget: number;

  declare loadFeature: (() => Promise<WarLightboxTemplate>) | null;

  declare loading: boolean;

  declare invalid: boolean;

  declare error: string;

  declare emptyContent: string;

  declare resizeMode: 'auto' | 'none';

  declare minSize: number;

  declare testid: string | null;

  declare clock: (() => number) | null;

  constructor() {
    super();
    this.textAlternative = 'sr-only';
    this.changeSummary = this.showKeymap = false;
    this.keyboardAlternatives = this.showOnFocus = false;
    this.forcedColors = 'auto';
    this.motion = 'auto';
    this.touchTargets = 'auto';
    this.theme = 'auto';
    this.brand = this.nonce = '';
    this.palette = '';
    this.size = 'md';
    this.density = 'comfortable';
    this.fontScale = null;
    this.adapter = null;
    this.renderBudget = 16;
    this.loadFeature = null;
    this.loading = this.invalid = false;
    this.error = this.emptyContent = '';
    this.resizeMode = 'auto';
    this.minSize = 480;
    this.testid = null;
    this.clock = null;
  }
}
