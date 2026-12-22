/** Text search with highlights. */
import type { TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import type { PdfViewerBase } from '../pdf-viewer-base.js';
import type {
  WarPdfViewerSearchDetail,
  WarPdfViewerSearchOptions,
} from '../pdf-viewer-types.js';
import { SearchController } from '../search-controller.js';
import { renderSearchBar } from '../search-render.js';
import type { WarPdfViewer } from '../war-pdf-viewer.js';

export { searchStyles as styles } from '../search-styles.js';

/** Creates the search behaviour of one viewer. */
export function createController(host: WarPdfViewer): SearchController {
  return new SearchController(host);
}

const getSearch = (host: PdfViewerBase) =>
  getFeatureController<SearchController>(host, 'search');

/** Renders the search bar. */
export function render(host: WarPdfViewer): TemplateResult | undefined {
  const search = getSearch(host);
  return search && renderSearchBar(host, search);
}

/** Searches the document and resolves with the matches. */
export function handleSearch(
  host: PdfViewerBase,
  query: string,
  options: WarPdfViewerSearchOptions,
): Promise<WarPdfViewerSearchDetail> {
  const search = getSearch(host);
  return search ? search.run(query, options) : Promise.resolve(host.searchInfo);
}

/** Moves to the next or previous match. */
export function handleMatchStep(host: PdfViewerBase, step: 1 | -1): void {
  getSearch(host)?.step(step);
}

/** Removes the search and its highlights. */
export function handleSearchClear(host: PdfViewerBase): void {
  getSearch(host)?.clear();
}
