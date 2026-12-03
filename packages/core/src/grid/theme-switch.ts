import { GridConfigError } from './create-grid.js';

export type GridThemeName = 'light' | 'dark';

/** Payload of the `themechange` callback and DOM event. */
export interface ThemeChange {
  readonly previous: GridThemeName;
  readonly next: GridThemeName;
}

export interface ThemeSwitchOptions {
  /** Explicit theme. When set it wins over an ancestor `data-war-theme`. */
  readonly theme?: GridThemeName;
  readonly onThemeChange?: (event: ThemeChange) => void;
}

export interface ThemeSwitch {
  /** The effective theme: option, then ancestor attribute, then light. */
  getTheme(): GridThemeName;
  /** Where the effective theme comes from. */
  getSource(): 'option' | 'ancestor' | 'default';
  /** Sets the explicit theme. `undefined` clears it so the ancestor or default applies. */
  setTheme(theme: GridThemeName | undefined): void;
  onThemeChange(listener: (event: ThemeChange) => void): () => void;
  dispose(): void;
}

const names: readonly string[] = ['light', 'dark'];
const isTheme = (value: unknown): value is GridThemeName =>
  typeof value === 'string' && names.includes(value);

/** Palette values of the two themes. Only token values change on a switch. */
export const gridThemePalettes: Readonly<
  Record<GridThemeName, Readonly<Record<string, string>>>
> = Object.freeze({
  light: Object.freeze({
    'color-surface': '#ffffff',
    'color-on-surface': '#1f2937',
    'color-border': '#64748b',
    'color-focus-ring': '#1d4ed8',
    'color-primary': '#1d4ed8',
    'color-on-primary': '#ffffff',
  }),
  dark: Object.freeze({
    'color-surface': '#111827',
    'color-on-surface': '#f8fafc',
    'color-border': '#94a3b8',
    'color-focus-ring': '#93c5fd',
    'color-primary': '#93c5fd',
    'color-on-primary': '#172554',
  }),
});

/** CSS that defines the global tokens for `[data-war-theme]` scopes. */
export function gridThemePaletteCss(): string {
  return (['light', 'dark'] as const)
    .map((name) => {
      const decls = Object.entries(gridThemePalettes[name])
        .map(([token, value]) => `--war-${token}:${value}`)
        .join(';');
      return `[data-war-theme="${name}"]{${decls}}`;
    })
    .join('');
}

/**
 * Runtime light and dark switching. A switch only changes the `data-war-theme`
 * attribute, so rows, scroll, selection and editors are untouched.
 */
export function createThemeSwitch(
  host: HTMLElement,
  options: ThemeSwitchOptions = {},
): ThemeSwitch {
  if (options.theme !== undefined && !isTheme(options.theme))
    throw new GridConfigError('theme', 'expected "light" or "dark"');
  let explicit: GridThemeName | undefined = options.theme;
  const listeners = new Set<(event: ThemeChange) => void>();
  if (options.onThemeChange) listeners.add(options.onThemeChange);
  let disposed = false;

  const ancestor = (): GridThemeName | undefined => {
    const value = host.parentElement
      ?.closest('[data-war-theme]')
      ?.getAttribute('data-war-theme');
    return isTheme(value) ? value : undefined;
  };
  const resolve = (): GridThemeName => explicit ?? ancestor() ?? 'light';
  const apply = () => {
    if (explicit) host.setAttribute('data-war-theme', explicit);
    else host.removeAttribute('data-war-theme');
  };
  apply();
  let current = resolve();

  const refresh = () => {
    if (disposed) return;
    const next = resolve();
    if (next === current) return;
    const event: ThemeChange = { previous: current, next };
    current = next;
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch (error) {
        console.error(error);
      }
    }
    if (typeof CustomEvent === 'function')
      host.dispatchEvent(new CustomEvent('themechange', { detail: event }));
  };

  let observer: MutationObserver | undefined;
  if (typeof MutationObserver === 'function') {
    observer = new MutationObserver(refresh);
    observer.observe(host.ownerDocument, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-war-theme'],
    });
  }

  return {
    getTheme: () => current,
    getSource: () =>
      explicit ? 'option' : ancestor() ? 'ancestor' : 'default',
    setTheme(theme) {
      if (disposed) return;
      if (theme !== undefined && !isTheme(theme))
        throw new GridConfigError('theme', 'expected "light" or "dark"');
      explicit = theme;
      apply();
      refresh();
    },
    onThemeChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      observer?.disconnect();
      listeners.clear();
    },
  };
}
