/**
 * Theme (`theme`, `color-scheme`, an ancestor theme or a theme listener): the
 * host's `data-war-theme` and `data-resolved-scheme`, and theme-change reports.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { enumOr } from '../../../base/variants.js';
import { emitButtonEvent, createAncestorObserver } from '../button-host.js';
import { BUTTON_THEMES, COLOR_SCHEMES } from '../button-options.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host([data-war-theme='high-contrast']) [part='base'] {
      --war-button-border-width: 2px;
      box-shadow: none;
      background-image: none;
    }
  }
`;

interface ThemeState {
  query?: MediaQueryList;
  prefersDark?: boolean;
  lastTheme?: string;
  ownsTheme?: boolean;
}

const STATES = new WeakMap<WarButton, ThemeState>();

/** The nearest ancestor theme (`data-war-theme`, `data-theme`, `.dark`). */
export function resolveAncestorTheme(host: WarButton): 'light' | 'dark' | undefined {
  for (let node = host.parentElement; node; node = node.parentElement) {
    const theme =
      node.getAttribute('data-war-theme') ?? node.getAttribute('data-theme');
    if (theme === 'dark' || theme === 'light') return theme;
    if (node.classList.contains('dark')) return 'dark';
  }
  return undefined;
}

/** True when the button renders on a dark scheme. */
export function isDarkTheme(host: WarButton): boolean {
  const prefersDark = Boolean(STATES.get(host)?.prefersDark);
  const { theme, colorScheme } = host;
  if (theme === 'system') return prefersDark;
  if (theme === 'dark') return true;
  if (theme === 'light' || theme === 'high-contrast') return false;
  if (colorScheme === 'dark' || colorScheme === 'light')
    return colorScheme === 'dark';
  const ancestor = resolveAncestorTheme(host);
  return ancestor ? ancestor === 'dark' : prefersDark;
}

/** Writes the host theme attributes and reports a changed theme. */
export function syncTheme(host: WarButton): void {
  const state = STATES.get(host) ?? {};
  const mode = enumOr(host.theme, BUTTON_THEMES, 'auto');
  const theme =
    mode === 'system' ? (state.prefersDark ? 'dark' : 'light') : mode;
  const scheme = enumOr(host.colorScheme, COLOR_SCHEMES, 'system');
  const explicit =
    theme !== 'auto' ? theme : scheme !== 'system' ? scheme : undefined;
  // An ancestor theme only shows in data-resolved-scheme: mirroring it as
  // data-war-theme would re-declare the tokens and drop the app's overrides.
  if (explicit || state.ownsTheme)
    setAttributeValue(host, 'data-war-theme', explicit);
  state.ownsTheme = Boolean(explicit);
  const resolvedScheme = isDarkTheme(host) ? 'dark' : 'light';
  setAttributeValue(host, 'data-resolved-scheme', resolvedScheme);
  const resolved = explicit === 'high-contrast' ? explicit : resolvedScheme;
  if (state.lastTheme && state.lastTheme !== `${mode}:${resolved}`) {
    host.onThemeChange?.({ mode, resolved });
    emitButtonEvent(host, 'theme-change', { mode, resolved });
  }
  state.lastTheme = `${mode}:${resolved}`;
}

/** Follows the system scheme and ancestor themes while connected. */
export function createController(host: WarButton): WarFeatureController {
  let stopObserving: (() => void) | undefined;
  /** Follows a system scheme change; derived colours re-render. */
  const handleSchemeChange = (event: MediaQueryListEvent) => {
    const state = STATES.get(host);
    if (state) state.prefersDark = event.matches;
    syncTheme(host);
    host.requestUpdate();
  };
  /** Follows an ancestor theme change without re-rendering. */
  const handleAncestorChange = () => syncTheme(host);
  return {
    hostConnected() {
      const state: ThemeState = STATES.get(host) ?? {};
      STATES.set(host, state);
      state.query = host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      );
      state.prefersDark = Boolean(state.query?.matches);
      state.query?.addEventListener?.('change', handleSchemeChange);
      stopObserving = createAncestorObserver(
        host,
        ['data-war-theme', 'data-theme', 'class'],
        handleAncestorChange,
      );
      syncTheme(host);
    },
    hostDisconnected() {
      STATES.get(host)?.query?.removeEventListener?.(
        'change',
        handleSchemeChange,
      );
      stopObserving?.();
    },
    willUpdate(changed) {
      if (changed.has('theme') || changed.has('colorScheme')) syncTheme(host);
    },
  };
}
