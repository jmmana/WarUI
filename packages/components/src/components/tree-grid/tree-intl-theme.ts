import { treeDensity } from './tree-columns.js';
import { treeStructuralCss, treeThemeExportCss, treeThemeImportCss, treeThemeContrastReport, treeTokenName, TREE_TOKENS } from './tree-theme.js';
import { treeContrastRatio } from './tree-a11y.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeIntlRows } from './tree-intl-rows.js';

/** Density, color scheme, adopted sheets and design tokens. */
export abstract class TreeIntlTheme extends TreeIntlRows {
  /** The density in effect; coarse pointers get comfortable when autoDensity is on. */
  density(): string | undefined {
    const own = (this.grid as unknown as { density?: string }).density;
    if (!this.g.autoDensity) return own;
    if (!this.pointerQuery && typeof matchMedia === 'function') {
      this.pointerQuery = matchMedia('(pointer: coarse)');
      this.pointerQuery.addEventListener('change', () =>
        this.grid.requestUpdate(),
      );
    }
    return this.pointerQuery?.matches ? 'comfortable' : own;
  }


  /** Remembers the top visible row so the new density keeps it in view. */
  protected beginDensity(previous: string | undefined): void {
    const el = this.scroller();
    const height = treeDensity(previous ?? this.lastDensity)?.rowHeight;
    if (el && height && !this.topRow)
      this.topRow = { index: el.scrollTop / height, height };
  }


  protected finishDensity(): void {
    const next = this.density();
    if (this.lastDensity === undefined) this.lastDensity = next;
    if (next !== this.lastDensity) {
      const detail = { previous: this.lastDensity, next };
      this.lastDensity = next;
      const el = this.scroller();
      const height = treeDensity(next)?.rowHeight;
      if (el && height && this.topRow) {
        el.scrollTop = Math.round(this.topRow.index * height);
        el.dispatchEvent(new Event('scroll'));
      }
      this.g.onDensityChange?.(detail);
      (
        this.grid as unknown as {
          emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
        }
      ).emit('density-change', detail, { cancelable: false });
    }
    this.topRow = undefined;
  }


  /** The requested scheme: an explicit theme, the colorScheme, or system. */
  schemeSetting(): 'light' | 'dark' | 'system' | undefined {
    const t = (this.grid as unknown as { theme?: string }).theme;
    if (t === 'light' || t === 'dark' || t === 'system') return t;
    if (t === 'default' || t === 'high-contrast') return undefined;
    return this.g.colorScheme;
  }


  /** The scheme in effect: light or dark, or undefined for the host theme. */
  effectiveScheme(): 'light' | 'dark' | undefined {
    const s = this.schemeSetting();
    if (!s) return undefined;
    if (s !== 'system') return s;
    const forced = this.grid
      .closest('[data-theme="dark"],[data-theme="light"]')
      ?.getAttribute('data-theme');
    if (forced === 'dark' || forced === 'light') return forced;
    return this.schemeQuery?.matches ? 'dark' : 'light';
  }


  protected applyScheme(): void {
    if (
      !this.schemeQuery &&
      this.schemeSetting() === 'system' &&
      typeof matchMedia === 'function'
    ) {
      this.schemeQuery = matchMedia('(prefers-color-scheme: dark)');
      this.schemeQuery.addEventListener('change', () => this.applyScheme());
    }
    const effective = this.effectiveScheme();
    if (effective) this.grid.setAttribute('data-scheme', effective);
    else this.grid.removeAttribute('data-scheme');
    const setting = this.schemeSetting() ?? 'host';
    if (this.lastScheme === undefined)
      this.lastScheme = `${setting}|${effective}`;
    const sig = `${setting}|${effective}`;
    if (sig === this.lastScheme) return;
    const previous = this.lastScheme.split('|')[0]!;
    this.lastScheme = sig;
    const detail = { previous, next: setting, effective: effective ?? 'light' };
    this.g.onThemeChange?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('theme-change', detail, { cancelable: false });
  }


  /** Swaps the visual stylesheet for the structural one in unstyled mode. */
  protected applySheets(): void {
    const root = this.grid.shadowRoot;
    if (!root || typeof CSSStyleSheet === 'undefined') return;
    if (!this.sheets) {
      const base = [...root.adoptedStyleSheets];
      const structural = base.map((sheet) => {
        const next = new CSSStyleSheet();
        let text = '';
        try {
          text = [...sheet.cssRules].map((r) => r.cssText).join('\n');
        } catch {
          /* cross-origin sheet */
        }
        next.replaceSync(treeStructuralCss(text));
        return next;
      });
      this.sheets = { full: base, structural };
    }
    root.adoptedStyleSheets = this.g.unstyled
      ? this.g.structuralStyles === false
        ? []
        : this.sheets.structural
      : this.sheets.full;
  }


  /** Adds the classes of `classNames` to every element that carries the part. */
  protected applyClassNames(): void {
    const root = this.grid.shadowRoot;
    if (!root) return;
    const map = this.g.classNames ?? {};
    for (const el of root.querySelectorAll('[part]')) {
      const want = el
        .getAttribute('part')!
        .split(' ')
        .flatMap((p) => (map[p] ?? '').split(/\s+/))
        .filter(Boolean);
      const had = this.appliedClasses.get(el) ?? [];
      if (had.join(' ') === want.join(' ')) continue;
      el.classList.remove(...had);
      el.classList.add(...want);
      this.appliedClasses.set(el, want);
    }
  }


  /** The current token overrides as a CSS file. */
  exportThemeCss(selector = ':root'): string {
    return treeThemeExportCss(this.g.themeTokens ?? {}, selector);
  }


  /** Applies a theme file; a malformed one changes nothing and says why. */
  importThemeCss(css: string): {
    ok: boolean;
    unknown: string[];
    error?: string;
  } {
    const r = treeThemeImportCss(css);
    if (r.error)
      return { ok: false, unknown: [], error: this.getMessage(r.error) };
    this.g.themeTokens = { ...r.tokens };
    this.grid.requestUpdate();
    return { ok: true, unknown: Object.keys(r.unknown) };
  }


  /** AA contrast of the current tokens (or the given set). */
  contrastReport(tokens: Record<string, string> = this.g.themeTokens ?? {}) {
    return treeThemeContrastReport(tokens, treeContrastRatio);
  }


  /** Sets the token overrides straight on the host: no re-render is needed. */
  protected applyTokens(): void {
    const style = this.grid.style;
    if (!style) return;
    for (const name of this.appliedTokens) style.removeProperty(name);
    this.appliedTokens.clear();
    for (const [key, value] of Object.entries(this.g.themeTokens ?? {})) {
      const name = treeTokenName(key);
      if (!name) {
        devWarn('war-tree-grid', `ignored invalid token "${key}"`, true);
        continue;
      }
      style.setProperty(name, value);
      this.appliedTokens.add(name);
    }
  }


  /** The computed value of every documented token. */
  getComputedTokens(): Record<string, string> {
    const cs = getComputedStyle(this.grid);
    return Object.fromEntries(
      TREE_TOKENS.map((t) => [t.name, cs.getPropertyValue(t.name).trim()]),
    );
  }
}
