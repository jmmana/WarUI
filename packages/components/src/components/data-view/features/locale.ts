/**
 * What `locale`, `messages`, `formatting`, `indexBar`, `dir` and formatted
 * columns bring: message packs, number and date formats, direction, bidi safety,
 * the index bar, typed input parsing and pseudo-localization.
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

/** One value of every module of the feature. */
export const localeParts = [
  getMessage,
  bidiCell,
  syncDir,
  formatCell,
  syncIndex,
  parseValue,
  applyPseudo,
  foldSearch,
] as const;
