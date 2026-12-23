import {
  emitSearchResult,
  applyFindQuery,
  applyFindNext,
  applyFindPrevious,
  applyFindClear,
  openFind,
  closeFind,
  applyMatchReveal,
} from './code-view-find.js';
import {
  toggleRanges,
  applyFold,
  applyUnfold,
  applyFoldAll,
  applyUnfoldAll,
  applyExpand,
  applyCollapse,
} from './code-view-fold.js';
import { getCodeViewHost } from './code-view-host.js';
import { updateMarks } from './code-view-model.js';
import {
  applyScrollToLine,
  applyRangeReveal,
  applyDiagnosticJump,
  applyNextProblem,
  applyPreviousProblem,
  getPathAt,
  getLineAnchor,
  parseLineAnchor,
} from './code-view-navigation.js';
import { applyRevalidation } from './code-view-validation.js';
import type * as codeView from '@warlockcode/warui-core/code-view';
import { CodeViewTextApiBase } from './code-view-base-text-api.js';

/** Exposes the find, scroll, problem navigation, folding and anchor methods of the code view. */
export class CodeViewFindNavigationBase extends CodeViewTextApiBase {
  /** Why the last search found nothing: `invalid` pattern or `slow` (time budget). */
  get searchError(): 'invalid' | 'slow' | undefined {
    const host = getCodeViewHost(this);
    return host.searchErr;
  }

  /** Coalesces state changes into one `war-code-view-search-change` event (CODEV-A23-F09). */
  private emitSearchResult(source: 'api' | 'ui'): void {
    return emitSearchResult(getCodeViewHost(this), source);
  }

  get matchCount(): number {
    const host = getCodeViewHost(this);
    return host.hits.length;
  }

  /** 1-based index of the current match, 0 when there is none. */
  get currentMatch(): number {
    const host = getCodeViewHost(this);
    return host.hits.length ? host._matchIndex + 1 : 0;
  }

  /** Highlights every match of `query`; returns how many were found. */
  find(query: string, options: codeView.SearchOptions = {}): number {
    return applyFindQuery(getCodeViewHost(this), query, options);
  }

  findNext(): boolean {
    return applyFindNext(getCodeViewHost(this));
  }

  findPrevious(): boolean {
    return applyFindPrevious(getCodeViewHost(this));
  }

  clearFind(): void {
    return applyFindClear(getCodeViewHost(this));
  }

  openFind(): void {
    return openFind(getCodeViewHost(this));
  }

  closeFind(): void {
    return closeFind(getCodeViewHost(this));
  }

  private async applyMatchReveal(): Promise<void> {
    return applyMatchReveal(getCodeViewHost(this));
  }

  private updateMarks(): void {
    return updateMarks(getCodeViewHost(this));
  }

  /** Scrolls a shown line (1-based) into view; with a virtualized list the line is rendered first. */
  async scrollToLine(n: number): Promise<boolean> {
    return applyScrollToLine(getCodeViewHost(this), n);
  }

  /** Highlights lines `from` to `to` for a moment and scrolls to the first (CODEV-A16-F11). */
  async revealRange(from: number, to: number = from): Promise<boolean> {
    return applyRangeReveal(getCodeViewHost(this), from, to);
  }

  private get virtualActive(): boolean {
    const host = getCodeViewHost(this);
    return (
      !host.wrap &&
      !host.diffRows &&
      host.virtualize > 0 &&
      host.rawLines.length > host.virtualize
    );
  }

  /** Moves to a problem (0-based) and announces it. */
  goToDiagnostic(index: number): boolean {
    return applyDiagnosticJump(getCodeViewHost(this), index);
  }

  nextProblem(): boolean {
    return applyNextProblem(getCodeViewHost(this));
  }

  previousProblem(): boolean {
    return applyPreviousProblem(getCodeViewHost(this));
  }

  /** Runs the built-in checks and the validator now. */
  async revalidate(): Promise<void> {
    return applyRevalidation(getCodeViewHost(this));
  }

  /** Foldable ranges for the current text and `folding` mode. */
  foldRanges(): readonly codeView.FoldRange[] {
    return toggleRanges(getCodeViewHost(this));
  }

  /** Folds the range that starts at a 1-based line, or a `{start, end}` range. Returns false when there is none. */
  fold(range: number | { start: number }): boolean {
    return applyFold(getCodeViewHost(this), range);
  }

  unfold(start: number): boolean {
    return applyUnfold(getCodeViewHost(this), start);
  }

  /** Folds every range, or only those nested at most `level` deep (1 = outermost). */
  foldAll(level = Infinity): void {
    return applyFoldAll(getCodeViewHost(this), level);
  }

  unfoldAll(): void {
    return applyUnfoldAll(getCodeViewHost(this));
  }

  /** Path of the JSON value at a 1-based line and column, or `null`. */
  pathAt(line: number, column: number): string | null {
    return getPathAt(getCodeViewHost(this), line, column);
  }

  /** Anchor text for a line, for example `L12`. The component never changes the page URL. */
  lineAnchor(line: number): string {
    return getLineAnchor(getCodeViewHost(this), line);
  }

  /** Parses `#L12`, `L12` or `#L12-L14` into a line range, or `null`. */
  parseLineAnchor(hash: string): readonly [number, number] | null {
    return parseLineAnchor(getCodeViewHost(this), hash);
  }

  /** Opens the code at full size in a modal dialog; focus returns to the trigger on close. */
  expand(): void {
    return applyExpand(getCodeViewHost(this));
  }

  collapse(): void {
    return applyCollapse(getCodeViewHost(this));
  }
}
