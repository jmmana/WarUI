import { getNormalizedStops, getBounds } from './slider-option-getters.js';
import { getNormalizedMarks, getEffectiveOrientation } from './slider-scale-getters.js';
import { createSliderTheme, isValidSliderTokenName, isValidSliderTokenValue, pickReadableOnColor, sliderColorScale, sliderFontScale } from './slider-theme.js';
import type { SliderHost } from './slider-host.js';
import { resolveActiveBrandInput } from './slider-theming.js';

/** Executes syncCustomVars for the slider. */
export function syncCustomVars(host: SliderHost): void {
  const nextVars: Record<string, string> = {};
  host.brandContrastCache = null;

  if (
    typeof host.fontScale === 'number' &&
    Number.isFinite(host.fontScale) &&
    host.fontScale > 0
  ) {
    try {
      Object.assign(nextVars, sliderFontScale(host.fontScale));
    } catch {
      // Ignore out-of-range font scale.
    }
  }

  collectBrandVars(host, nextVars);

  collectPaletteVars(host, nextVars);

  if (
    host.lineHeight !== null &&
    host.lineHeight !== undefined &&
    String(host.lineHeight).trim() !== ''
  ) {
    nextVars['--war-slider-line-height'] = String(host.lineHeight).trim();
  }

  collectTokenVars(host, nextVars);

  applyHostVars(host, nextVars);
}

/** Collects the brand theme tokens and caches its contrast report. */
function collectBrandVars(host: SliderHost, nextVars: Record<string, string>) {
  const brandInput = resolveActiveBrandInput(host);
  if (brandInput) {
    try {
      const built = createSliderTheme(brandInput);
      host.brandContrastCache = built.contrast;
      Object.assign(nextVars, built.tokens);
    } catch {
      host.brandContrastCache = null;
    }
  }
}

/** Collects the palette scale and active-color custom properties. */
function collectPaletteVars(host: SliderHost, nextVars: Record<string, string>) {
  if (host.palette) {
    try {
      const stopsCount = Math.max(
        5,
        getNormalizedStops(host).length,
        getNormalizedMarks(host).length
      );
      const colors = sliderColorScale(
        host.palette as Parameters<typeof sliderColorScale>[0],
        stopsCount
      );
      colors.forEach((c, idx) => {
        if (c) nextVars[`--war-palette-${idx + 1}`] = c;
      });
      if (colors.length > 0) {
        const { min, max } = getBounds(host);
        const ratio = max > min
          ? Math.min(1, Math.max(0, (host.internalRaw - min) / (max - min)))
          : 0;
        const activeIdx = Math.min(
          colors.length - 1,
          Math.floor(ratio * colors.length)
        );
        const activeColor = colors[activeIdx] ?? colors[0] ?? '';
        if (activeColor) {
          nextVars['--war-slider-fill-color'] = activeColor;
          nextVars['--war-slider-thumb-border'] = activeColor;
          nextVars['--war-slider-bubble-bg'] = activeColor;
          nextVars['--war-slider-bubble-border'] = activeColor;
          nextVars['--war-slider-bubble-text'] = pickReadableOnColor(
            activeColor,
            host.resolvedTheme
          );
        }
        if (colors.length > 1) {
          const stopsExpr = colors
            .map((_, idx) => `var(--war-palette-${idx + 1})`)
            .join(', ');
          const dir = getEffectiveOrientation(host) === 'vertical' ? 'to top' : 'to right';
          nextVars['--war-slider-fill-gradient'] =
            `linear-gradient(${dir}, ${stopsExpr})`;
        }
      }
    } catch {
      // Ignore unknown or invalid palettes.
    }
  }
}

/** Collects the validated custom tokens. */
function collectTokenVars(host: SliderHost, nextVars: Record<string, string>) {
  if (host.tokens && typeof host.tokens === 'object') {
    for (const [name, raw] of Object.entries(host.tokens)) {
      if (typeof raw === 'string' &&
        isValidSliderTokenName(name) &&
        isValidSliderTokenValue(raw)) {
        nextVars[name.trim()] = raw.trim();
      }
    }
  }
}

/** Writes the computed custom properties on the host and removes stale ones. */
function applyHostVars(host: SliderHost, nextVars: Record<string, string>) {
  for (const oldName of [...host.hostAppliedVars]) {
    if (!(oldName in nextVars)) {
      host.style.removeProperty(oldName);
      host.hostAppliedVars.delete(oldName);
    }
  }
  for (const [name, value] of Object.entries(nextVars)) {
    if (host.style.getPropertyValue(name) !== value) {
      host.style.setProperty(name, value);
    }
    host.hostAppliedVars.add(name);
  }
}
