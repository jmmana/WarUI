import type * as Corpus from './features/corpus.js';
import { WordIndex } from './word-layout.js';
import type { WarWordCloudWord } from './word-cloud-types.js';
import { getString } from './word-cloud-palettes.js';
import { field, toNumber } from '../chart-kit/chart-element.js';
import { getWordCloudHost } from './word-cloud-host.js';
import { WarWordCloudBaseState } from './word-cloud-base-state.js';

/** Word lookup, overlap checks, folding and collecting of the word cloud. */
export abstract class WarWordCloudBaseWords extends WarWordCloudBaseState {
  /** The word under a point, found through a quadtree; coordinates are those of `getLayoutItems()`. */
  wordAt(x: number, y: number): string | undefined {
    const host = getWordCloudHost(this);
    host.wordIndex ??= WordIndex.from(host.placements.values());
    const key = host.wordIndex.queryPoint(x, y);
    return key === undefined
      ? undefined
      : host.entries.find((w) => this.fold(w.text) === key)?.text;
  }
  /** True when two placed words overlap, judged by their boxes. */
  hasOverlaps(): boolean {
    const host = getWordCloudHost(this);
    const placed = [...host.placements.values()].filter((p) => p.placed);
    for (let i = 0; i < placed.length; i += 1)
      for (let j = i + 1; j < placed.length; j += 1) {
        const a = placed[i]!;
        const b = placed[j]!;
        if (
          Math.abs(a.x - b.x) < (a.width + b.width) / 2 - 0.5 &&
          Math.abs(a.y - b.y) < (a.height + b.height) / 2 - 0.5
        )
          return true;
      }
    return false;
  }
  // Data

  private fold(word: string): string {
    let out = this.caseSensitive
      ? word
      : word.toLocaleLowerCase(this.resolvedLocale);
    if (this.foldDiacritics) out = out.normalize('NFD').replace(/\p{M}/gu, '');
    return out;
  }
  private collect(records: unknown[]): WarWordCloudWord[] {
    const host = getWordCloudHost(this);
    host.stats.tokens = 0;
    const list: WarWordCloudWord[] = [];
    if (this.corpus) {
      host.stats.tokens = 0;
      return this.feature<typeof Corpus>('corpus')?.count(this) ?? [];
    }
    for (const raw of this.words ?? records) {
      const pair = Array.isArray(raw) ? raw : null;
      const text = getString(
        pair
          ? pair[0]
          : typeof raw === 'string'
            ? raw
            : field(raw, this.labelField),
      );
      const value = toNumber(
        pair
          ? pair[1]
          : typeof raw === 'string'
            ? 1
            : field(raw, this.valueField),
      );
      if (!text || value === null || !Number.isFinite(value)) continue;
      const rec = (
        raw && typeof raw === 'object' && !pair ? raw : {}
      ) as Record<string, unknown>;
      list.push({
        ...rec,
        text,
        value,
        category: getString(field(raw, this.categoryField)) || undefined,
        delta: toNumber(field(raw, this.deltaField)) ?? undefined,
        href: getString(field(raw, this.hrefField)) || undefined,
      });
    }
    host.stats.tokens = list.length;
    return list;
  }
}
