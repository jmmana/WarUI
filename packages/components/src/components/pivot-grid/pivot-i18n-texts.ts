import { formatA11y } from './pivot-a11.js';
import { type WarPivotGridPseudoOptions, pseudoLocalize } from './pivot-i18n-pseudo.js';
import { localeChain, PACKS } from './pivot-i18n-locale-pack.js';

export interface WarPivotGridTextOptions {
  locale: string;
  fallbackLocales?: readonly string[];
  overrides?: Partial<Record<string, string>>;
  missingKeyHandler?: (key: string, locale: string) => string | undefined;
  pseudo?: WarPivotGridPseudoOptions;
}


/** Resolves keys through overrides, the locale chain and the English pack. */
export class WarPivotGridTexts {
  readonly missing = new Set<string>();
  constructor(private opts: WarPivotGridTextOptions) {}
  configure(opts: WarPivotGridTextOptions): void {
    this.opts = opts;
  }
  get locale(): string {
    return this.opts.locale;
  }

  text(key: string, params: Record<string, string | number> = {}): string {
    const o = this.opts;
    const loc = o.locale.toLowerCase();
    const pseudo = loc === 'qps-ploc' || loc === 'qps-plocm';
    const chain = pseudo ? ['en'] : localeChain(o.locale, o.fallbackLocales);
    let template = o.overrides?.[key];
    if (template === undefined)
      for (const c of chain) {
        const t = PACKS.get(c)?.[key];
        if (t !== undefined) {
          template = t;
          break;
        }
      }
    if (template === undefined) {
      this.missing.add(key);
      const handled = o.missingKeyHandler?.(key, o.locale);
      return handled ?? key;
    }
    const formatLocale = pseudo ? 'en' : o.locale;
    const out = formatA11y(template, params, safeLocale(formatLocale));
    return pseudo
      ? pseudoLocalize(out, loc === 'qps-plocm', o.pseudo?.expansion ?? 0.3)
      : out;
  }

  keys(): string[] {
    return [...this.missing];
  }
}


export function safeLocale(l: string): string {
  try {
    return Intl.getCanonicalLocales(l)[0] ?? 'en';
  } catch {
    return 'en';
  }
}
