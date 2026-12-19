import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import type { WarWordCloudWord } from './word-cloud-types.js';
import { parseCssColor, ensureContrast, contrastRatio } from './word-contrast.js';
import { seriesColor, field, toNumber } from '../chart-kit/chart-element.js';
import { PALETTES, getString } from './word-cloud-palettes.js';
import { getWordCloudHost } from './word-cloud-host.js';
import { WarWordCloudBaseWords } from './word-cloud-base-words.js';

/** Marks, contrast, palette colors and table data of the word cloud. */
export abstract class WarWordCloudBaseMarks extends WarWordCloudBaseWords {
  protected override buildMarks(records: unknown[]): WarChartMark[] {
    const host = getWordCloudHost(this);
    const list = this.selectWords(host.collect(records));
    const values = list.map((w) => w.value);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, max);
    const marks = list.map((w, index) => this.createMark(w, index, min, max));
    return this.sort === 'none' ? marks : this.sortMarks(marks);
  }
  private mergeDuplicateWords(list: WarWordCloudWord[]): WarWordCloudWord[] {
    const host = getWordCloudHost(this);
    const merged = new Map<string, WarWordCloudWord>();
    for (const w of list) {
      const key = host.fold(w.text);
      const have = merged.get(key);
      if (have) have.value += w.value;
      else merged.set(key, { ...w });
    }
    return [...merged.values()];
  }
  private selectWords(collected: WarWordCloudWord[]): WarWordCloudWord[] {
    const host = getWordCloudHost(this);
    let list = collected;
    if (this.mergeDuplicates) list = this.mergeDuplicateWords(list);
    host.stats.unique = list.length;
    if (this.includeWords) {
      const allow = new Set(this.includeWords.map((w) => host.fold(w)));
      list = list.filter((w) => allow.has(host.fold(w.text)));
    }
    list = list.filter((w) => w.value >= this.minWeight);
    list.sort((a, b) => b.value - a.value);
    const all = list.length;
    list = list.slice(0, this.maxWords);
    host.stats.shown = list.length;
    host.stats.hidden = Math.max(0, host.stats.unique - list.length);
    host.stats.total = list.reduce((s, w) => s + w.value, 0);
    host.entries = list;
    host.categories = [
      ...new Set(list.flatMap((w) => (w.category ? [w.category] : []))),
    ];
    if (all > this.maxWords)
      this.emit('data-warning', {
        warnings: [`${all - this.maxWords} words were left out by maxWords`],
      });
    return list;
  }
  private createMark(
    w: WarWordCloudWord,
    index: number,
    min: number,
    max: number,
  ): WarChartMark {
    const host = getWordCloudHost(this);
    const cat = w.category ? host.categories.indexOf(w.category) : -1;
    const mark: WarChartMark = {
      key: host.fold(w.text),
      label: w.text,
      value: w.value,
      percent: host.stats.total
        ? (w.value / host.stats.total) * 100
        : undefined,
      color: '',
      series: w.category,
      raw: w,
    };
    mark.color =
      this.colorFn?.(w, index) ??
      this.paletteColor(
        cat >= 0 ? cat : index,
        (w.value - min) / (max - min || 1),
        cat >= 0,
      );
    if (!this.colorFn)
      mark.color = this.colorFor({ ...mark, color: mark.color }, index);
    mark.color = this.contrasted(mark.color);
    return mark;
  }
  /** With `enforceContrast`, a literal colour is moved until it is readable on the background. */
  private contrasted(color: string): string {
    if (!this.enforceContrast) return color;
    const foreground = parseCssColor(color);
    const background = parseCssColor(this.contrastBackground);
    if (!foreground || !background) return color;
    return ensureContrast(foreground, background, this.minContrastRatio);
  }
  /** Contrast of every word's colour on the background, for display; undefined when a colour is a variable. */
  getContrastRatios(): { text: string; ratio: number | undefined }[] {
    const background = parseCssColor(this.contrastBackground);
    return this.marks.map((mark) => {
      const foreground = parseCssColor(mark.color);
      return {
        text: mark.label,
        ratio:
          foreground && background
            ? Math.round(contrastRatio(foreground, background) * 100) / 100
            : undefined,
      };
    });
  }
  private paletteColor(index: number, t: number, grouped: boolean): string {
    if (this.palette === 'default') return seriesColor(grouped ? index : 0);
    const colours = PALETTES[this.palette]!;
    if (this.palette === 'sequential')
      return colours[
        Math.min(colours.length - 1, Math.floor((1 - t) * colours.length))
      ]!;
    return colours[index % colours.length]!;
  }
  protected override legendKey(mark: WarChartMark): string {
    return mark.series ?? mark.key;
  }
  protected override describe(mark: WarChartMark): string {
    const host = getWordCloudHost(this);
    const w = mark.raw as WarWordCloudWord;
    const rank =
      host.entries.findIndex((e) => host.fold(e.text) === mark.key) + 1;
    return `${mark.label}: ${this.formatValue(mark.value)}${mark.percent === undefined ? '' : `, ${this.formatPercent(mark.percent)}`}, rank ${rank}${w.category ? `, ${w.category}` : ''}${this.delta(mark)}`;
  }
  protected override compareValue(mark: WarChartMark): number | undefined {
    const host = getWordCloudHost(this);
    if (!this.compareData) return undefined;
    const before = this.compareData.find(
      (r) => host.fold(getString(field(r, this.labelField))) === mark.key,
    );
    return before
      ? (toNumber(field(before, this.valueField)) ?? undefined)
      : undefined;
  }
  protected override tooltipContent(mark: WarChartMark): unknown {
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }
  override getTableData(): WarChartTableData {
    const text = this.text;
    const compare = !!this.compareData;
    return {
      header: [
        text.item,
        text.value,
        text.share,
        ...(compare ? [text.previous] : []),
      ],
      rows: this.visible().map((m) => ({
        key: m.key,
        datum: m.raw,
        category: m.series ? `${m.series} · ${m.label}` : m.label,
        values: [
          m.value,
          Math.round((m.percent ?? 0) * 100) / 100,
          ...(compare ? [this.compareValue(m) ?? null] : []),
        ],
      })),
    };
  }
}
