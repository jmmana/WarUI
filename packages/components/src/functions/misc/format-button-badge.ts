import type { WarButtonBadgeText } from '../../components/button/button-content.js';
import { getButtonNumberFormat } from '../../components/button/button-intl.js';

/** Formats the button badge. */
export function formatButtonBadge(
  count: number,
  max: number | undefined,
  compact: boolean,
  locale: string | undefined,
  numberingSystem?: string,
): WarButtonBadgeText {
  const format = (value: number, options?: Intl.NumberFormatOptions) =>
    getButtonNumberFormat(locale, {
      ...options,
      ...(numberingSystem ? { numberingSystem } : {}),
    }).format(value);
  const exact = format(count);
  if (max !== undefined && Number.isFinite(max) && count > max)
    return { visible: `${format(max)}+`, exact };
  return {
    visible: compact ? format(count, { notation: 'compact' }) : exact,
    exact,
  };
}
