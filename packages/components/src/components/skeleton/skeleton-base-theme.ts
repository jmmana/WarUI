import { enumOr } from '../../base/variants.js';
import { ANIMATIONS, DENSITIES } from './skeleton-types.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { type ResolvedSkeletonTheme, resolveSkeletonTheme, SKELETON_THEMES, type WarSkeletonDensity, SKELETON_DENSITIES, inheritedDensity, sanitizeColor, deriveHighlight, radiusValue, ancestorsOf, THEME_ATTRIBUTES } from './skeleton-theme.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { getSkeletonHost } from './skeleton-host.js';
import { SkeletonBaseModel } from './skeleton-base-model.js';

/** Hooks, theme, density and visual sync of the skeleton. */
export abstract class SkeletonBaseTheme extends SkeletonBaseModel {
  /** Sync hooks, run by the default mount. @exception default-path */
  private syncHooks(): void {
    const host = getSkeletonHost(this);
    if (!host.ready) return;
    const put = (attribute: string, value: string): void => {
      if (this.getAttribute(attribute) !== value)
        this.setAttribute(attribute, value);
    };
    put('data-war-loading', String(Boolean(host.loading)));
    put('data-war-variant', this.getVariant());
    put('data-war-animation', enumOr(host.animation, ANIMATIONS, 'wave'));
    const density = enumOr(host.density, DENSITIES, undefined);
    if (density) {
      put('data-war-density', density);
      host.densityWritten = true;
    } else if (host.densityWritten) {
      this.removeAttribute('data-war-density');
      host.densityWritten = false;
    }
    if (WarUITestMode.instantTransitions) put('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
    put('aria-busy', String(Boolean(host.loading) || host.shown === true));
  }


  /** The theme the skeleton currently renders in. @exception default-path */
  get resolvedTheme(): ResolvedSkeletonTheme {
    const host = getSkeletonHost(this);
    return resolveSkeletonTheme(
      this,
      enumOr(host.theme, SKELETON_THEMES, 'auto'),
      globalThis.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false,
    );
  }


  /** The density in use: explicit, inherited from a `data-war-density` region, or `comfortable`. @exception default-path */
  get resolvedDensity(): WarSkeletonDensity {
    const host = getSkeletonHost(this);
    return (
      enumOr(host.density, SKELETON_DENSITIES, undefined) ??
      inheritedDensity(this) ??
      enumOr(WarUIConfig.get().density, SKELETON_DENSITIES, undefined) ??
      'comfortable'
    );
  }


  /** Mirrors theme, density, radius and tint onto the host so the tokens switch in pure CSS. @exception default-path */
  private syncVisuals(): void {
    const host = getSkeletonHost(this);
    const theme = enumOr(host.theme, SKELETON_THEMES, 'auto');
    const resolved = this.resolvedTheme;
    const marker =
      theme === 'auto' && resolved === 'light' ? undefined : resolved;
    const set = (name: string, value: string | undefined): void => {
      if (value === undefined) this.removeAttribute(name);
      else if (this.getAttribute(name) !== value)
        this.setAttribute(name, value);
    };
    set('data-skel-theme', marker);
    set('data-density', this.resolvedDensity);
    const color = sanitizeColor(host.color);
    const tint: Record<string, string | undefined> = {
      '--_color': color,
      '--_highlight':
        sanitizeColor(host.highlightColor) ??
        (color ? deriveHighlight(color) : undefined),
      '--_radius': radiusValue(host.radius),
    };
    for (const name of host.tintApplied)
      if (tint[name] === undefined) this.style.removeProperty(name);
    host.tintApplied = [];
    for (const [name, value] of Object.entries(tint)) {
      if (value === undefined) continue;
      this.style.setProperty(name, value);
      host.tintApplied.push(name);
    }
  }


  /** Watches the ancestors and the system scheme so an `auto` theme follows them. @exception default-path */
  private watchTheme(): void {
    const host = getSkeletonHost(this);
    this.unwatchTheme();
    if (enumOr(host.theme, SKELETON_THEMES, 'auto') === 'auto') {
      host.schemeQuery = globalThis.matchMedia?.(
        '(prefers-color-scheme: dark)',
      );
      host.schemeQuery?.addEventListener?.('change', host.onSchemeChange);
    }
    if (typeof MutationObserver === 'undefined') return;
    host.themeObserver = new MutationObserver(() => this.syncVisuals());
    for (const element of ancestorsOf(this))
      host.themeObserver.observe(element, {
        attributes: true,
        attributeFilter: THEME_ATTRIBUTES,
      });
  }


  /** Unwatch theme, run by the default mount. @exception default-path */
  private unwatchTheme(): void {
    const host = getSkeletonHost(this);
    host.themeObserver?.disconnect();
    host.themeObserver = undefined;
    host.schemeQuery?.removeEventListener?.('change', host.onSchemeChange);
    host.schemeQuery = undefined;
  }
}
