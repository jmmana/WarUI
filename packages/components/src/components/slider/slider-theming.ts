import { getActiveWarningMessages, isCurrentlyInvalidState, getEffectiveSizeTier } from './slider-validation-getters.js';
import { getEffectiveDensity } from './slider-scale-getters.js';
import { isNeutralUntouchedState, isPendingStatus } from './slider-option-getters.js';
import { getEffectiveAnimate } from './slider-reliability-ops.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { exportSliderTokens, SLIDER_STATES, sliderColorScale, type WarSliderBrandInput, type WarSliderContrastCheck, type WarSliderExportOptions } from './slider-theme.js';
import type { SliderHost } from './slider-host.js';
import { syncCustomVars } from './slider-custom-vars.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';

/** Executes syncHostAttrs for the slider. */
export function syncHostAttrs(host: SliderHost): void {
  const set = (name: string, val: string) => {
    if (host.getAttribute(name) !== val) host.setAttribute(name, val);
  };
  const toggle = (name: string, on: boolean) => {
    if (on) {
      if (!host.hasAttribute(name)) host.setAttribute(name, '');
    } else if (host.hasAttribute(name)) {
      host.removeAttribute(name);
    }
  };
  set('data-war-value', String(host.getValue()));
  set('data-war-disabled', String(host.disabled));
  set('data-war-readonly', String(host.readOnly));
  toggle('data-dirty', host.isDirty);
  toggle('data-touched', host.isTouched);
  toggle('data-pristine', !host.isDirty);
  toggle('data-invalid', isCurrentlyInvalidState(host));
  toggle(
    'data-warning',
    getActiveWarningMessages(host).length > 0 && !host.isWarningConfirmed,
  );
  toggle('data-busy', host.isBusy);
  toggle('data-pending', isPendingStatus(host));
  toggle('data-muted', host.muted);
  toggle('data-untouched', isNeutralUntouchedState(host));
  toggle('data-hydrated', host.isHydrated);
  toggle('data-focus-visible', host.isFocusVisible);
  toggle('data-error-state', host.errorState || host.boundaryErrorState !== null);
  set('data-animate', getEffectiveAnimate(host) ? 'true' : 'false');
  toggle('data-paused', host.paused);
  set('data-size-tier', getEffectiveSizeTier(host));
  if (WarUITestMode.instantTransitions) set('data-war-test-mode', '');
  else host.removeAttribute('data-war-test-mode');
  const prefix = host.tagPrefix?.trim();
  if (prefix) set('data-tag-prefix', prefix);
  else host.removeAttribute('data-tag-prefix');
  syncTheme(host);
  syncStates(host);
  syncCustomVars(host);
}

/** Executes syncStates for the slider. */
export function syncStates(host: SliderHost): void {
  const active = host.activeStates;
  const joined = active.join(' ');
  if (joined) {
    if (host.getAttribute('data-state') !== joined) {
      host.setAttribute('data-state', joined);
    }
  } else if (host.hasAttribute('data-state')) {
    host.removeAttribute('data-state');
  }
  const set = getCustomStates(host.internals);
  if (!set) return;
  for (const name of SLIDER_STATES) {
    try {
      if (active.includes(name)) set.add(name);
      else set.delete(name);
    } catch {
      // Older engines only accept dashed identifiers; `data-state` still applies.
    }
  }
}

/** Executes syncTheme for the slider. */
export function syncTheme(host: SliderHost): void {
  if (host.theme && host.theme !== 'auto') {
    if (host.getAttribute('data-war-theme') !== host.theme) {
      host.setAttribute('data-war-theme', host.theme);
    }
    host.isThemeApplied = true;
  } else if (host.isThemeApplied) {
    host.removeAttribute('data-war-theme');
    host.isThemeApplied = false;
  }
  const density = getEffectiveDensity(host);
  if (density && density !== 'default') {
    if (host.getAttribute('data-density') !== density) {
      host.setAttribute('data-density', density);
    }
  } else if (host.hasAttribute('data-density')) {
    host.removeAttribute('data-density');
  }
}

/** Executes resolveActiveBrandInput for the slider. */
export function resolveActiveBrandInput(host: SliderHost): WarSliderBrandInput | null {
  if (!host.brand) return null;
  if (typeof host.brand === 'string') {
    const trimmed = host.brand.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as WarSliderBrandInput;
        return parsed && typeof parsed.color === 'string' ? parsed : null;
      } catch {
        return null;
      }
    }
    return {
      color: trimmed,
      scheme: host.resolvedTheme === 'dark' ? 'dark' : 'light',
    };
  }
  return host.brand;
}

/** Executes getBrandContrast for the slider. */
export function getBrandContrast(host: SliderHost): readonly WarSliderContrastCheck[] | null {
  return host.brandContrastCache;
}

/** Executes getPaletteColors for the slider. */
export function getPaletteColors(host: SliderHost, count = 5): string[] {
  if (!host.palette) return [];
  try {
    return sliderColorScale(
      host.palette as Parameters<typeof sliderColorScale>[0],
      count,
    );
  } catch {
    return [];
  }
}

/** Executes exportTokens for the slider. */
export function formatExportedTokens(host: SliderHost, options: WarSliderExportOptions = {}): string {
  const extra: Record<string, string> = {};
  for (const name of host.hostAppliedVars) {
    const val = host.style.getPropertyValue(name);
    if (val) extra[name] = val;
  }
  return exportSliderTokens(host.resolvedTheme, ':root', {
    ...options,
    extraTokens: { ...extra, ...options.extraTokens },
    extraContrast: options.extraContrast ?? host.brandContrastCache ?? undefined,
  });
}

/** Executes inheritThemeTo for the slider. */
export function applyInheritThemeTo(host: SliderHost, target: HTMLElement): () => void {
  const resolved = host.resolvedTheme;
  const prevTheme = target.getAttribute('data-war-theme');
  const prevDataTheme = target.getAttribute('data-theme');
  const prevDensity = target.getAttribute('data-war-density');
  const applied = new Map<string, string>();
  target.setAttribute('data-war-theme', resolved);
  target.setAttribute('data-theme', resolved);
  const density = getEffectiveDensity(host);
  if (density !== 'default') {
    target.setAttribute('data-war-density', density);
  }
  for (const name of host.hostAppliedVars) {
    const val = host.style.getPropertyValue(name);
    if (val) {
      target.style.setProperty(name, val);
      applied.set(name, val);
    }
  }
  return () => {
    for (const name of applied.keys()) {
      target.style.removeProperty(name);
    }
    if (prevTheme === null) target.removeAttribute('data-war-theme');
    else target.setAttribute('data-war-theme', prevTheme);
    if (prevDataTheme === null) target.removeAttribute('data-theme');
    else target.setAttribute('data-theme', prevDataTheme);
    if (prevDensity === null) target.removeAttribute('data-war-density');
    else target.setAttribute('data-war-density', prevDensity);
  };
}
