/**
 * Accessibility and the keyboard: roles, names, focus, announcements, shortcut
 * help and grid navigation. Loaded with `a11y`, `a11yRole` or `keyboardNavigation`.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle.
 */
import { syncAction } from '../a11yaction.js';
import { syncAnnouncer } from '../a11yannounce-results.js';
import { syncFocus } from '../a11yfocus.js';
import { syncForced } from '../a11yforced.js';
import { syncHelp } from '../a11yhelp.js';
import { syncMotion } from '../a11ymotion.js';
import { syncNames } from '../a11ynames.js';
import { syncNav } from '../a11ynav-typeahead.js';
import { syncPosition } from '../a11yposition.js';
import { syncRestore } from '../a11yrestore.js';
import { syncRing } from '../a11yring.js';
import { syncRoles } from '../a11yroles.js';
import { syncTarget } from '../a11ytarget.js';
import { syncKeyboard } from '../virtualkeys.js';

/** One value of every module of the feature. */
export const a11yParts = [
  syncAction,
  syncAnnouncer,
  syncFocus,
  syncForced,
  syncHelp,
  syncMotion,
  syncNames,
  syncNav,
  syncPosition,
  syncRestore,
  syncRing,
  syncRoles,
  syncTarget,
  syncKeyboard,
] as const;
