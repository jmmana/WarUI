import { enumOr, WAR_SIZES } from '../../base/variants.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { THEMES, type WarRatingDensity, DENSITIES } from './rating-types.js';
import { ratingProviderValues } from './rating-config.js';
import { resolveScheme, parseTheme } from '../spinner/spinner-theme.js';
import { regionDensity } from './rating-region.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { getRatingHost } from './rating-host.js';
import { RatingBaseLocale } from './rating-base-locale.js';

/** Theme, density and host attributes of the rating. */
export abstract class RatingBaseTheme extends RatingBaseLocale {
  /**
   * Mirrors the state onto `data-war-*` host attributes for test tooling. Runs
   * on every state change, so the attributes never lag behind the component.
   * @exception default-path
   */
  private syncHostAttrs(): void {
    const host = getRatingHost(this);
    const set = (name: string, value: string) => {
      if (this.getAttribute(name) !== value) this.setAttribute(name, value);
    };
    set('data-war-value', String(host.getValue()));
    set('data-war-size', enumOr(host.size, WAR_SIZES, 'md'));
    set('data-war-readonly', String(host.readonly));
    set('data-war-disabled', String(host.disabled));
    set('data-war-hovering', String(host.hover !== null));
    if (WarUITestMode.instantTransitions) set('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
  }


  /** True when hover and fill transitions run instantly (`0ms`). @exception default-path */
  get motionReduced(): boolean {
    const host = getRatingHost(this);
    return (
      !host.animated || (this.resolvedRespectReducedMotion && host.reduced)
    );
  }


  /** Resolves `theme` and maps it onto the WarUI tokens of this instance. @exception default-path */
  private syncTheme(): void {
    const host = getRatingHost(this);
    const prefersDark =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      )?.matches ?? false;
    const own = enumOr(host.theme, THEMES, 'auto');
    const requested =
      own === 'auto'
        ? enumOr(ratingProviderValues(this).theme, THEMES, 'auto')
        : own;
    const { scheme, source } =
      requested === 'high-contrast'
        ? { scheme: requested, source: 'explicit' as const }
        : resolveScheme(this, parseTheme(requested), prefersDark);
    host.resolvedTheme = scheme;
    if (source === 'explicit' || source === 'bridge') {
      if (this.getAttribute('data-war-theme') !== scheme)
        this.setAttribute('data-war-theme', scheme);
      host.themeApplied = true;
    } else if (host.themeApplied) {
      this.removeAttribute('data-war-theme');
      host.themeApplied = false;
    }
  }


  /** Returns the density that applies, from the property or the theme. @exception default-path */
  private get effectiveDensity(): WarRatingDensity {
    const host = getRatingHost(this);
    return (
      (DENSITIES as readonly unknown[]).includes(host.density)
        ? host.density
        : (regionDensity(this) ??
          ratingProviderValues(this).density ??
          enumOr(WarUIConfig.get().density, DENSITIES, 'comfortable'))
    ) as WarRatingDensity;
  }
}
