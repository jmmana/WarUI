import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

type Mode = NonNullable<WarDataViewTheme['mode']>;
type Density = 'compact' | 'standard' | 'comfortable';

interface SwitchHost extends HTMLElement {
  theme?: WarDataViewTheme;
  density?: Density;
}

export const THEME_STORAGE_KEY = 'war-data-view-theme';

/** Applies the new theme in one synchronous pass: no frame shows mixed tokens. */
export function setTheme(
  host: SwitchHost,
  mode: Mode,
  options: { persist?: boolean } = {},
): void {
  const from = host.theme?.mode;
  host.theme = { ...host.theme, mode };
  dataViewFeatures.syncTheme?.(host as never);
  dataViewFeatures.syncTokens?.(host as never);
  if (options.persist)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      /* storage unavailable */
    }
  if (from !== mode)
    host.dispatchEvent(
      new CustomEvent('war-theme-change', {
        bubbles: true,
        composed: true,
        detail: { from, to: mode },
      }),
    );
}

export function setDensity(host: SwitchHost, density: Density): void {
  host.density = density;
  dataViewFeatures.syncDensity?.(host as never);
}

/** Reads the persisted mode, if any. */
export function loadTheme(): Mode | undefined {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' ||
      value === 'dark' ||
      value === 'auto' ||
      value === 'high-contrast'
      ? value
      : undefined;
  } catch {
    return undefined;
  }
}

/** Inline script text for the document head: sets data-war-theme before first paint. */
export function prePaintScript(key = THEME_STORAGE_KEY): string {
  return `(function(){try{var m=localStorage.getItem(${JSON.stringify(key)});if(!m)return;var d=m==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;document.documentElement.setAttribute('data-war-theme',d);document.documentElement.style.setProperty('color-scheme',d==='light'?'light':'dark')}catch(e){}})()`;
}

registerDataViewFeatures({ setTheme, setDensity });
