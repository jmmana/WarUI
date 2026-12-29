/** The label of a row and what is said when it opens. */
import { formatFolded } from './search-match.js';
import { computeMatch, renderHighlight } from './value-direction.js';
import { getRegion } from './binding.js';
import type { GridContext } from './features/grid.js';

/** Says what the user opened or closed. */
export function emitToggleNews(
  context: GridContext,
  name: string,
  isOpen: boolean,
): void {
  const key = isOpen ? 'propertyGridOpened' : 'propertyGridClosed';
  getRegion(context.host).announce(context.text(key, { name }));
}

/** The label, with what the search matched marked. */
export function renderLabel(context: GridContext, label: string): unknown {
  const { host, locale } = context;
  const term = host.search.trim();
  const fold = (text: string) => formatFolded(text, locale, host.searchOptions);
  return term ? renderHighlight(label, computeMatch(label, term, fold)) : label;
}
