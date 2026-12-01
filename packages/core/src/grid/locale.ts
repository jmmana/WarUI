import { GridConfigError } from './create-grid.js';

/** Flat catalog of message templates keyed by dotted names. Placeholders look like `{name}`. */
export type GridMessageCatalog = Readonly<Record<string, string>>;

/** Built-in English catalog. It is always available. */
export const gridEnglishCatalog = {
  'column.name': 'Product',
  'column.price': 'Price',
  'column.stock': 'Stock',
  'sort.ascending': 'Sort ascending',
  'sort.descending': 'Sort descending',
  'sort.clear': 'Clear sort',
  'sort.aria': 'Sort by {column}',
  'menu.open': 'Column menu',
  'filter.placeholder': 'Filter products',
  'filter.aria': 'Filter products',
  'pager.next': 'Next',
  'pager.previous': 'Previous',
  'pager.status': 'Page {page} of {pages}',
  'overlay.noRows': 'No rows to show',
  'overlay.loading': 'Loading',
} as const satisfies GridMessageCatalog;

export interface LocaleChanged {
  readonly previous: string;
  readonly next: string;
}

export interface GridLocaleOptions {
  /** BCP 47 tag. Defaults to 'en'. */
  readonly locale?: string;
  /** Show catalog keys instead of text. Defaults to false. */
  readonly rawKeys?: boolean;
  readonly onLocaleChanged?: (event: LocaleChanged) => void;
  /** Receives warnings such as an invalid tag. Defaults to console.warn. */
  readonly onWarning?: (message: string) => void;
}

export interface GridLocale {
  getLocale(): string;
  /** Sets the locale. An invalid tag falls back to 'en' with one warning. */
  setLocale(tag: string): void;
  /** Registers or replaces the catalog of a tag. May be called before or after the locale is set. */
  registerLocale(tag: string, catalog: GridMessageCatalog): void;
  /** Resolves a key: exact tag, then language, then English, then the key itself. */
  t(key: string, params?: Readonly<Record<string, string | number>>): string;
  setRawKeys(raw: boolean): void;
  isRawKeys(): boolean;
  onLocaleChanged(listener: (event: LocaleChanged) => void): () => void;
  /** Sets `lang` on a root element now and whenever the locale changes. Returns a release function. */
  bindRoot(element: Element): () => void;
  dispose(): void;
}

function canonical(tag: unknown): string | undefined {
  if (typeof tag !== 'string' || !tag.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(tag.trim())[0];
  } catch {
    return undefined;
  }
}

/** Locale selection and message lookup for built-in grid strings. */
export function createGridLocale(options: GridLocaleOptions = {}): GridLocale {
  const warn =
    options.onWarning ??
    ((message: string) => {
      console.warn(message);
    });
  const catalogs = new Map<string, GridMessageCatalog>([
    ['en', gridEnglishCatalog],
  ]);
  const listeners = new Set<(event: LocaleChanged) => void>();
  if (options.onLocaleChanged) listeners.add(options.onLocaleChanged);
  const roots = new Set<Element>();
  let raw = options.rawKeys === true;
  let disposed = false;

  const resolve = (tag: string): string => {
    const found = canonical(tag);
    if (found) return found;
    warn(`WarGrid: invalid locale "${String(tag)}", falling back to "en".`);
    return 'en';
  };
  let current = options.locale === undefined ? 'en' : resolve(options.locale);

  const syncRoots = () => {
    for (const el of roots) el.setAttribute('lang', current);
  };
  const lookup = (key: string): string | undefined => {
    const language = current.split('-')[0] ?? current;
    for (const tag of [current, language, 'en']) {
      const catalog = catalogs.get(tag);
      if (catalog && Object.hasOwn(catalog, key)) return catalog[key];
    }
    return undefined;
  };

  return {
    getLocale: () => current,
    setLocale(tag) {
      if (disposed) return;
      const next = resolve(tag);
      if (next === current) return;
      const previous = current;
      current = next;
      syncRoots();
      for (const listener of [...listeners]) {
        try {
          listener({ previous, next });
        } catch (error) {
          console.error(error);
        }
      }
    },
    registerLocale(tag, catalog) {
      const normalized = canonical(tag);
      if (!normalized)
        throw new GridConfigError('locale', 'expected a valid BCP 47 tag');
      if (typeof catalog !== 'object' || catalog === null)
        throw new GridConfigError('catalog', 'expected an object');
      catalogs.set(normalized, Object.freeze({ ...catalog }));
    },
    t(key, params = {}) {
      if (raw) return key;
      const template = lookup(key);
      if (template === undefined) return key;
      return template.replace(/\{([\w-]+)\}/g, (match, name: string) =>
        Object.hasOwn(params, name) ? String(params[name]) : match,
      );
    },
    setRawKeys(value) {
      raw = value;
    },
    isRawKeys: () => raw,
    onLocaleChanged(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    bindRoot(element) {
      roots.add(element);
      element.setAttribute('lang', current);
      return () => {
        roots.delete(element);
      };
    },
    dispose() {
      disposed = true;
      listeners.clear();
      roots.clear();
    },
  };
}
