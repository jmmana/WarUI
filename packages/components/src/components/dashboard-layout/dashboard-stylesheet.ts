/**
 * Every built-in style of the dashboard as one text: write it to a file and
 * use it with `styleInjection="none"` and `styleHref` under a strict policy.
 */
import { WarDashboardLayout } from './full.js';

/** The built-in styles of the dashboard as CSS text. */
export function getDashboardStylesheet(): string {
  return WarDashboardLayout.elementStyles
    .map((style) => (style as { cssText: string }).cssText)
    .join('\n');
}
