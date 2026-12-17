import { exportSliderTokens, type WarSliderContrastCheck, type WarSliderState, type WarSliderResolvedTheme, type WarSliderExportOptions } from './slider-theme.js';
import { getResolvedLocale, getResolvedDirection, getEffectiveTooltipMode } from './slider-locale-props.js';
import { getSliderHost } from './slider-host.js';
import { catalog } from './slider-constants.js';
import { setMessages, getLocaleInfo, getUnitConversionHint, formatVisualText, renderBidi, formatSliderCatalogMessage } from './slider-messages.js';
import { type WarSliderLocaleInfo, type WarSliderUnitConversion } from './slider-i18n.js';
import { getActiveStates, getResolvedTheme } from './slider-validation-getters.js';
import { getBrandContrast, getPaletteColors, formatExportedTokens, applyInheritThemeTo } from './slider-theming.js';
import { SliderValidationBase } from './slider-base-validation.js';

/** Holds the locale, messages, direction and theming members of the slider. */
export class SliderLocaleThemeBase extends SliderValidationBase {
  /** Exports base and slider design tokens as plain CSS text. */
  static readonly exportTokens = exportSliderTokens;

  private unwatchLocale: (() => void) | undefined;

  private unwatchConfig: (() => void) | undefined;

  private loadedLocale: string | undefined;

  private isThemeApplied = false;

  private hostAppliedVars = new Set<string>();

  private brandContrastCache: readonly WarSliderContrastCheck[] | null = null;

  private lastResolvedLocale: string | undefined;

  private lastResolvedDirection: 'ltr' | 'rtl' | undefined;

  private pendingShadowStyles: {
    trackTouchAction: string;
    compareRatio: string;
    arcSizePx: number;
    thumbStyle: Record<string, string>;
    arcThumbStyle: Record<string, string>;
    fillStyle: Record<string, string>;
    railMediaImage: string;
    bufferedStyles: Record<string, string>[];
    zoneStyles: Record<string, string>[];
    chapterLefts: string[];
    markStyles: Record<string, string>[];
    markerStyles: Record<string, string>[];
    pendingMarkerLeft: string;
    tickLefts: string[];
    zoneLabelLefts: string[];
    stopLefts: string[];
    compareClip: string;
    compareDividerLeft: string;
    effectFilter: string;
    effectOpacity: string;
    speedDur: string;
  } | null = null;

  /** Active BCP 47 locale for formatting and localized messages. */
  get resolvedLocale(): string { return getResolvedLocale(getSliderHost(this)); }

  /** Effective writing direction (`ltr` or `rtl`). */
  get resolvedDirection(): 'ltr' | 'rtl' { return getResolvedDirection(getSliderHost(this)); }

  private get effectiveTooltipMode(): 'auto' | 'always' | 'never' { return getEffectiveTooltipMode(getSliderHost(this)); }

  /** Registers custom messages globally for a locale on WarSlider. */
  static setMessages(
    locale: string,
    messages: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  /** Sets per-instance messages or registers messages for a specific locale, validating templates. */
  setMessages(messages: Readonly<Record<string, unknown>> | null, locale?: string,): Record<string, string[]> { return setMessages(getSliderHost(this), messages, locale); }

  /** Returns the resolved locale, direction, calendar, numbering system, unit system, and week start. */
  getLocaleInfo(): WarSliderLocaleInfo { return getLocaleInfo(getSliderHost(this)); }

  /** Returns the active unit conversion details when `unitSystem` converts `unit`. */
  getUnitConversionHint(): WarSliderUnitConversion { return getUnitConversionHint(getSliderHost(this)); }

  private formatVisualText(text: string, options: { translated?: boolean; abbreviate?: boolean } = {},): string { return formatVisualText(getSliderHost(this), text, options); }

  private renderBidi(rawText: string, displayText = rawText) { return renderBidi(getSliderHost(this), rawText, displayText); }

  private getMessage(key: string, values: Readonly<Record<string, string | number>> = {},): string { return formatSliderCatalogMessage(getSliderHost(this), key, values); }

  /** Active visual/interaction states reflected on `:state()` and `data-state`. */
  get activeStates(): readonly WarSliderState[] { return getActiveStates(getSliderHost(this)); }

  /** Resolved theme (`light`, `dark`, or `high-contrast`), following ancestor regions and system mode when `theme="auto"`. */
  get resolvedTheme(): WarSliderResolvedTheme { return getResolvedTheme(getSliderHost(this)); }

  /** Reflects `activeStates` onto `:host` as `data-state` and `:state()` via `ElementInternals`. */

  /** Mirrors explicit `theme` and effective `density` onto the host for pure-CSS styling. */

  /** Returns contrast audit rows for the active `brand` prop, or `null` when unset/invalid. */
  getBrandContrast(): readonly WarSliderContrastCheck[] | null { return getBrandContrast(getSliderHost(this)); }

  /** Returns the resolved colour scale for the active `palette` prop. */
  getPaletteColors(count = 5): string[] { return getPaletteColors(getSliderHost(this), count); }

  /** Exports all base and `--war-slider-*` tokens (including active overrides & contrast audit) as CSS text. */
  exportTokens(options: WarSliderExportOptions = {}): string { return formatExportedTokens(getSliderHost(this), options); }

  /** Propagates the active scoped theme and custom tokens to a portalled element outside this subtree. */
  inheritThemeTo(target: HTMLElement): () => void { return applyInheritThemeTo(getSliderHost(this), target); }
}
