// Purpose rules: the reviewed layer of the catalog. Each rule names one job that several components
// do on their own, and gathers every function that does it, whatever its name or code. A function
// joins the first rule it matches. Names follow rule 4 (approved verb + object); `area` is the folder
// under `functions/`.
//
// match(fn, ctx): fn is the function record (see extract.mjs); ctx.key is the normalized name
// (names.mjs) and ctx.src the normalized source tokens joined by spaces (strings keep their text).

import { FORM_INTL_PURPOSES } from './purposes-form-intl.mjs';
import { A11Y_THEME_LAYOUT_PURPOSES } from './purposes-a11y-theme-layout.mjs';
import { DATA_EVENTS_KEYBOARD_PURPOSES } from './purposes-data-events-keyboard.mjs';
import { INTL_A11Y_KEYBOARD_LAYOUT_PURPOSES } from './purposes-intl-a11y-keyboard-layout.mjs';
import { EVENTS_DATA_TOOLING_PURPOSES } from './purposes-events-data-tooling.mjs';

export const PURPOSES = [
  ...FORM_INTL_PURPOSES,
  ...A11Y_THEME_LAYOUT_PURPOSES,
  ...DATA_EVENTS_KEYBOARD_PURPOSES,
  ...INTL_A11Y_KEYBOARD_LAYOUT_PURPOSES,
  ...EVENTS_DATA_TOOLING_PURPOSES,
];
