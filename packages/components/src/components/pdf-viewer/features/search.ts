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

export function createController(host: WarPdfViewer): SearchController {
  return new SearchController(host);
}

const getSearch = (host: PdfViewerBase) =>
  getFeatureController<SearchController>(host, 'search');

export function render(host: WarPdfViewer): TemplateResult | undefined {
  const search = getSearch(host);
  return search && renderSearchBar(host, search);
}

export function runSearch(
  host: PdfViewerBase,
  query: string,
  options: WarPdfViewerSearchOptions,
): Promise<WarPdfViewerSearchDetail> {
  const search = getSearch(host);
  return search
    ? search.run(query, options)
    : Promise.resolve(host.searchInfo);
}

export function showMatch(host: PdfViewerBase, step: 1 | -1): void {
  getSearch(host)?.step(step);
}

export function clear(host: PdfViewerBase): void {
  getSearch(host)?.clear();
}
