/**
 * The part of the theming that is always there: it knows whether an option asks for it and downloads
 * `theme/theme-layer.js` then. With no theming option set nothing is downloaded.
 */
import type { CalendarThemeLayer } from './theme/theme-layer.js';

/** Options that switch the theming layer on, all `null` by default. */
export const THEME_DEFAULTS = Object.fromEntries(
  'styling unstyled classNames slots slotProps viewStyles paletteMap reducedMotion animations portalContainer'.split(' ').map((key) => [key, null]),
);

export class CalendarThemeConnection {
  layer: CalendarThemeLayer | undefined;
  private loading: Promise<CalendarThemeLayer> | undefined;

  constructor(private readonly calendar: object) {}

  apply(): void {
    if (this.layer) return this.layer.refresh();
    const o = (this.calendar as { resolved: Record<string, unknown> }).resolved;
    if (o.density === 'standard' || !/^(auto|light|dark)$/.test(o.theme as string) || Object.keys(THEME_DEFAULTS).some((key) => o[key] != null)) void this.load();
  }

  load(): Promise<CalendarThemeLayer> {
    return (this.loading ??= import('./theme/theme-layer.js').then((module) => {
      this.layer = new module.CalendarThemeLayer(this.calendar);
      this.layer.refresh();
      return this.layer;
    }));
  }
}
