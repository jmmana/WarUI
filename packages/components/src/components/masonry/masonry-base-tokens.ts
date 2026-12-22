import { type WarMasonryTokenMigration, migrateMasonryTokens } from './masonry-extras.js';
import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseHandlers } from './masonry-base-handlers.js';

/** Design tokens, number and date formatting and accessibility snapshot of the masonry. */
export abstract class MasonryBaseTokens extends MasonryBaseHandlers {
  /** Apply token map, run by the default mount. @exception default-path */
  private applyTokenMap(): void {
    const host = getMasonryHost(this);
    for (const [component, semantic] of Object.entries(host.tokenMap ?? {})) {
      const name = component.startsWith('--')
        ? component
        : `--war-masonry-${component}`;
      const source = semantic.startsWith('--') ? semantic : `--${semantic}`;
      this.style.setProperty(name, `var(${source})`);
    }
  }


  /** Renames tokens of an older version, applies them and reports the result. */
  migrateTokens(old: Record<string, string>): WarMasonryTokenMigration {
    const result = migrateMasonryTokens(old);
    this.applyBrandTokens(result.tokens);
    return result;
  }


  /** Formats a number for the locale of the masonry. */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(this.language, {
      numberingSystem: this.numberingSystem || undefined,
      ...options,
    }).format(value);
  }


  /** Formats a date with the locale, time zone and calendar of the masonry. */
  formatDate(value: Date, options?: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(this.language, {
      calendar: this.calendar || undefined,
      timeZone: this.timeZone || undefined,
      numberingSystem: this.numberingSystem || undefined,
      dateStyle: 'medium',
      ...options,
    }).format(value);
  }


  /** Whether the connection or the user asks for less data. */
  get dataSaving(): boolean {
    const host = getMasonryHost(this);
    if (host.dataSaver === 'on') return true;
    if (host.dataSaver === 'off') return false;
    const connection = (
      globalThis.navigator as
        (Navigator & { connection?: { saveData?: boolean } }) | undefined
    )?.connection;
    if (connection?.saveData) return true;
    return (
      host.preferReducedData &&
      (globalThis.matchMedia?.('(prefers-reduced-data: reduce)').matches ??
        false)
    );
  }


  /** Device pixels per CSS pixel. */
  get devicePixelRatio(): number {
    return globalThis.devicePixelRatio || 1;
  }


  // ----------------------------------------------------------- tokens

  /** Current values of the tokens of this element. */
  inspectTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    const names = [
      '--war-masonry-item-bg',
      '--war-masonry-item-border',
      '--war-masonry-item-radius',
      '--war-masonry-item-shadow',
      '--war-masonry-item-padding',
      '--war-masonry-duration',
      '--war-masonry-easing',
      '--war-masonry-focus',
    ];
    return Object.fromEntries(
      names.map((name) => [name, style.getPropertyValue(name).trim()]),
    );
  }


  /** Sets tokens, for example from a brand file. */
  applyBrandTokens(tokens: Record<string, string>): void {
    const host = getMasonryHost(this);
    for (const [name, value] of Object.entries(tokens))
      this.style.setProperty(
        name.startsWith('--') ? name : `--war-masonry-${name}`,
        value,
      );
    host.schedule();
  }


  /** The tokens as CSS, JSON or a list for design tools. */
  exportMasonryTokens(format: 'css' | 'json' = 'css'): string {
    const tokens = this.inspectTokens();
    return format === 'json'
      ? JSON.stringify(tokens, null, 2)
      : `:root {\n${Object.entries(tokens)
          .map(([k, v]) => `  ${k}: ${v};`)
          .join('\n')}\n}`;
  }


  /** What assistive technology gets for every item. */
  getAccessibilitySnapshot(): {
    key: string;
    role: string | null;
    label: string;
    position: number;
    count: number;
    tabindex: number;
  }[] {
    const host = getMasonryHost(this);
    return host.sequence().map((element) => ({
      key: host.keyOf(element),
      role: element.getAttribute('role'),
      label:
        element.getAttribute('aria-label') ?? element.textContent?.trim() ?? '',
      position: Number(element.getAttribute('aria-posinset')),
      count: Number(element.getAttribute('aria-setsize')),
      tabindex: element.tabIndex,
    }));
  }


  override asText(): string[] {
    const host = getMasonryHost(this);
    return host.sequence().map(
      (element, index) =>
        `${index + 1}. ${element.getAttribute('aria-label') ?? element.textContent?.trim() ?? ''}`,
    );
  }
}
