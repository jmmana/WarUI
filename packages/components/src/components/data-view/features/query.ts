/**
 * What filters and finds beyond plain text: filter expressions and their
 * operators, fuzzy and locale-aware search, and the state kept in the URL.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle.
 */
import { evaluateExpression } from '../expression.js';
import { fuzzyMatch } from '../fuzzy.js';
import { foldSearch } from '../i18nsearch.js';
import { parseQueryState } from '../querystate.js';

/** One value of every module of the feature. */
export const queryParts = [evaluateExpression, fuzzyMatch, foldSearch, parseQueryState] as const;
