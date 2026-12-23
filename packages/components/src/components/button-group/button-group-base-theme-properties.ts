import type { PropertyDeclarations } from 'lit';
import { bool } from './button-group-constants.js';
import { ButtonGroupMenuPropertiesBase } from './button-group-base-menu-properties.js';

/** Declares the announcement, motion, theme, density and palette properties of the button group. */
export class ButtonGroupThemePropertiesBase extends ButtonGroupMenuPropertiesBase {
  static override properties: PropertyDeclarations = {
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: bool, reflect: true },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    pointerDisabled: { type: Boolean, attribute: 'pointer-disabled', reflect: true },
    liveMessage: { state: true },
    theme: { reflect: true },
    density: { reflect: true },
    palette: { reflect: true },
    customPalette: { attribute: false },
    fontScale: { type: Number, attribute: 'font-scale' },
    tokens: { attribute: false },
    brand: { attribute: false },
    nonce: {},
  };

  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';

  declare textAlternative: 'hidden' | 'sr-only' | 'visible';

  declare showOnFocus: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  declare forcedColors: boolean;

  declare pointerDisabled: boolean;

  declare protected liveMessage: string;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;

  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  declare palette:
    'blues' | 'orange-blue' | 'okabe-ito' | 'brand' | 'sequential' | 'diverging' | 'categorical' | 'accessible' | undefined;

  declare customPalette: readonly string[] | undefined;

  declare fontScale: number;

  declare tokens: Readonly<Record<string, string>> | undefined;

  declare brand:
    { color: string; radius?: string; font?: string; scheme?: 'light' | 'dark'; borderWidth?: string } | undefined;

  declare nonce: string;

  constructor() {
    super();
    this.announceLevel = 'normal';
    this.textAlternative = 'hidden';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.forcedColors = false;
    this.pointerDisabled = false;
    this.liveMessage = '';
    this.fontScale = 1;
    this.nonce = '';
  }
}
