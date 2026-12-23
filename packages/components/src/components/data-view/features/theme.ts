/**
 * What `theme` and `density` bring: built-in and custom themes, tokens, states,
 * parts, motion, conditional and unstyled styling, skeletons and printing.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle.
 */
import { syncTheme } from '../theme.js';
import { syncConditional } from '../themeconditional.js';
import { syncDensity } from '../themedensity.js';
import { syncHighContrast } from '../themehc.js';
import { getRowProps } from '../themeheadless.js';
import { installStyle } from '../themelayers.js';
import { syncMotion2 } from '../thememotion.js';
import { syncParts } from '../themeparts.js';
import { printView } from '../themeprint.js';
import { syncScope } from '../themescope.js';
import { defaultSkeleton } from '../themeskeleton.js';
import { syncStates } from '../themestates.js';
import { setTheme } from '../themeswitch.js';
import { syncTokens } from '../themetokens-sync.js';

/** One value of every module of the feature. */
export const themeParts = [
  syncTheme,
  syncConditional,
  syncDensity,
  syncHighContrast,
  getRowProps,
  installStyle,
  syncMotion2,
  syncParts,
  printView,
  syncScope,
  defaultSkeleton,
  syncStates,
  setTheme,
  syncTokens,
] as const;
