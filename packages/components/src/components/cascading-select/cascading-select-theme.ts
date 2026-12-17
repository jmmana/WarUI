import { cascadingSelectPath, type CascadingNode } from './cascading-model.js';
import type { CascadingMessageOverrides } from './cascading-messages.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { live } from './cascading-select-state.js';

/** Executes lang for WarCascadingSelect. */
export function lang(host: CascadingSelectHost): string {
  return host.locale || host.ownerDocument.documentElement.lang || 'en';
}

/** Executes say for WarCascadingSelect. */
export function say(host: CascadingSelectHost, text: string): void {
  const internals = getCascadingSelectInternals(host);
  if (!host.announce) return;
  if (host.numberingSystem)
    text = text.replace(/\d/g, (d) =>
      new Intl.NumberFormat(lang(host), {
        numberingSystem: host.numberingSystem,
      }).format(Number(d)),
    );
  internals.live = text === internals.announced ? `${text} ` : text;
  internals.announced = text;
}

/** Executes generateTheme for WarCascadingSelect. */
export function generateTheme(host: CascadingSelectHost, seed: string): Record<string, string> {
  return {
    '--war-cascading-accent': seed,
    '--war-cascading-border': `color-mix(in srgb, ${seed} 35%, var(--war-color-border))`,
    '--war-cascading-option-active': `color-mix(in srgb, ${seed} 22%, var(--war-color-surface))`,
    '--war-cascading-option-selected': `color-mix(in srgb, ${seed} 12%, var(--war-color-surface))`,
  };
}

/** Executes setTheme for WarCascadingSelect. */
export function setTheme(host: CascadingSelectHost, theme: string): void {
  const previous = host.theme;
  host.theme = theme;
  host.emit('themechange', { theme, previous });
}

/** Executes getToken for WarCascadingSelect. */
export function getToken(host: CascadingSelectHost, name: string): string {
  const internals = getCascadingSelectInternals(host);
  const own = internals.tokens[name];
  if (own !== undefined) return own;
  return (
    host.ownerDocument.defaultView
      ?.getComputedStyle(host)
      .getPropertyValue(name)
      .trim() ?? ''
  );
}

/** Executes setToken for WarCascadingSelect. */
export function setToken(host: CascadingSelectHost, name: string, value: string): void {
  const internals = getCascadingSelectInternals(host);
  internals.tokens[name] = value;
  host.style.setProperty(name, value);
}

/** Executes exportTheme for WarCascadingSelect. */
export function exportTheme(host: CascadingSelectHost): string {
  const internals = getCascadingSelectInternals(host);
  return JSON.stringify({
    themeVersion: 1,
    theme: host.theme,
    tokens: internals.tokens,
  });
}

/** Executes importTheme for WarCascadingSelect. */
export function importTheme(host: CascadingSelectHost, json: string): void {
  const data = JSON.parse(json) as {
    themeVersion?: number;
    theme?: string;
    tokens?: Record<string, string>;
  };
  if (data.themeVersion !== 1) throw new Error('Unsupported theme version');
  if (data.theme) host.theme = data.theme;
  for (const [name, value] of Object.entries(data.tokens ?? {}))
    host.setToken(name, value);
}

/** Executes setMessages for WarCascadingSelect. */
export function setMessages(host: CascadingSelectHost, messages: CascadingMessageOverrides): void {
  host.messages = { ...host.messages, ...messages };
}

/** Executes setLocale for WarCascadingSelect. */
export function setLocale(host: CascadingSelectHost, locale: string): void {
  const previous = host.locale;
  host.locale = locale;
  host.emit('localechange', { locale, previous, value: host.value });
}

/** Executes fieldText for WarCascadingSelect. */
export function fieldText(host: CascadingSelectHost, node: CascadingNode): string {
  const nodes = cascadingSelectPath(node);
  const labels = nodes.map((n, i) =>
    host.levelFormat ? host.levelFormat(n.label, i) : n.label,
  );
  if (host.displayMode === 'leaf') return labels.at(-1) ?? '';
  if (host.formatPath) return host.formatPath(labels);
  const separator =
    host.localeSeparators?.[lang(host)] ??
    host.localeSeparators?.[lang(host).split('-')[0] ?? ''] ??
    host.separator;
  return labels.join(separator === '/' ? ' / ' : ` ${separator} `);
}
