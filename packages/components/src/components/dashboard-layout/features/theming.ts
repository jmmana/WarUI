import { css } from 'lit';
import type { ResolvedTheme } from '../../../base/theme-scope.js';
import type { WarFeatureController } from '../../../base/features.js';
import type { WarDashboardLayout } from '../war-dashboard-layout.js';
import {
  getDashboardTheme,
  getDashboardThemeCss,
} from '../dashboard-themes.js';

/** Colour scheme of the chosen theme and the extra edges of high contrast. */
export const styles = css`
  .base[data-theme='light'] {
    color-scheme: light;
  }
  .base[data-theme='dark'] {
    color-scheme: dark;
  }
  .base[data-theme='high-contrast'] .tile {
    border-width: var(--war-dash-border-width-strong);
    border-color: currentcolor;
  }
  .base[data-theme='high-contrast'] .tile:focus-within {
    outline-style: double;
    outline-width: calc(var(--war-dash-focus-width) * 2);
  }
  /* Unstyled keeps the boxes, their places and hit areas, and drops the looks. */
  .grid[data-unstyled] :is(.tile, header, .title, .subtitle, .lock, button) {
    background: none;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    color: inherit;
    font: inherit;
    opacity: 1;
  }
  .grid[data-unstyled] .tile:focus-within {
    outline: none;
  }
  .grid[data-unstyled] .tile:focus-visible {
    outline: auto;
  }
  .grid[data-unstyled] .placeholder {
    background: none;
    border-radius: 0;
    outline: 1px dashed;
  }
`;

interface Internals {
  send(name: string, detail: unknown): boolean;
  hostSheet?: CSSStyleSheet;
  requestUpdate(): void;
}

/** Custom themes, `highContrastAuto` and the announcement of system changes. */
class ThemingController implements WarFeatureController {
  private queries: MediaQueryList[] = [];
  private shown: ResolvedTheme | undefined;
  private forced: string | undefined;
  private own: string | null = null;
  private sheet: CSSStyleSheet | undefined;

  constructor(private readonly host: WarDashboardLayout) {}

  private readonly handleSystemChange = (): void => {
    const previous = this.shown;
    this.apply();
    const theme = this.host.resolvedTheme;
    this.shown = theme;
    const internals = this.host as unknown as Internals;
    internals.requestUpdate();
    if (this.host.theme === 'auto' && previous && theme !== previous)
      internals.send('theme-change', { theme, previous, source: 'system' });
  };

  hostConnected(): void {
    const view = this.host.ownerDocument.defaultView;
    this.queries = ['(prefers-color-scheme: dark)', '(prefers-contrast: more)']
      .map((query) => view?.matchMedia?.(query))
      .filter((query) => query !== undefined);
    for (const query of this.queries)
      query.addEventListener('change', this.handleSystemChange);
  }

  hostDisconnected(): void {
    for (const query of this.queries)
      query.removeEventListener('change', this.handleSystemChange);
    this.queries = [];
  }

  hostUpdated(): void {
    this.apply();
    this.shown = this.host.resolvedTheme;
  }

  /** The built-in theme the element must be forced to, or none. */
  private getForced(): string | undefined {
    const custom = getDashboardTheme(this.host.theme);
    if (custom) return custom.base;
    const more = this.queries[1]?.matches;
    return this.host.theme === 'auto' && this.host.highContrastAuto && more
      ? 'high-contrast'
      : undefined;
  }

  private apply(): void {
    this.applyForced(this.getForced());
    this.applyTokens(getDashboardThemeCss(this.host.theme));
  }

  /** Sets `data-war-theme` while a theme needs it and gives the page's own value back after. */
  private applyForced(forced: string | undefined): void {
    if (forced === this.forced) return;
    const host = this.host;
    if (this.forced === undefined)
      this.own = host.getAttribute('data-war-theme');
    this.forced = forced;
    const value = forced ?? this.own;
    if (value === null) host.removeAttribute('data-war-theme');
    else host.setAttribute('data-war-theme', value);
    if (forced)
      Object.defineProperty(host, 'resolvedTheme', {
        configurable: true,
        get: () => forced,
      });
    else delete (host as unknown as Record<string, unknown>)['resolvedTheme'];
    (host as unknown as Internals).requestUpdate();
  }

  /** The tokens of a custom theme, adopted before the element's own `tokens` so those still win. */
  private applyTokens(css: string): void {
    const root = this.host.shadowRoot;
    if (!root || !('adoptedStyleSheets' in root) || (!css && !this.sheet))
      return;
    this.sheet ??= new CSSStyleSheet();
    this.sheet.replaceSync(css && `:host{${css}}`);
    const internals = this.host as unknown as Internals;
    const sheets = root.adoptedStyleSheets.filter((s) => s !== this.sheet);
    const at = internals.hostSheet ? sheets.indexOf(internals.hostSheet) : -1;
    sheets.splice(at < 0 ? sheets.length : at, 0, this.sheet);
    root.adoptedStyleSheets = sheets;
  }
}

/** Creates the controller of custom themes and system changes. */
export function createController(
  host: WarDashboardLayout,
): WarFeatureController {
  return new ThemingController(host);
}
