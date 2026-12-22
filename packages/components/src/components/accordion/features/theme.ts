import { html, type ReactiveController } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { devWarn } from '../../../base/dev-warn.js';
import { WarTheme, subscribeAccordionTheme } from '../accordion-theme.js';
import type { WarAccordion } from '../war-accordion.js';

type ThemeSource = 'api' | 'system' | 'registry';
type Emitter = { emit(name: string, detail: unknown): boolean };

/** Why the theme of each host changes next; `api` unless a listener set it. */
const sources = new WeakMap<WarAccordion, ThemeSource>();

/** The theme name in effect, following the system for `auto`. */
const getThemeName = (host: WarAccordion): string => {
  if (host.theme !== 'auto') return host.theme;
  if (
    host.contrastMapping &&
    globalThis.matchMedia?.('(prefers-contrast: more)').matches
  )
    return 'high-contrast';
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

/** Resolves the theme before a render and announces a change. */
export function resolveTheme(host: WarAccordion): void {
  const previous = host.resolvedTheme;
  const reason = sources.get(host) ?? 'api';
  host.resolvedTheme = getThemeName(host);
  if (
    host.theme &&
    (previous !== host.resolvedTheme || reason === 'registry')
  ) {
    const detail = {
      theme: host.resolvedTheme,
      source: host.theme === 'auto' ? 'system' : reason,
    };
    (host as unknown as Emitter).emit('theme-change', detail);
    host.dispatchEvent(
      new CustomEvent('themeChange', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }
  sources.set(host, 'api');
}

/** The token declarations of the theme in effect. */
const getThemeCss = (host: WarAccordion): string => {
  const rule = (name: string) =>
    Object.entries(WarTheme.resolve(name))
      .map(([key, value]) => `${key}:${value}`)
      .join(';');
  try {
    if (host.theme === 'auto')
      return `:host{${rule('light')}}@media(prefers-color-scheme:dark){:host{${rule('dark')}}}${host.contrastMapping ? `@media(prefers-contrast:more){:host{${rule('high-contrast')}}}` : ''}`;
    return `:host{${rule(host.resolvedTheme || host.theme)}}`;
  } catch {
    devWarn('war-accordion-list', `Unknown theme: ${host.theme}`);
    return '';
  }
};

/** The style element of the theme. */
export function render(host: WarAccordion): unknown {
  return host.theme
    ? unsafeHTML(`<style>${getThemeCss(host)}</style>`)
    : html``;
}

/** Follows the theme registry, and the system for `auto`, while connected. */
export function createController(host: WarAccordion): ReactiveController {
  const queries = () =>
    ['(prefers-color-scheme: dark)', '(prefers-contrast: more)'].map((query) =>
      globalThis.matchMedia?.(query),
    );
  const change = () => {
    if (host.theme !== 'auto') return;
    sources.set(host, 'system');
    host.requestUpdate();
  };
  let cleanup: (() => void) | undefined;
  return {
    hostConnected() {
      const unsubscribe = subscribeAccordionTheme((removed, base) => {
        if (removed === host.theme) {
          devWarn(
            'war-accordion-list',
            `Theme ${removed} was removed; using ${base}.`,
          );
          host.theme = base ?? 'light';
        }
        sources.set(host, 'registry');
        host.requestUpdate();
      });
      const lists = queries();
      lists.forEach((query) => query?.addEventListener?.('change', change));
      cleanup = () => {
        unsubscribe();
        lists.forEach((query) =>
          query?.removeEventListener?.('change', change),
        );
      };
    },
    hostDisconnected() {
      cleanup?.();
    },
  };
}
