/** Filtering by text, keeping the ancestors of matches (loaded with `filter`). */
import {
  mapRange,
  normalizeText,
} from '@warlockcode/warui-core/listbox/text-normalizer';
import type { TreeNode, TreeViewRow } from '../tree-view-data.js';
import { treeViewMatchStyles } from '../tree-view-match-styles.js';
import type { FilterFeature, TreeViewHost } from '../tree-view-host.js';

/** A cheap form of a text to search in: no accents, no case. */
const getPlainText = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** The same with the offsets back to the original, for the highlight. */
const getFoldedText = (text: string) =>
  normalizeText(text, { ignoreDiacritics: true, trim: false });

export const styles = treeViewMatchStyles;

class Filter implements FilterFeature {
  /** Nodes the user opened or closed while filtering. */
  readonly #choices = new Map<string, boolean>();
  #cache: { stamp: string; rows: TreeViewRow[]; matches: number } | undefined;
  #needle = '';
  #version = 0;
  #reported = '';

  constructor(private readonly host: TreeViewHost) {}

  rows(): TreeViewRow[] | undefined {
    const needle = getPlainText(this.host.filter.trim());
    if (needle !== this.#needle) {
      this.#needle = needle;
      this.#choices.clear();
    }
    if (!needle) return undefined;
    const model = this.host.data.model;
    const stamp = `${model.rev}|${model.ver}|${this.#version}|${needle}`;
    if (this.#cache?.stamp !== stamp) this.#cache = this.#computeRows(stamp);
    return this.#cache.rows;
  }

  #computeRows(stamp: string) {
    const { data } = this.host;
    const keep = new Set<TreeNode>();
    let matches = 0;
    data.model.forEachNode((node) => {
      if (!getPlainText(data.label(node)).includes(this.#needle)) return;
      matches++;
      for (let at: TreeNode | undefined = node; at; at = at.parent)
        keep.add(at);
    });
    const rows: TreeViewRow[] = [];
    const add = (siblings: readonly TreeNode[], level: number) => {
      siblings.forEach((node, index) => {
        const hasKept = node.children.some((child) => keep.has(child));
        const expandable = !data.model.isLeafNode(node);
        const expanded = expandable && (this.#choices.get(node.id) ?? hasKept);
        rows.push({
          node,
          key: node.id,
          level,
          posinset: index + 1,
          setsize: siblings.length,
          expandable,
          expanded,
        });
        // A match opened by hand shows all its children, matching or not.
        if (expanded)
          add(
            hasKept
              ? node.children.filter((child) => keep.has(child))
              : node.children,
            level + 1,
          );
      });
    };
    add(
      data.model.roots.filter((node) => keep.has(node)),
      1,
    );
    return { stamp, rows, matches };
  }

  toggle(key: string, open: boolean): void {
    const { model } = this.host.data;
    const node = model.getNode(key);
    if (!node) return;
    this.#choices.set(key, open);
    this.#version++;
    if (open && model.isLazy(node)) void model.loadNode(node);
    this.host.requestUpdate();
  }

  range(label: string): readonly [number, number] | undefined {
    if (!this.#needle) return undefined;
    const folded = getFoldedText(label);
    const at = folded.text.indexOf(this.#needle);
    return at < 0 ? undefined : mapRange(folded, at, at + this.#needle.length);
  }

  /** Says how many nodes match, once per query. */
  hostUpdated(): void {
    const query = this.#needle ? this.host.filter : '';
    if (query === this.#reported) return;
    this.#reported = query;
    this.rows();
    const matches = query ? (this.#cache?.matches ?? 0) : 0;
    this.host.emitEvent('filter', { query, matches });
    if (query)
      this.host.announce(
        matches
          ? this.host.message('treeView.matches', { count: matches })
          : this.host.message('treeView.noMatches'),
      );
  }
}

/** Creates the filter of one tree. */
export function createController(host: TreeViewHost): FilterFeature {
  return new Filter(host);
}
