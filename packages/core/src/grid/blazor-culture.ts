/** Maps a .NET culture name to a BCP 47 tag; the invariant culture (empty name) maps to 'und'. */
export function gridCultureToBcp47(name: string): string {
  if (name === '') return 'und';
  return name
    .replace(/_/g, '-')
    .replace(/^zh-(CHS|Hans)$/i, 'zh-Hans')
    .replace(/^zh-(CHT|Hant)$/i, 'zh-Hant');
}

export interface GridBlazorCultureOptions {
  culture: string;
  uiCulture: string;
  followCurrentCulture?: boolean;
  localizer?: (key: string) => string | undefined;
  packStrings?: Record<string, string>;
  onCultureChanged?: (culture: string, uiCulture: string) => void;
}

/** Culture drives formatting (through Intl), UICulture drives strings; changes switch at runtime without remounting. */
export class GridBlazorCulture {
  mounts = 1;
  warnings: string[] = [];
  constructor(private o: GridBlazorCultureOptions) {
    this.checkInvariant();
  }
  private checkInvariant(): void {
    if (this.o.culture === '')
      this.warnings.push(
        'InvariantGlobalization: formatting continues through browser Intl',
      );
  }
  setCulture(culture: string, uiCulture = this.o.uiCulture): void {
    if (this.o.followCurrentCulture === false) return;
    this.o = { ...this.o, culture, uiCulture };
    this.checkInvariant();
    this.o.onCultureChanged?.(culture, uiCulture);
  }
  get tag(): string {
    return gridCultureToBcp47(this.o.culture);
  }
  get uiTag(): string {
    return gridCultureToBcp47(this.o.uiCulture);
  }
  formatNumber(value: number): string {
    return new Intl.NumberFormat(
      this.tag === 'und' ? undefined : this.tag,
    ).format(value);
  }
  text(key: string): string {
    return this.o.localizer?.(key) ?? this.o.packStrings?.[key] ?? key;
  }
}
