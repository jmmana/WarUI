/** Reading tokens back (F01). */
import { CALENDAR_TOKENS, type CalendarToken } from '@warlockcode/warui-themes';

function getDefault(token: CalendarToken, theme: string): string {
  return theme === 'dark' ? token.dark : theme === 'high-contrast' ? token.highContrast : token.light;
}

/** Resolved value of every documented token for one calendar. */
export function getCalendarTokens(root: HTMLElement): Record<string, string> {
  const styles = root.ownerDocument.defaultView?.getComputedStyle(root);
  const theme = root.getAttribute('data-war-theme') ?? 'light';
  const read = (name: string): string => styles?.getPropertyValue(name).trim() ?? '';
  return Object.fromEntries(
    CALENDAR_TOKENS.map((token) => [token.name, read(`--war-cal-${token.name}`) || read(`--_war-cal-${token.name}`) || getDefault(token, theme)]),
  );
}

/** A colour token with an invalid value takes its documented default instead of leaving parts transparent. */
export function syncInvalidTokens(root: HTMLElement, previous: readonly string[]): string[] {
  // The earlier replacements go first, so a value fixed on an ancestor shows again.
  for (const name of previous) root.style.removeProperty(name);
  const replaced: string[] = [];
  const view = root.ownerDocument.defaultView;
  const supports = view?.CSS?.supports?.bind(view.CSS);
  if (!supports) return replaced;
  const styles = view!.getComputedStyle(root);
  for (const token of CALENDAR_TOKENS) {
    if (token.category !== 'color' && token.category !== 'palette') continue;
    const name = `--war-cal-${token.name}`;
    const value = styles.getPropertyValue(name).trim();
    if (value && !value.includes('var(') && !supports('color', value)) {
      root.style.setProperty(name, `var(--_war-cal-${token.name})`);
      replaced.push(name);
    }
  }
  return replaced;
}
