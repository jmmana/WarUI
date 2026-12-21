/** Visual helpers of the toggle button, as public names. */
import { closestAcross } from './toggle-button-inherit.js';

export {
  TOGGLE_VARIANTS,
  TOGGLE_COLORS,
  TOGGLE_THEMES,
  TOGGLE_ALIGNS,
  visualStyles,
} from './toggle-button-visual-styles.js';
export { closestAcross, inheritedDensity } from './toggle-button-inherit.js';
export { enumOr as pickOne } from '../../base/variants.js';

/**
 * Resolves `auto` from `[data-theme]`, a `.dark` ancestor or the media query.
 * @exception sync-public-contract: exported function resolveTheme is public API; callers read its result at once.
 */
export function resolveTheme(el: Element): 'light' | 'dark' | 'high-contrast' {
  const tagged = closestAcross(el, '[data-theme]');
  const named = tagged?.getAttribute('data-theme');
  if (named === 'dark' || named === 'light' || named === 'high-contrast')
    return named;
  if (closestAcross(el, '.dark')) return 'dark';
  const view = el.ownerDocument.defaultView;
  return view?.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}
