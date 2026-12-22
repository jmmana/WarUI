import { getTextAreaHost } from './text-area-host.js';
import { getSortedTextAreaLabels } from './text-area-i18n-helpers.js';
import { getLocale } from './text-area-i18n-messages.js';
import { handleAbbreviateLabel } from './text-area-i18n-formatting.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import type { WarTextAreaResolvedTheme, WarTextAreaStateName, WarTextAreaBrandTheme } from './text-area-theming-helpers.js';
import { getResolvedTheme, getResolvedDensity, getBrandTheme, getPaletteColors, getPaletteTokens, getTokens } from './text-area-theming.js';
import { computeActiveStates } from './text-area-form-integration.js';
import { TextAreaBaseRuntime } from './text-area-base-runtime.js';

/** Label sorting, theme tokens and palette accessors of the text area. */
export abstract class TextAreaBaseTheme extends TextAreaBaseRuntime {
  /** Sorts labels by the active locale's collation rules and `collator` options without mutating input. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    const host = getTextAreaHost(this);
    return getSortedTextAreaLabels(labels, getLocale(getTextAreaHost(this)), host.collator);
  }

  /** Shortens a label grapheme-safely using end or bidi-safe middle truncation. */
  abbreviateLabel(label: string, maxLength = getTextAreaHost(this).abbreviate ?? 0, middle = false): string {
    return handleAbbreviateLabel(getTextAreaHost(this), label, maxLength, middle);
  }

  /** Normalizes native or mixed decimal digits (Arabic-Indic, Devanagari, etc.) to ASCII digits. */
  normalizeInputDigits(text = getTextAreaHost(this).value): string {
    return normalizeDigits(text);
  }

  /** Theme currently inherited from the nearest `data-theme` region or `data-theme-owner`. */
  get scopedTheme(): WarTextAreaResolvedTheme | undefined {
    const host = getTextAreaHost(this);
    return host.scopedThemeState;
  }

  /** Active resolved theme (`light`, `dark`, or `high-contrast`). */
  get resolvedTheme(): WarTextAreaResolvedTheme {
    return getResolvedTheme(getTextAreaHost(this));
  }

  /** Active resolved density (`compact`, `comfortable`, or `spacious`), including page inheritance. @exception default-path */
  get resolvedDensity(): 'compact' | 'comfortable' | 'spacious' {
    return getResolvedDensity(getTextAreaHost(this));
  }

  /** Active reflected state tokens (`hovered`, `selected`, `focused`, `disabled`, `loading`, `empty`, etc.). */
  get activeStates(): readonly WarTextAreaStateName[] {
    return computeActiveStates(getTextAreaHost(this));
  }

  /** Returns the generated brand theme for the current `brand` setting, or `null` if unset. @exception default-path */
  getBrandTheme(): WarTextAreaBrandTheme | null {
    return getBrandTheme(getTextAreaHost(this));
  }

  /** Returns interpolated/cycled colors for the active `palette` and `colorScale`. */
  getPaletteColors(count = 5): string[] {
    return getPaletteColors(getTextAreaHost(this), count);
  }

  /** Returns `--war-palette-*` and limit tokens for the active `palette` and `colorScale`. @exception default-path */
  getPaletteTokens(count = 5): Record<string, string> {
    return getPaletteTokens(getTextAreaHost(this), count);
  }

  /** Returns the combined active custom-property overrides from `brand`, `palette`, `fontScale`, and `tokens`. @exception default-path */
  getTokens(): Record<string, string> {
    return getTokens(getTextAreaHost(this));
  }
}
