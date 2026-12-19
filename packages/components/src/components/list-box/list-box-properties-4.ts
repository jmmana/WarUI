import { defaultTrueConverter } from '../../base/converters.js';
import { type WarListBoxPalette, type WarListBoxItemTemplate } from './list-box-types.js';
import { type WarListBoxAdapter } from './list-box-model.js';
import { type PropertyDeclarations } from 'lit';
import { ListBoxProperties3 } from './list-box-properties-3.js';

/** Reactive properties group 4 of the list-box. */
export class ListBoxProperties4 extends ListBoxProperties3 {
  static override properties: PropertyDeclarations = {
    unitSystem: { attribute: 'unit-system' },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    bidi: {},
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
    loadFeature: { attribute: false },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    testid: { attribute: 'data-testid' },
    clock: { attribute: false },
  };

  declare unitSystem: 'metric' | 'imperial';

  declare abbreviate: boolean;

  declare pseudoLocale: boolean;

  declare bidi: 'auto' | 'isolate' | 'off';

  declare writingMode: 'horizontal-tb' | 'vertical-rl';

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

  declare palette: WarListBoxPalette;

  declare fontScale: number | null;

  declare nonce: string;

  declare adapter: WarListBoxAdapter<never> | null;

  declare renderBudget: number;

  declare lazyParts: boolean;

  declare loadFeature: (() => Promise<WarListBoxItemTemplate>) | null;

  declare resizeMode: 'auto' | 'none';

  declare minSize: number;

  declare testid: string | null;

  declare clock: (() => number) | null;

  constructor() {
    super();
    this.unitSystem = 'metric';
    this.abbreviate = this.pseudoLocale = false;
    this.bidi = 'auto';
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
    this.brand = this.nonce = '';
    this.palette = '';
    this.fontScale = null;
    this.adapter = null;
    this.renderBudget = 16;
    this.lazyParts = false;
    this.loadFeature = null;
    this.resizeMode = 'auto';
    this.minSize = 220;
    this.testid = null;
    this.clock = null;
  }
}
