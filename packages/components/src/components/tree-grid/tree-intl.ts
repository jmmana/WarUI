/**
 * Internationalization, RTL and theming layer of war-tree-grid (A12):
 * message bundles, runtime locale switching, locale-aware formatting and
 * collation, theme tokens, icons, parts, templates and headless mode.
 */
import { type PropertyDeclarations, type PropertyValues } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import { TREE_A11Y_MESSAGES, treeFormat } from './tree-a11y.js';

/** Every built-in visible string of the grid, with its English default. */
export const TREE_MESSAGES: Readonly<Record<string, string>> = {
  ...TREE_A11Y_MESSAGES,
  noRows: 'No data',
  noItems: 'No items',
  loadingText: 'Loading',
  yes: 'Yes',
  no: 'No',
  pinned: 'Pinned',
  pinnedRows: 'Pinned rows',
  summary: 'Summary',
  totals: 'Totals',
  columns: 'Columns',
  searchColumns: 'Search columns',
  expandGroup: 'Expand group',
  collapseGroup: 'Collapse group',
  resizeColumn: 'Resize {column}',
  loadMore: 'Load more',
  loadMoreRemaining: 'Load more ({count} remaining)',
  expand: 'Expand',
  collapse: 'Collapse',
  invalidNumber: 'Enter a valid number',
  invalidDate: 'Enter a valid date',
};

export type TreeMessageBundle = Record<string, string>;
export type TreeMessages = Record<string, string | TreeMessageBundle>;

export interface TreeIntlProps {
  messages?: TreeMessages;
  localeText?: Record<string, string>;
  messageFallback?: Record<string, string>;
  onMissingMessage?: (detail: { key: string; locale: string }) => void;
  onLocaleChange?: (detail: { previous: string; next: string }) => void;
}

export class TreeIntl {
  static properties: PropertyDeclarations = {
    messages: { attribute: false },
    localeText: { attribute: false },
    messageFallback: { attribute: false },
    onMissingMessage: { attribute: false },
    onLocaleChange: { attribute: false },
  };

  private readonly missing = new Set<string>();
  private lastLocale: string | undefined;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): WarTreeGrid & TreeIntlProps {
    return this.grid;
  }

  /** Reports a locale change once, with the previous and next locale. */
  sync(changed: PropertyValues): void {
    const next = this.locale;
    if (this.lastLocale === undefined) this.lastLocale = next;
    if (!changed.has('locale') || next === this.lastLocale) return;
    const detail = { previous: this.lastLocale, next };
    this.lastLocale = next;
    this.g.onLocaleChange?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('locale-change', detail, { cancelable: false });
  }

  /** Changes the locale in place; the same locale is a no-op. */
  setLocale(locale: string): void {
    if (locale === this.locale) return;
    (this.grid as unknown as { locale: string }).locale = locale;
  }

  /** The active locale. */
  get locale(): string {
    return (
      (this.grid as unknown as { locale?: string }).locale ||
      this.grid.closest('[lang]')?.getAttribute('lang') ||
      'en'
    );
  }

  /** The locale chain: full tag, base language, then English. */
  chain(locale = this.locale): string[] {
    const base = locale.split('-')[0]!;
    return [...new Set([locale, base, 'en'])];
  }

  /** The overriding message of a key, or undefined when the defaults apply. */
  resolve(key: string): string | undefined {
    const own = this.g.localeText;
    if (own && Object.hasOwn(own, key)) return own[key];
    const bundles = this.g.messages;
    if (bundles) {
      for (const loc of this.chain())
        if (loc !== 'en' || this.hasLocale(loc)) {
          const b = bundles[loc];
          if (b && typeof b === 'object' && Object.hasOwn(b, key))
            return b[key];
        }
      const flat = bundles[key];
      if (typeof flat === 'string') return flat;
    }
    return undefined;
  }

  private hasLocale(loc: string): boolean {
    const b = this.g.messages?.[loc];
    return !!b && typeof b === 'object';
  }

  /** The template of a key: override, fallback bundle, English default. */
  template(key: string): string {
    const own = this.resolve(key);
    if (own !== undefined) return own;
    if (this.expectsBundle()) this.noteMissing(key);
    const fb = this.g.messageFallback;
    if (fb && Object.hasOwn(fb, key)) return fb[key]!;
    return TREE_MESSAGES[key] ?? key;
  }

  private expectsBundle(): boolean {
    const m = this.g.messages;
    const hasBundle =
      !!m && Object.values(m).some((v) => typeof v === 'object');
    return hasBundle || this.locale.split('-')[0] !== 'en';
  }

  private noteMissing(key: string): void {
    const sig = `${this.locale}|${key}`;
    if (this.missing.has(sig)) return;
    this.missing.add(sig);
    const detail = { key, locale: this.locale };
    this.g.onMissingMessage?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('missing-message', detail, { cancelable: false });
  }

  /** A formatted message in the active locale. */
  getMessage(key: string, vars: Record<string, string | number> = {}): string {
    return treeFormat(this.template(key), vars, this.locale);
  }
}
