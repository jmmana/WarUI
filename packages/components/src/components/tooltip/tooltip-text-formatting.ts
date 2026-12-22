import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import {
  TOOLTIP_BIDI,
  arrowMove,
  explicitDirection as resolveExplicit,
  pluralCategory,
  sortLabels,
  tooltipShownText,
} from './tooltip-locale.js';
import { formatValue, getLanguage } from './tooltip-value-text.js';

/** Executes explicitDirection for WarTooltip. @exception default-path */
export function getExplicitDirection(host: TooltipHost): 'ltr' | 'rtl' | undefined {
  const internals = getTooltipInternals(host);
  const bidi = TOOLTIP_BIDI.includes(host.bidi) ? host.bidi : 'auto';
  return resolveExplicit({
    pseudo: host.pseudoLocale,
    dir: host.getAttribute('dir') ?? (bidi === 'auto' ? null : bidi),
    text: internals.text || host.title,
    locale: host.locale,
  });
}

/** Executes shown for WarTooltip. @exception default-path */
export function getShownText(host: TooltipHost, text: string): string {
  return tooltipShownText(text, {
    maxChars: host.maxChars,
    abbreviate: host.abbreviate,
    locale: getLanguage(host),
    pseudo: host.pseudoLocale,
  });
}

/** Executes setMessages for WarTooltip. */
export function setMessages(host: TooltipHost, locale: string, catalog: Readonly<Record<string, unknown>>,): Record<string, string[]> {
  const rejected = host.catalog.register(locale, catalog);
  host.requestUpdate();
  return rejected;
}

/** Executes formatMessage for WarTooltip. */
export function formatMessage(host: TooltipHost, key: string, values?: Record<string, string | number>): string {
  return host.localize.message(key, values);
}

/** Executes pluralCategory for WarTooltip. */
export function handlePluralCategory(host: TooltipHost, count: number): Intl.LDMLPluralRule {
  return pluralCategory(count, getLanguage(host), host.pluralRules);
}

/** Executes sortLabels for WarTooltip. */
export function handleSortLabels(host: TooltipHost, labels: readonly (string | null | undefined)[]): string[] {
  return sortLabels(labels, getLanguage(host), host.collator);
}

/** Executes arrowMove for WarTooltip. */
export function handleArrowMove(host: TooltipHost, key: string): 'previous' | 'next' | undefined {
  return arrowMove(key, host.currentDirection());
}

/** Executes spoken for WarTooltip. */
export function getSpokenText(host: TooltipHost, text: string): string {
  return text && text === formatValue(host)
    ? formatValue(host, true) || text
    : text;
}

/** Executes customText for WarTooltip. @exception default-path */
export function getCustomText(host: TooltipHost): string {
  const internals = getTooltipInternals(host);
  const renderer = host.renderer;
  if (typeof renderer !== 'function') return '';
  return internals.rel
    .guard('renderer', () =>
      renderer({
        content: typeof host.content === 'string' ? host.content : '',
        value: host.value,
        open: internals.visible,
      }),
    )
    .trim();
}

/** Executes ruleContent for WarTooltip. @exception default-path */
export function getRuleContent(host: TooltipHost): string {
  if (!host.rules) return '';
  try {
    const rules: unknown = JSON.parse(host.rules);
    if (!Array.isArray(rules)) return '';
    for (const entry of rules) {
      if (!entry || typeof entry !== 'object') continue;
      const rule = entry as {
        key?: unknown;
        value?: unknown;
        content?: unknown;
      };
      if (typeof rule.key !== 'string' || typeof rule.content !== 'string')
        continue;
      if (host.context?.[rule.key] === rule.value) return rule.content;
    }
  } catch {
    return '';
  }
  return '';
}
