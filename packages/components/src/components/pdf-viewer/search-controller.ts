/** Reads the pages for a query, keeps the matches and shows the current one. */
import { getPagesController } from './pages-controller.js';
import type { PageView } from './pages-view.js';
import { updateHighlights } from './pages-text.js';
import type { PdfViewerBase } from './pdf-viewer-base.js';
import type {
  WarPdfViewerDocument,
  WarPdfViewerSearchDetail,
  WarPdfViewerSearchOptions,
  WarPdfViewerTextRun,
} from './pdf-viewer-types.js';
import { getMatches, type MatchPart } from './search-match.js';

interface Match {
  page: number;
  parts: MatchPart[];
}

export class SearchController {
  query = '';
  options: WarPdfViewerSearchOptions = {};
  private matches: Match[] = [];
  private index = -1;
  /** Grows with every new search, so an old one stops. */
  private generation = 0;
  private doc: WarPdfViewerDocument | null = null;
  private ran = '';
  private texts = new Map<number, readonly WarPdfViewerTextRun[]>();

  constructor(private readonly host: PdfViewerBase) {}

  hostConnected(): void {}

  hostUpdated(): void {
    const pages = getPagesController(this.host);
    if (pages) pages.decorate = this.renderHighlights;
    if (this.doc && this.doc !== this.host.handle) {
      this.doc = null;
      this.clear();
    }
  }

  /** The runs of a page, read once per document. */
  private async getRuns(page: number): Promise<readonly WarPdfViewerTextRun[]> {
    let runs = this.texts.get(page);
    if (runs) return runs;
    try {
      runs = (await (await this.doc!.getPage(page)).getText?.()) ?? [];
    } catch {
      runs = [];
    }
    this.texts.set(page, runs);
    return runs;
  }

  async run(
    query: string,
    options: WarPdfViewerSearchOptions = this.options,
  ): Promise<WarPdfViewerSearchDetail> {
    const doc = this.host.handle;
    if (doc !== this.doc) this.texts.clear();
    this.doc = doc;
    this.query = query;
    this.options = options;
    this.ran = query;
    const generation = ++this.generation;
    this.matches = [];
    this.index = -1;
    const from = this.host.page;
    const total = doc && query.trim() ? doc.pageCount : 0;
    for (let page = 1; page <= total; page++) {
      const runs = await this.getRuns(page);
      if (generation !== this.generation) return this.host.searchInfo;
      const found = getMatches(runs, query, options);
      for (const parts of found) this.matches.push({ page, parts });
      if (this.index < 0 && found.length && page >= from)
        this.setCurrent(this.matches.length - found.length, true);
      else if (found.length || page % 20 === 0) this.emitProgress(true);
    }
    if (this.index < 0 && this.matches.length) this.setCurrent(0, true);
    return this.emitSummary();
  }

  /** True when this query was already searched, so Enter can step. */
  hasRun(query: string): boolean {
    return this.ran === query;
  }

  /** Reports the end of a search, also to screen readers. */
  private emitSummary(): WarPdfViewerSearchDetail {
    this.emitProgress(false);
    this.updatePages();
    const { query, current, total } = this.host.searchInfo;
    if (query.trim())
      this.host.announceText(
        total ? 'pdfViewerSearchResult' : 'pdfViewerSearchNone',
        { current, total },
      );
    return this.host.searchInfo;
  }

  private emitProgress(busy: boolean): void {
    const detail = {
      query: this.query,
      current: this.index + 1,
      total: this.matches.length,
      busy,
    };
    this.host.searchInfo = detail;
    this.host.send('search-change', detail);
  }

  /** Makes a match the current one and brings it into view. */
  private setCurrent(index: number, busy: boolean): void {
    this.index = index;
    this.emitProgress(busy);
    this.host.page = this.matches[index]!.page;
    this.updatePages();
  }

  step(direction: 1 | -1): void {
    const count = this.matches.length;
    if (!count) return;
    const next = (this.index + direction + count) % count;
    this.setCurrent(next, this.host.searchInfo.busy);
    this.host.announceText('pdfViewerSearchResult', {
      current: next + 1,
      total: count,
    });
  }

  clear(): void {
    this.generation++;
    this.query = '';
    this.ran = '';
    this.matches = [];
    this.index = -1;
    this.emitProgress(false);
    this.updatePages();
  }

  /** Highlights a page that was just drawn. */
  private readonly renderHighlights = (view: PageView): void => {
    if (!view.text) return;
    const ranges = this.matches.flatMap((match, index) =>
      match.page === view.page
        ? match.parts.map((part) => ({
            ...part,
            current: index === this.index,
          }))
        : [],
    );
    updateHighlights(view.text, ranges);
    const mark = view.text.element.querySelector('mark.is-current');
    if (mark) this.focusMatch(mark);
  };

  private updatePages(): void {
    const pages = getPagesController(this.host);
    if (!pages) return;
    pages.decorate = this.renderHighlights;
    // After the page moved, so the current match can be brought into view.
    void this.host.updateComplete.then(() => {
      for (const view of pages.views.values()) this.renderHighlights(view);
    });
  }

  /** Scrolls the viewport, never the page around it, to a match. */
  private focusMatch(mark: Element): void {
    const viewport = this.host.renderRoot.querySelector('.viewport');
    if (!viewport) return;
    const box = viewport.getBoundingClientRect();
    const target = mark.getBoundingClientRect();
    if (target.top < box.top || target.bottom > box.bottom)
      viewport.scrollTop += target.top - box.top - box.height / 3;
    if (target.left < box.left || target.right > box.right)
      viewport.scrollLeft += target.left - box.left - box.width / 3;
  }
}
