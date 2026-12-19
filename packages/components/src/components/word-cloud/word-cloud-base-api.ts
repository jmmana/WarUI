import type { WarWordCloudStats, WarWordCloudLayoutItem, WarWordCloudWord, WarWordCloudDiagnostic } from './word-cloud-types.js';
import { getWordCloudHost } from './word-cloud-host.js';
import { WarWordCloudBaseMarks } from './word-cloud-base-marks.js';

/** Public statistics, search, word updates, exports and diagnostics of the word cloud. */
export abstract class WarWordCloudBaseApi extends WarWordCloudBaseMarks {
  // API

  getStats(): WarWordCloudStats {
    const host = getWordCloudHost(this);
    return { ...host.stats };
  }
  /** Every word with its place; words that did not fit have `placed: false`. */
  getLayoutItems(): WarWordCloudLayoutItem[] {
    const host = getWordCloudHost(this);
    return host.entries.map((w) => {
      const p = host.placements.get(host.fold(w.text));
      return {
        key: host.fold(w.text),
        text: w.text,
        x: Math.round(p?.x ?? 0),
        y: Math.round(p?.y ?? 0),
        size: Math.round((p?.size ?? 0) * 10) / 10,
        angle: p?.angle ?? 0,
        placed: !!p?.placed,
      };
    });
  }
  /** Marks the words that contain the query. */
  search(query: string): string[] {
    const host = getWordCloudHost(this);
    const text = host.fold(query.trim());
    this.highlightKeys = text
      ? this.marks.filter((m) => m.key.includes(text)).map((m) => m.key)
      : [];
    return this.highlightKeys;
  }
  /** Adds words, adding to the value of words that exist. */
  appendWords(more: WarWordCloudWord[]): void {
    const host = getWordCloudHost(this);
    const base = [...(this.words ?? (this.data as WarWordCloudWord[]))];
    for (const w of more) {
      const at = base.findIndex((b) => host.fold(b.text) === host.fold(w.text));
      if (at >= 0)
        base[at] = { ...base[at]!, value: base[at]!.value + w.value };
      else base.push(w);
    }
    this.words = base;
  }
  /** Sets the value of one word, adding it when it is new. */
  upsertWord(word: WarWordCloudWord): void {
    const host = getWordCloudHost(this);
    const base = [...(this.words ?? (this.data as WarWordCloudWord[]))];
    const at = base.findIndex(
      (b) => host.fold(b.text) === host.fold(word.text),
    );
    if (at >= 0) base[at] = { ...base[at]!, ...word };
    else base.push(word);
    this.words = base;
  }
  /** Draws the cloud again with another random start. */
  reseed(seed = Math.floor(Math.random() * 1e6)): void {
    this.seed = seed;
  }
  async exportData(format: 'json' | 'csv' = 'json'): Promise<string> {
    const host = getWordCloudHost(this);
    return format === 'csv'
      ? await this.toCSV()
      : JSON.stringify(
          host.entries.map(({ text, value, category }) => ({
            text,
            value,
            category,
          })),
          null,
          2,
        );
  }
  /** The cloud as a standalone SVG document. */
  exportSvg(): Promise<string> {
    return this.toSVG();
  }
  /** The cloud as a PNG, `scale` times the size on screen. */
  exportPng(options: { scale?: number } = {}): Promise<Blob> {
    return this.toPNG(options.scale ?? 2);
  }
  /** Saves the cloud as an image file. */
  async downloadImage(
    format: 'svg' | 'png' = 'png',
    filename?: string,
  ): Promise<void> {
    const before = this.exportName;
    if (filename) this.exportName = filename.replace(/\.(svg|png)$/i, '');
    try {
      await this.download(format);
    } finally {
      this.exportName = before;
    }
  }
  /** Checks that reading the cloud is possible. */
  getDiagnostics(): WarWordCloudDiagnostic[] {
    const out: WarWordCloudDiagnostic[] = [];
    if (!this.label && !this.heading)
      out.push({
        kind: 'no-label',
        message: 'Add a label or heading so the cloud has an accessible name',
      });
    const small = this.getLayoutItems().filter((i) => i.placed && i.size < 11);
    if (small.length)
      out.push({
        kind: 'small-text',
        message: `${small.length} words are drawn below 11px`,
      });
    const lost = this.getLayoutItems().filter((i) => !i.placed);
    if (lost.length)
      out.push({
        kind: 'unplaced',
        message: `${lost.length} words did not fit and are not drawn`,
      });
    return out;
  }
}
