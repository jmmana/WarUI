import type { PropertyDeclarations } from 'lit';
import { MenuBarBaseStateProperties } from './menu-bar-base-state-properties.js';

/** Theme, locale and brand properties of the menu bar. */
export abstract class MenuBarBaseThemeProperties extends MenuBarBaseStateProperties {
  static override properties: PropertyDeclarations = {
    theme: { reflect: true },

    motion: { reflect: true },

    messages: { attribute: false },

    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },

    numberingSystem: { attribute: 'numbering-system' },

    testId: { attribute: 'test-id' },

    clock: { attribute: false },

    brand: {},

    palette: {},

    inputMode: { attribute: 'input-mode' },
  };


  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare motion: 'auto' | 'reduce' | 'full';

  declare messages: Record<string, string> | undefined;

  declare pseudoLocale: boolean;

  declare numberingSystem: string;

  declare testId: string;

  declare clock: (() => number) | undefined;

  /** Brand colour (`#hex`) or JSON `{color, radius, font, scheme}`: builds a full theme with contrast checks. */
  declare brand: string;

  /** Palette name or comma separated `#hex` colours for the accent and highlight. */
  declare palette: string;

  /** `auto` follows the pointer type of each interaction; `touch` or `pointer` force it. */
  declare inputMode: 'auto' | 'touch' | 'pointer';

  /** Sets the default values of the theme properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      theme: 'auto',
      motion: 'auto',
      pseudoLocale: false,
      numberingSystem: '',
      testId: '',
      brand: '',
      palette: '',
      inputMode: 'auto',
    } satisfies Partial<Record<string, unknown>>);
  }

}
