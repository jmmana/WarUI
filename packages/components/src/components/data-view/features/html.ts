/**
 * The HTML sanitizer behind `templateContext.html`: loaded when a template
 * takes the context, or with the first call that renders HTML.
 *
 * The module registers itself as it evaluates; taking one value from it by
 * name is what keeps it in a bundle.
 */
import { sanitizeDataViewHtml } from '../sanitize.js';

/** One value of every module of the feature. */
export const htmlParts = [sanitizeDataViewHtml] as const;
