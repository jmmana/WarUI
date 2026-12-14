import { registerDataViewFeatures } from './features.js';
import { getResolvedLocale } from './i18n.js';

interface DirHost extends HTMLElement {
  locale?: string;
  readonly shadowRoot: ShadowRoot | null;
}

const RTL_LANGUAGES = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'ug',
  'yi',
  'dv',
  'ckb',
]);

/** Icon registry: directional icons mirror in RTL, logos and media do not. */
export const ICON_MIRROR: Record<string, boolean> = {
  'arrow-next': true,
  'arrow-previous': true,
  'chevron-start': true,
  'chevron-end': true,
  'sort-ascending': false,
  'sort-descending': false,
  'media-play': false,
  logo: false,
  check: false,
};
export const mirrorsInRtl = (icon: string): boolean =>
  ICON_MIRROR[icon] ?? false;

/** Direction of a locale from Intl.Locale text info, else a language list. */
export function directionOf(locale: string): 'ltr' | 'rtl' {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getTextInfo?: () => { direction: string };
      textInfo?: { direction: string };
    };
    const direction = (info.getTextInfo?.() ?? info.textInfo)?.direction;
    if (direction === 'rtl' || direction === 'ltr') return direction;
    return RTL_LANGUAGES.has(info.language) ? 'rtl' : 'ltr';
  } catch {
    return 'ltr';
  }
}

/** dir 'ltr' or 'rtl' wins; 'auto' derives from the resolved locale. */
export function resolveDir(host: DirHost): 'ltr' | 'rtl' {
  if (
    (host as unknown as { a11y?: { pseudoLocale?: string } }).a11y
      ?.pseudoLocale === 'rtl'
  )
    return 'rtl';
  const dir = host.getAttribute('dir') ?? host.dir;
  if (dir === 'rtl' || dir === 'ltr') return dir;
  if (dir === 'auto')
    return directionOf(host.locale || getResolvedLocale(host as never));
  return getComputedStyle(host).direction === 'rtl' ? 'rtl' : 'ltr';
}

/** Distance scrolled from the inline-start edge, normalized across browsers. */
export function inlineScrollStart(el: HTMLElement, dir: 'ltr' | 'rtl'): number {
  return dir === 'rtl' ? Math.abs(el.scrollLeft) : el.scrollLeft;
}

const CSS = `:host([data-resolved-dir='rtl']) [data-mirror-in-rtl]{transform:scaleX(-1)}`;

export function syncDir(host: DirHost): void {
  const resolved = resolveDir(host);
  host.setAttribute('data-resolved-dir', resolved);
  if (host.getAttribute('dir') === 'auto')
    host.style.setProperty('direction', resolved);
  const root = host.shadowRoot;
  if (root && !root.querySelector('style[data-war-dir]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-dir', '');
    style.textContent = CSS;
    root.append(style);
  }
  for (const icon of root?.querySelectorAll<HTMLElement>('[data-war-icon]') ??
    [])
    icon.toggleAttribute(
      'data-mirror-in-rtl',
      mirrorsInRtl(icon.getAttribute('data-war-icon') ?? ''),
    );
}

registerDataViewFeatures({ syncDir: syncDir, resolveDir: resolveDir });

/** Direction-aware key table: the key that moves to the next/previous item horizontally. */
export function keyTable(dir: 'ltr' | 'rtl'): Record<string, string> {
  const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const backward = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
  return {
    [forward]: 'Next item in the row',
    [backward]: 'Previous item in the row',
    ArrowDown: 'Item below',
    ArrowUp: 'Item above',
    Home: 'First item in the row',
    End: 'Last item in the row',
    'Ctrl+Home': 'First item',
    'Ctrl+End': 'Last item',
  };
}
