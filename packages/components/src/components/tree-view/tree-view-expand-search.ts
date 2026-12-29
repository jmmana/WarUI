/** Opening the way to matches, and going back when the search ends. */
import {
  mapRange,
  normalizeText,
} from '@warlockcode/warui-core/listbox/text-normalizer';
import type { TreeNode } from './tree-view-data.js';
import type { TreeViewHost } from './tree-view-host.js';
import { setManyOpen } from './tree-view-expand-bulk.js';

/** A text without accents or case, with the way back to the original. */
const getFoldedText = (text: string) =>
  normalizeText(text, { ignoreDiacritics: true, trim: false });

export class Search {
  /** The open nodes from before the search. */
  #snapshot: Set<string> | undefined;
  /** What the user opened while searching. */
  readonly #chosen = new Set<string>();
  #opened = new Set<string>();
  #needle = '';
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: TreeViewHost) {}

  /** Waits `searchDebounce` milliseconds of quiet, then searches. */
  handleQuery(): void {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(
      () => this.#applyQuery(),
      this.host.searchDebounce ?? 0,
    );
  }

  handleDisconnect(): void {
    clearTimeout(this.#timer);
  }

  /** Remembers what the user opens or closes during the search. */
  handleChoice(key: string, open: boolean): void {
    if (!this.#snapshot) return;
    if (open) this.#chosen.add(key);
    else this.#chosen.delete(key);
  }

  getRange(label: string): readonly [number, number] | undefined {
    if (!this.#needle) return undefined;
    const folded = getFoldedText(label);
    const at = folded.text.indexOf(this.#needle);
    return at < 0 ? undefined : mapRange(folded, at, at + this.#needle.length);
  }

  #applyQuery(): void {
    const query = (this.host.searchQuery ?? '').trim();
    const needle = query ? getFoldedText(query).text : '';
    if (!needle && !this.#snapshot) return;
    if (needle) {
      this.#snapshot ??= new Set(this.host.getExpandedKeys());
      this.#needle = needle;
      this.#openMatches(query);
    } else this.#applyRestore();
    this.host.requestUpdate();
  }

  #isMatch(node: TreeNode, query: string): boolean {
    const { data, filterPredicate } = this.host;
    if (filterPredicate) return filterPredicate(data.item(node), query);
    return getFoldedText(data.label(node)).text.includes(this.#needle);
  }

  #openMatches(query: string): void {
    const { host } = this;
    const wanted = new Set<string>();
    let matches = 0;
    host.data.model.forEachNode((node) => {
      if (!this.#isMatch(node, query)) return;
      matches++;
      if (host.expandMatchesSelf) wanted.add(node.id);
      for (let at = node.parent; at; at = at.parent) wanted.add(at.id);
    });
    host.announce(
      matches
        ? host.message('treeView.matches', { count: matches })
        : host.message('treeView.noMatches'),
    );
    if (host.autoExpandOnSearch === false) return;
    const before = new Set(host.getExpandedKeys());
    // Closes what an earlier query opened and this one does not need.
    const isOld = (key: string) =>
      this.#opened.has(key) && !this.#chosen.has(key);
    setManyOpen(
      host,
      (node) =>
        wanted.has(node.id) ? true : isOld(node.id) ? false : undefined,
      'search',
      {},
    );
    this.#opened = new Set(
      [...wanted].filter((key) => this.#opened.has(key) || !before.has(key)),
    );
    host.emitEvent('search-expand', { query, matches, keys: [...wanted] });
  }

  #applyRestore(): void {
    const snapshot = this.#snapshot!;
    if (this.host.restoreExpansionOnClear !== false)
      setManyOpen(
        this.host,
        (node) => snapshot.has(node.id) || this.#chosen.has(node.id),
        'search',
        {},
      );
    this.#snapshot = undefined;
    this.#needle = '';
    this.#chosen.clear();
    this.#opened.clear();
  }
}
