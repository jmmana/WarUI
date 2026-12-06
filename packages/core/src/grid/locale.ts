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
  'exportMenu.button': 'Export',
  'exportMenu.exportAs': 'Export as {format}',
  'exportMenu.scope': 'Rows to export',
  'exportMenu.scope.visible': 'Visible rows',
  'exportMenu.scope.filtered': 'Filtered rows',
  'exportMenu.scope.all': 'All rows',
  'exportMenu.scope.selected': 'Selected rows',
  'exportMenu.selectedDisabled': 'Select at least one row to export the selection.',
  'exportMenu.import': 'Import\u2026',
  'exportMenu.print': 'Print',
  'fileDrop.title': 'Drop a file here to load data',
  'fileDrop.hint': 'Accepted: {types}. Maximum size {size}.',
  'fileDrop.browse': 'Browse files',
  'fileDrop.overlay': 'Drop the file to load it',
  'fileDrop.loading': 'Loading {name}',
  'fileDrop.success': 'Loaded {count} rows from {name}.',
  'fileDrop.unchanged': 'Data unchanged.',
  'fileDrop.error.folder': 'Folders cannot be loaded. Drop a single file.',
  'fileDrop.error.multiple':
    'Several files were dropped. Only one file can be loaded at a time.',
  'fileDrop.error.type':
    '{name} is not an accepted file type. Accepted: {types}.',
  'fileDrop.error.size': '{name} is {size}, over the {max} limit.',
  'fileDrop.error.empty': '{name} is empty.',
  'fileDrop.error.parse': 'Could not read {name}: {reason}',
  'fileDrop.error.invalid':
    '{name} has {count} invalid rows (first: line {line}, {column}: {message}).',
  'fileDrop.error.rejected': 'Import rejected: {reason}',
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
  /** Extra tags tried after the tag's own subtag chain and before 'en'. */
  readonly fallbackLocales?: readonly string[];
  /** Called at most once per key and locale when a key is not found in the requested chain. */
  readonly onMissingTranslation?: (event: MissingTranslation) => void;
  /** Render missing keys as visible ⟦key⟧ markers. Never throws. */
  readonly strictTranslations?: boolean;
}

/** Payload of onMissingTranslation. */
export interface MissingTranslation {
  readonly key: string;
  readonly locale: string;
  readonly chain: readonly string[];
}

export interface GridLocale {
  /** The ordered tags used for lookup, ending at 'en'. */
  getResolvedLocaleChain(): readonly string[];
  setFallbackLocales(tags: readonly string[]): void;
  setStrictTranslations(strict: boolean): void;
  /** Language tag of the catalog that supplies a key when its language differs from the active one. Use it as the lang attribute of that element. */
  getStringLang(key: string): string | undefined;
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
  let fallbacks: string[] = [];
  let strict = options.strictTranslations === true;
  const reported = new Set<string>();
  const expand = (tag: string): string[] => {
    const parts = tag.split('-');
    const out: string[] = [];
    while (parts.length) {
      out.push(parts.join('-'));
      parts.pop();
    }
    return out;
  };
  const setFallbacks = (tags: readonly string[]) => {
    fallbacks = [];
    for (const tag of tags) {
      const c = canonical(tag);
      if (c) fallbacks.push(c);
    }
  };
  setFallbacks(options.fallbackLocales ?? []);
  const requested = (): string[] => [
    ...new Set([...expand(current), ...fallbacks.flatMap(expand)]),
  ];
  const chain = (): string[] => [...new Set([...requested(), 'en'])];
  const find = (
    key: string,
  ): { value: string; tag: string; missing: boolean } | undefined => {
    const asked = requested();
    for (const tag of chain()) {
      const catalog = catalogs.get(tag);
      if (catalog && Object.hasOwn(catalog, key))
        return {
          value: catalog[key] as string,
          tag,
          missing: tag === 'en' && !asked.includes('en'),
        };
    }
    return undefined;
  };
  const report = (key: string) => {
    const id = `${current}\u0000${key}`;
    if (reported.has(id)) return;
    reported.add(id);
    try {
      options.onMissingTranslation?.({
        key,
        locale: current,
        chain: chain(),
      });
    } catch (error) {
      console.error(error);
    }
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
      const hit = find(key);
      if (!hit || hit.missing) report(key);
      if (strict && (!hit || hit.missing)) return `\u27E6${key}\u27E7`;
      if (!hit) return key;
      return hit.value.replace(/\{([\w-]+)\}/g, (match, name: string) =>
        Object.hasOwn(params, name) ? String(params[name]) : match,
      );
    },
    getResolvedLocaleChain: () => chain(),
    setFallbackLocales(tags) {
      setFallbacks(tags);
    },
    setStrictTranslations(value) {
      strict = value;
    },
    getStringLang(key) {
      const hit = find(key);
      if (!hit || hit.missing) return undefined;
      const lang = (tag: string) => tag.split('-')[0];
      return lang(hit.tag) === lang(current) ? undefined : hit.tag;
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
