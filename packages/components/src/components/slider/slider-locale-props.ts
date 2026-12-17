import { getEffectiveOrientation } from './slider-scale-getters.js';
import { detectDirection, resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarSliderBidiMode, WarSliderWritingMode } from './slider-i18n.js';
import type { SliderHost } from './slider-host.js';

/** Computes the resolvedLocale value for the slider. */
export function getResolvedLocale(host: SliderHost): string {
  if (host.fixedLocale && host.fixedLocale.trim()) {
    return resolveLocale(host.fixedLocale.trim(), '', []);
  }
  return resolveLocale(host.locale, '', [
    WarUIConfig.get().locale ?? '',
    closestAttribute(host, 'lang') ?? '',
  ]);
}

/** Computes the resolvedDirection value for the slider. */
export function getResolvedDirection(host: SliderHost): 'ltr' | 'rtl' {
  const own = host.getAttribute('dir')?.trim().toLowerCase();
  if (own === 'ltr' || own === 'rtl') return own;
  if (host.pseudoLocale === true || host.pseudoLocale === 'rtl' || host.pseudoLocale === 'bidi') {
    return 'rtl';
  }
  if (own === 'auto') {
    const fromLocale = resolveDirection(host.resolvedLocale, 'auto');
    if (host.locale?.trim() || closestAttribute(host, 'lang')) {
      return fromLocale;
    }
    const detected = detectDirection(host.label || host.slottedLabelText || '');
    return detected ?? fromLocale;
  }
  const inherited = closestAttribute(
    host,
    'dir',
    (val) => val === 'ltr' || val === 'rtl',
    false,
  );
  if (inherited === 'ltr' || inherited === 'rtl') return inherited;
  return resolveDirection(host.resolvedLocale, 'auto');
}

/** Computes the effectiveWritingMode value for the slider. */
export function getEffectiveWritingMode(host: SliderHost): WarSliderWritingMode {
  if (
    host.writingMode === 'vertical-rl' ||
    host.writingMode === 'vertical-lr' ||
    host.writingMode === 'sideways-rl' ||
    host.writingMode === 'sideways-lr'
  ) {
    return host.writingMode;
  }
  return 'horizontal-tb';
}

/** Computes the effectiveBidi value for the slider. */
export function getEffectiveBidi(host: SliderHost): WarSliderBidiMode {
  if (
    host.bidi === 'isolate' ||
    host.bidi === 'plaintext' ||
    host.bidi === 'off'
  ) {
    return host.bidi;
  }
  return 'auto';
}

/** Computes the effectiveAxis value for the slider. */
export function getEffectiveAxis(host: SliderHost): 'none' | 'number' | 'date' | 'time' | 'datetime' {
  if (
    host.axis === 'number' ||
    host.axis === 'date' ||
    host.axis === 'time' ||
    host.axis === 'datetime'
  ) {
    return host.axis;
  }
  return 'none';
}

/** Computes the effectiveType value for the slider. */
export function getEffectiveType(host: SliderHost): 'number' | 'date' | 'time' | 'duration' {
  if (
    host.type === 'date' ||
    host.type === 'time' ||
    host.type === 'duration'
  ) {
    return host.type;
  }
  if (getEffectiveAxis(host) === 'time') return 'time';
  if (getEffectiveAxis(host) === 'date' || getEffectiveAxis(host) === 'datetime') {
    return 'date';
  }
  return 'number';
}

/** Computes the effectiveScale value for the slider. */
export function getEffectiveScale(host: SliderHost): 'linear' | 'log' | 'power' | 'custom' {
  if (
    host.scale === 'log' ||
    host.scale === 'power' ||
    host.scale === 'custom'
  ) {
    return host.scale;
  }
  return 'linear';
}

/** Computes the effectiveNotation value for the slider. */
export function getEffectiveNotation(host: SliderHost): | 'standard' | 'compact' | 'scientific' | 'engineering' {
  if (
    host.notation === 'compact' ||
    host.notation === 'scientific' ||
    host.notation === 'engineering'
  ) {
    return host.notation;
  }
  return 'standard';
}

/** Computes the effectiveFill value for the slider. */
export function getEffectiveFill(host: SliderHost): 'start' | 'origin' | 'none' {
  if (host.fill === 'origin' || host.fill === 'none') return host.fill;
  return 'start';
}

/** Computes the effectiveGradient value for the slider. */
export function getEffectiveGradient(host: SliderHost): | 'none' | 'temperature' | 'spectrum' | 'semantic' | 'accent' {
  if (
    host.gradient === 'temperature' ||
    host.gradient === 'spectrum' ||
    host.gradient === 'semantic' ||
    host.gradient === 'accent'
  ) {
    return host.gradient;
  }
  return 'none';
}

/** Computes the effectiveTooltipMode value for the slider. */
export function getEffectiveTooltipMode(host: SliderHost): 'auto' | 'always' | 'never' {
  if (
    host.tooltip === 'auto' ||
    host.tooltip === 'always' ||
    host.tooltip === 'never'
  ) {
    return host.tooltip;
  }
  if (
    host.valueBubble === 'always' ||
    host.valueBubble === 'never' ||
    host.valueBubble === 'auto'
  ) {
    return host.valueBubble;
  }
  return 'auto';
}

/** Computes the isVisuallyReversed value for the slider. */
export function isVisuallyReversedState(host: SliderHost): boolean {
  if (getEffectiveOrientation(host) === 'vertical') {
    return host.reverse;
  }
  const rtl = host.resolvedDirection === 'rtl';
  return rtl !== host.reverse;
}
