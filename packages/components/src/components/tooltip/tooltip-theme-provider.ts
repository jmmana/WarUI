import { type WarTooltipScheme, parseScheme, parseTooltipTokens } from './tooltip-theme-model.js';

// ---- Scoped themes -----------------------------------------------------------

export interface TooltipThemeProviderOptions {
  theme?: WarTooltipScheme;
  density?: 'compact' | 'comfortable' | 'spacious';
  tokens?: Readonly<Record<string, string>>;
}


const REGION_VALUE = {
  compact: 'compact',
  comfortable: 'normal',
  spacious: 'comfortable',
} as const;


/**
 * Applies a theme to one region (a card, a dialog) without touching `:root`.
 * Tooltips below it, and the bubbles they portal, follow the nearest region.
 * Only tokens that differ from what the region already inherits are written.
 */
export class TooltipThemeProvider {
  #written = new Set<string>();
  #isThemeOwned = false;
  #isDensityOwned = false;
  constructor(
    readonly target: HTMLElement,
    options: TooltipThemeProviderOptions = {},
  ) {
    this.apply(options);
  }

  /** Names of the tokens currently written on the region. */
  get writtenTokens(): readonly string[] {
    return [...this.#written];
  }

  apply(options: TooltipThemeProviderOptions): readonly string[] {
    const { target } = this;
    const theme = parseScheme(options.theme ?? null);
    if (theme) {
      target.setAttribute('data-war-theme', theme);
      this.#isThemeOwned = true;
    } else if (this.#isThemeOwned) {
      target.removeAttribute('data-war-theme');
      this.#isThemeOwned = false;
    }
    if (options.density && options.density in REGION_VALUE) {
      target.setAttribute('data-war-density', REGION_VALUE[options.density]);
      this.#isDensityOwned = true;
    } else if (this.#isDensityOwned) {
      target.removeAttribute('data-war-density');
      this.#isDensityOwned = false;
    }
    const wanted = parseTooltipTokens(options.tokens);
    const inherited = target.parentElement
      ? target.ownerDocument.defaultView?.getComputedStyle(target.parentElement)
      : undefined;
    for (const name of [...this.#written])
      if (!(name in wanted)) {
        target.style.removeProperty(name);
        this.#written.delete(name);
      }
    for (const [name, value] of Object.entries(wanted)) {
      if (inherited?.getPropertyValue(name).trim() === value) {
        if (this.#written.delete(name)) target.style.removeProperty(name);
      } else {
        target.style.setProperty(name, value);
        this.#written.add(name);
      }
    }
    return this.writtenTokens;
  }

  /** Removes everything this provider wrote. */
  release(): void {
    this.apply({});
  }
}
