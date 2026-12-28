/** The find and replace methods: names at once, running through a feature. */
import { loadFeature } from '../../base/features.js';
import type * as Find from './features/find.js';
import { MarkdownEditorCommandsBase } from './markdown-editor-base-commands.js';
import type {
  WarMarkdownEditorFindMatch,
  WarMarkdownEditorFindOptions,
} from './markdown-editor-types.js';

/** Find and replace of the markdown editor. */
export class MarkdownEditorFindBase extends MarkdownEditorCommandsBase {
  /** Loads find and replace and runs one of its functions; `fallback` when it cannot load. */
  private async handleFindCall<T>(
    fallback: T,
    name: keyof typeof Find,
    ...args: unknown[]
  ): Promise<T> {
    const api = await loadFeature<typeof Find>(this, 'find');
    return api
      ? (api[name] as (...all: unknown[]) => T)(this, ...args)
      : fallback;
  }

  /** Opens the find bar, searching for `query` or for the selected text. */
  openFind(query?: string): Promise<void> {
    return this.handleFindCall(undefined, 'openFind', query);
  }

  /** Closes the find bar and gives the focus back. */
  closeFind(): Promise<void> {
    return this.handleFindCall(undefined, 'closeFind');
  }

  /** Opens the find bar with the replace row. */
  openReplace(): Promise<void> {
    return this.handleFindCall(undefined, 'openReplace');
  }

  /** Selects the next match. */
  findNext(): Promise<void> {
    return this.handleFindCall(undefined, 'setNextMatch');
  }

  /** Selects the previous match. */
  findPrevious(): Promise<void> {
    return this.handleFindCall(undefined, 'setPreviousMatch');
  }

  /** Every match of `query` in the text, without opening the bar. */
  findMatches(
    query: string,
    options?: WarMarkdownEditorFindOptions,
  ): Promise<WarMarkdownEditorFindMatch[]> {
    return this.handleFindCall([], 'getMatches', query, options);
  }

  /** Replaces the current match of the open search; resolves with 0 when no search is open. */
  replaceCurrent(replacement: string): Promise<number> {
    return this.handleFindCall(0, 'applyCurrentReplacement', replacement);
  }

  /** Replaces every match of the open search as one undo step; resolves with how many, 0 without a search. */
  replaceAll(replacement: string): Promise<number> {
    return this.handleFindCall(0, 'applyAllReplacements', replacement);
  }
}
