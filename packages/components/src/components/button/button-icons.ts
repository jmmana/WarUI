import { html, nothing, type TemplateResult } from 'lit';
import type { BuiltinButtonIntent } from './button-colors.js';

import { setButtonIcons } from '../../functions/icon/set-button-icons.js';
import { getButtonIconCount } from '../../functions/icon/get-button-icon-count.js';
export { renderButtonStartGraphic } from '../../functions/icon/render-button-start-graphic.js';
export { setButtonIcons } from '../../functions/icon/set-button-icons.js';
/** Public name of `setButtonIcons`. */
export const registerButtonIcons = setButtonIcons;

export { hasButtonIcon } from '../../functions/icon/has-button-icon.js';
export { getButtonIconCount } from '../../functions/icon/get-button-icon-count.js';
/** Public name of `getButtonIconCount`. */
export const buttonIconCount = getButtonIconCount;

export const BUTTON_INTENT_ICONS: Readonly<
  Record<BuiltinButtonIntent, string>
> = {
  primary: 'M12 5v14M5 12h14',
  secondary: 'M4 7h16M4 12h16M4 17h10',
  neutral: 'M5 12h14',
  success: 'm6 12 4 4 8-8',
  warning: 'M12 3 2.5 20h19L12 3Zm0 6v5m0 3h.01',
  danger: 'm9 9 6 6m0-6-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  info: 'M12 10v6m0-8h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
};

export const NAMED_START_ICONS: Map<string, string> = new Map([
  ...Object.entries(BUTTON_INTENT_ICONS),
  ['plus', 'M12 5v14M5 12h14'],
  ['add', 'M12 5v14M5 12h14'],
  ['check', 'm6 12 4 4 8-8'],
  ['error', 'm9 9 6 6m0-6-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z'],
  ['close', 'm6 6 12 12M18 6 6 18'],
  ['arrow-right', 'M5 12h14m-6-6 6 6-6 6'],
  ['arrow-left', 'M19 12H5m6-6-6 6 6 6'],
  ['chevron-right', 'm9 6 6 6-6 6'],
  ['chevron-left', 'm15 6-6 6 6 6'],
]);

export const DIRECTIONAL_ICONS = new Set([
  'arrow-right',
  'arrow-left',
  'chevron-right',
  'chevron-left',
]);
