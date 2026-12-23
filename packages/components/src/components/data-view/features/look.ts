/**
 * What `theme`, `density`, `locale`, `messages`, `formatting`, `indexBar`,
 * `dir` and formatted columns bring: themes, tokens, states, parts, motion,
 * printing, message packs, number and date formats and direction.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle.
 */
import { getMessage } from '../i18n-bidi.js';
import { bidiCell } from '../i18nbidi.js';
import { syncDir } from '../i18ndir.js';
import { formatCell } from '../i18nformat-values.js';
import { syncIndex } from '../i18nindex.js';
import { parseValue } from '../i18nparse.js';
import { applyPseudo } from '../i18npseudo.js';
import { foldSearch } from '../i18nsearch.js';
import { syncTheme } from '../theme.js';
import { syncConditional } from '../themeconditional.js';
import { syncDensity } from '../themedensity.js';
import { syncHighContrast } from '../themehc.js';
import { getRowProps } from '../themeheadless.js';
import { installStyle } from '../themelayers.js';
import { syncLook } from '../themelook.js';
import { syncMotion2 } from '../thememotion.js';
import { syncParts } from '../themeparts.js';
import { printView } from '../themeprint.js';
import { syncScope } from '../themescope.js';
import { defaultSkeleton } from '../themeskeleton.js';
import { syncStates } from '../themestates.js';
import { setTheme } from '../themeswitch.js';
import { syncTokens } from '../themetokens-sync.js';

/** One value of every module of the feature. */
export const lookParts = [
  getMessage,
  bidiCell,
  syncDir,
  formatCell,
  syncIndex,
  parseValue,
  applyPseudo,
  foldSearch,
  syncTheme,
  syncConditional,
  syncDensity,
  syncHighContrast,
  getRowProps,
  installStyle,
  syncLook,
  syncMotion2,
  syncParts,
  printView,
  syncScope,
  defaultSkeleton,
  syncStates,
  setTheme,
  syncTokens,
] as const;
