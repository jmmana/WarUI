import {
  css,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type SVGTemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
  ratingProviderValues,
  subscribeRatingConfig,
} from '../rating/rating-config.js';
import {
  field,
  seriesColor,
  toNumber,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type {
  WarChartMark,
  WarChartTableData,
} from '../chart-kit/chart-types.js';
import { contrastRatio, ensureContrast, parseCssColor } from './word-contrast.js';
import {
  anglesFor,
  placeWords,
  WordIndex,
  type WarWordCloudOverflow,
  type WarWordCloudRotation,
  type WarWordCloudScale,
  type WarWordCloudShape,
  type WarWordCloudSpiral,
  type WordPlacement,
} from './word-layout.js';

export type WarWordCloudPalette =
  'default' | 'categorical' | 'sequential' | 'sentiment' | 'monochrome';
export type WarWordCloudHoverEffect = 'highlight' | 'scale' | 'none';
export type WarWordCloudVariant =
  'default' | 'bordered' | 'borderless' | 'elevated';
export type WarWordCloudLayoutMode = 'unified' | 'clustered';

export interface WarWordCloudWord {
  text: string;
  value: number;
  category?: string;
  delta?: number;
  href?: string;
  [field: string]: unknown;
}

export interface WarWordCloudStats {
  tokens: number;
  unique: number;
  shown: number;
  hidden: number;
  placed: number;
  unplaced: number;
  total: number;
}

export interface WarWordCloudLayoutItem {
  key: string;
  text: string;
  x: number;
  y: number;
  size: number;
  angle: number;
  placed: boolean;
}

export interface WarWordCloudDiagnostic {
  kind: 'no-label' | 'small-text' | 'unplaced';
  message: string;
}

const stopLists: Record<string, string> = {
  en: 'a an and are as at be but by for from has have he her his i if in is it its of on or she that the their they this to was we were will with you your not so than then there these those what which who',
  es: 'a al algo ante con como cual cuando de del desde donde el ella ellos en entre era es esta este esto fue ha la las le les lo los mas me mi muy no nos o para pero por que se si sin sobre su sus te tu un una uno y ya',
  de: 'aber als am an auch auf aus bei bin bis da das dass dem den der des die ein eine einen er es für hat ich ihr im in ist mit nicht noch nur oder sich sie sind und von war wir zu',
};

const cursive =
  /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u;

const mix = (token: string, share: number) =>
  `color-mix(in srgb, var(--war-color-${token}) ${share}%, var(--war-color-surface))`;

const palettes: Record<string, string[]> = {
  categorical: [
    'primary',
    'success',
    'warning',
    'danger',
    'info',
    'secondary',
  ].map((t) => `var(--war-color-${t})`),
  sequential: [100, 82, 64, 48, 36].map((n) => mix('primary', n)),
  sentiment: [
    'var(--war-color-danger)',
    'var(--war-color-warning)',
    mix('on-surface', 55),
    'var(--war-color-info)',
    'var(--war-color-success)',
  ],
  monochrome: [100, 80, 62, 46].map((n) => mix('on-surface', n)),
};

const str = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

let context: CanvasRenderingContext2D | null | undefined;
function measureWith(family: string, weight: number) {
  return (text: string, size: number): number => {
    if (context === undefined) {
      try {
        context = document.createElement('canvas').getContext('2d');
      } catch {
        context = null;
      }
    }
    if (context && typeof context.measureText === 'function') {
      context.font = `${weight} ${size}px ${family}`;
      const width = context.measureText(text).width;
      if (width > 0) return width;
    }
    return [...text].length * size * 0.56;
  };
}

/**
 * Word cloud: words sized by weight and placed along a spiral without
 * overlaps. Words come from `data` or `words` (`{ text, value }`) or from raw
 * prose in `corpus`. The same seed always gives the same picture.
 *
 * @element war-word-cloud
 * @fires {CustomEvent} war-item-click - A word was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a word.
 * @fires {CustomEvent} war-item-menu - Context menu of a word was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A category is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-layout-complete - Words were placed; the detail counts them.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the cloud.
 * @slot toolbar - Controls between the header and the cloud.
 * @slot footer - Content below the cloud.
 * @csspart mark - One word.
 * @csspart word - The text of a word.
 * @csspart plot - The drawing area.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First category colour (up to 12).
 */
export class WarWordCloud extends WarChartElement {
  static override styles = [
    ...WarChartElement.styles,
    css`
      :host([variant='bordered']) {
        border: 1px solid var(--war-color-border);
        border-radius: 8px;
        padding: 0.5rem;
      }
      :host([variant='elevated']) {
        box-shadow: 0 2px 10px
          color-mix(in srgb, var(--war-color-on-surface) 22%, transparent);
        border-radius: 8px;
        padding: 0.5rem;
      }
      :host([hover-effect='scale']) .mark:hover .word,
      :host([hover-effect='scale']) .mark:focus-visible .word {
        font-size: 1.12em;
      }
      :host([hover-effect='highlight']) .mark:hover .word {
        text-decoration: underline;
      }
      @media print {
        :host {
          display: block;
          break-inside: avoid;
          color: CanvasText;
          background: Canvas;
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        :host([variant='elevated']) {
          box-shadow: none;
        }
        slot[name='toolbar'],
        .player,
        .controls {
          display: none;
        }
        .mark {
          transition: none;
        }
      }
      :host([animated]) .mark {
        transition: transform 0.4s ease;
      }
      .mark .shape.word {
        stroke: none;
      }
      .mark.selected .shape.word {
        text-decoration: underline;
        stroke: var(--war-color-on-surface);
        stroke-width: 0.6px;
      }
      .mark:focus-visible .shape.word {
        text-decoration: underline;
        stroke: var(--war-focus-ring-color, var(--war-color-focus-ring));
        stroke-width: 1px;
      }
      .word {
        cursor: default;
        font-family: var(--war-wc-font-family, inherit);
        letter-spacing: var(--war-wc-letter-spacing, normal);
      }
      :host([linked]) .word {
        cursor: pointer;
      }
    `,
  ];

  static override properties: PropertyDeclarations = {
    words: { attribute: false },
    corpus: { type: String },
    categoryField: { type: String, attribute: 'category-field' },
    deltaField: { type: String, attribute: 'delta-field' },
    hrefField: { type: String, attribute: 'href-field' },
    scale: { type: String },
    removeStopWords: { type: Boolean, attribute: 'remove-stop-words' },
    stopWords: { attribute: false },
    includeWords: { attribute: false },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    foldDiacritics: { type: Boolean, attribute: 'fold-diacritics' },
    mergeDuplicates: { type: Boolean, attribute: 'merge-duplicates' },
    ngramSize: { type: Number, attribute: 'ngram-size' },
    maxWords: { type: Number, attribute: 'max-words' },
    minWeight: { type: Number, attribute: 'min-weight' },
    spiral: { type: String },
    padding: { type: Number },
    collisionMode: { type: String, attribute: 'collision-mode' },
    rotationMode: { type: String, attribute: 'rotation-mode' },
    angles: { attribute: false },
    rotationProbability: { type: Number, attribute: 'rotation-probability' },
    shape: { type: String },
    overflowStrategy: { type: String, attribute: 'overflow-strategy' },
    centerX: { type: Number, attribute: 'center-x' },
    centerY: { type: Number, attribute: 'center-y' },
    anchorWord: { type: String, attribute: 'anchor-word' },
    minFontSize: { type: Number, attribute: 'min-font-size' },
    maxFontSize: { type: Number, attribute: 'max-font-size' },
    fontSizeStep: { type: Number, attribute: 'font-size-step' },
    minFontWeight: { type: Number, attribute: 'min-font-weight' },
    maxFontWeight: { type: Number, attribute: 'max-font-weight' },
    lineHeight: { type: Number, attribute: 'line-height' },
    fontFamily: { type: String, attribute: 'font-family' },
    animated: { type: Boolean, reflect: true },
    layoutMode: { type: String, attribute: 'layout-mode' },
    seed: { type: Number },
    palette: { type: String },
    enforceContrast: { type: Boolean, attribute: 'enforce-contrast' },
    minContrastRatio: { type: Number, attribute: 'min-contrast-ratio' },
    contrastBackground: { attribute: 'contrast-background' },
    colorFn: { attribute: false },
    wordDecorator: { attribute: false },
    showDelta: { type: Boolean, attribute: 'show-delta' },
    hoverEffect: { type: String, attribute: 'hover-effect', reflect: true },
    variant: { type: String, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only' },
    linked: { type: Boolean, reflect: true },
    editVersion: { state: true },
  };

  /** Same as `data`; wins over it when set. */
  declare words: WarWordCloudWord[] | undefined;
  /** Raw prose; words are counted from it instead of `data`. */
  declare corpus: string;
  declare categoryField: string;
  declare deltaField: string;
  /** Field holding a link opened when the word is activated. */
  declare hrefField: string;
  declare scale: WarWordCloudScale;
  declare removeStopWords: boolean;
  declare stopWords: string[];
  /** When set, only these words are kept. */
  declare includeWords: string[] | undefined;
  declare caseSensitive: boolean;
  declare foldDiacritics: boolean;
  declare mergeDuplicates: boolean;
  /** Counts runs of this many words in `corpus`. */
  declare ngramSize: number;
  declare maxWords: number;
  declare minWeight: number;
  declare spiral: WarWordCloudSpiral;
  declare padding: number;
  /** `hull` tests the turned outline of a word, `box` its straight bounding box. */
  declare collisionMode: 'box' | 'hull';
  declare rotationMode: WarWordCloudRotation;
  declare angles: number[] | undefined;
  /** Chance that a word is turned, from 0 to 1. */
  declare rotationProbability: number;
  declare shape: WarWordCloudShape;
  declare overflowStrategy: WarWordCloudOverflow;
  declare centerX: number;
  declare centerY: number;
  /** Word placed first, in the middle. */
  declare anchorWord: string;
  declare minFontSize: number;
  declare maxFontSize: number;
  declare fontSizeStep: number;
  declare minFontWeight: number;
  declare maxFontWeight: number;
  declare lineHeight: number;
  declare fontFamily: string;
  declare animated: boolean;
  declare layoutMode: WarWordCloudLayoutMode;
  declare seed: number;
  declare palette: WarWordCloudPalette;
  /** Darken or lighten word colours that are literal values until they reach `minContrastRatio` on `contrastBackground`. */
  declare enforceContrast: boolean;
  declare minContrastRatio: number;
  /** The surface the words are drawn on, for example `rgb(255, 255, 255)`. */
  declare contrastBackground: string;
  declare colorFn:
    ((word: WarWordCloudWord, index: number) => string) | undefined;
  declare wordDecorator: ((word: WarWordCloudWord) => string) | undefined;
  declare showDelta: boolean;
  declare hoverEffect: WarWordCloudHoverEffect;
  declare variant: WarWordCloudVariant;
  /** Words can be hovered but not selected or opened. */
  declare readOnly: boolean;
  declare linked: boolean;
  declare private editVersion: number;

  private entries: WarWordCloudWord[] = [];
  private stats: WarWordCloudStats = {
    tokens: 0,
    unique: 0,
    shown: 0,
    hidden: 0,
    placed: 0,
    unplaced: 0,
    total: 0,
  };
  private placements = new Map<string, WordPlacement>();
  private signature = '';
  private categories: string[] = [];

  constructor() {
    super();
    this.labelField = 'text';
    this.categoryField = 'category';
    this.deltaField = 'delta';
    this.hrefField = '';
    this.corpus = '';
    this.scale = 'sqrt';
    this.removeStopWords = false;
    this.stopWords = [];
    this.caseSensitive = false;
    this.foldDiacritics = false;
    this.mergeDuplicates = true;
    this.ngramSize = 1;
    this.maxWords = 150;
    this.minWeight = 0;
    this.spiral = 'archimedean';
    this.padding = 2;
    this.collisionMode = 'box';
    this.rotationMode = 'orthogonal';
    this.rotationProbability = 0.25;
    this.shape = 'ellipse';
    this.overflowStrategy = 'shrink';
    this.centerX = 0;
    this.centerY = 0;
    this.anchorWord = '';
    this.minFontSize = 12;
    this.maxFontSize = 56;
    this.fontSizeStep = 0;
    this.minFontWeight = 400;
    this.maxFontWeight = 700;
    this.lineHeight = 1.05;
    this.fontFamily = '';
    this.animated = false;
    this.layoutMode = 'unified';
    this.seed = 1;
    this.palette = 'default';
    this.enforceContrast = false;
    this.minContrastRatio = 4.5;
    this.contrastBackground = '';
    this.showDelta = false;
    this.hoverEffect = 'highlight';
    this.variant = 'default';
    this.readOnly = false;
    this.linked = false;
    this.editVersion = 0;
    this.legend = 'none';
    this.height = 320;
    this.constructed = true;
  }

  /** Properties the page set itself; a `<war-ui-config>` provider never overrides them. */
  private readonly explicit = new Set<string>();
  private constructed = false;
  private applyingProvider = false;

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: Parameters<WarChartElement['requestUpdate']>[2],
  ): void {
    if (
      this.constructed &&
      !this.applyingProvider &&
      typeof name === 'string' &&
      ['locale', 'theme', 'density'].includes(name)
    )
      this.explicit.add(name);
    super.requestUpdate(name, oldValue, options);
  }

  private readonly applyProvider = (): void => {
    const values = ratingProviderValues(this) as unknown as Record<string, unknown>;
    this.applyingProvider = true;
    for (const key of ['locale', 'theme', 'density'] as const) {
      const value = values[key];
      if (this.explicit.has(key) || typeof value !== 'string') continue;
      (this as unknown as Record<string, unknown>)[key] = value;
    }
    this.applyingProvider = false;
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.applyProvider();
    this.disposables.add(subscribeRatingConfig(this.applyProvider));
  }

  private wordIndex: WordIndex | undefined;

  /** The word under a point, found through a quadtree; coordinates are those of `getLayoutItems()`. */
  wordAt(x: number, y: number): string | undefined {
    this.wordIndex ??= WordIndex.from(this.placements.values());
    const key = this.wordIndex.queryPoint(x, y);
    return key === undefined
      ? undefined
      : this.entries.find((w) => this.fold(w.text) === key)?.text;
  }

  /** True when two placed words overlap, judged by their boxes. */
  hasOverlaps(): boolean {
    const placed = [...this.placements.values()].filter((p) => p.placed);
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

  private tokens(): string[] {
    const locale = this.resolvedLocale;
    const base = locale.split('-')[0]!;
    const stops = new Set([
      ...(this.removeStopWords
        ? (stopLists[base] ?? stopLists['en']!).split(' ')
        : []),
      ...this.stopWords.map((w) => this.fold(w)),
    ]);
    const raw: string[] = [];
    const Segmenter = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
    if (Segmenter) {
      for (const s of new Segmenter(locale, { granularity: 'word' }).segment(
        this.corpus,
      ))
        if (s.isWordLike) raw.push(s.segment);
    } else {
      for (const m of this.corpus.matchAll(/[\p{L}\p{N}']+/gu)) raw.push(m[0]);
    }
    const kept = raw.filter((w) => !stops.has(this.fold(w)));
    if (this.ngramSize < 2) return kept;
    const grams: string[] = [];
    for (let i = 0; i + this.ngramSize <= kept.length; i++)
      grams.push(kept.slice(i, i + this.ngramSize).join(' '));
    return grams;
  }

  private collect(records: unknown[]): WarWordCloudWord[] {
    this.stats.tokens = 0;
    const list: WarWordCloudWord[] = [];
    if (this.corpus) {
      const tokens = this.tokens();
      this.stats.tokens = tokens.length;
      const counts = new Map<string, WarWordCloudWord>();
      for (const t of tokens) {
        const key = this.fold(t);
        const have = counts.get(key);
        if (have) have.value += 1;
        else counts.set(key, { text: t, value: 1 });
      }
      return [...counts.values()];
    }
    for (const raw of this.words ?? records) {
      const pair = Array.isArray(raw) ? raw : null;
      const text = str(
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
        category: str(field(raw, this.categoryField)) || undefined,
        delta: toNumber(field(raw, this.deltaField)) ?? undefined,
        href: str(field(raw, this.hrefField)) || undefined,
      });
    }
    this.stats.tokens = list.length;
    return list;
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    let list = this.collect(records);
    if (this.mergeDuplicates) {
      const merged = new Map<string, WarWordCloudWord>();
      for (const w of list) {
        const key = this.fold(w.text);
        const have = merged.get(key);
        if (have) have.value += w.value;
        else merged.set(key, { ...w });
      }
      list = [...merged.values()];
    }
    this.stats.unique = list.length;
    if (this.includeWords) {
      const allow = new Set(this.includeWords.map((w) => this.fold(w)));
      list = list.filter((w) => allow.has(this.fold(w.text)));
    }
    list = list.filter((w) => w.value >= this.minWeight);
    list.sort((a, b) => b.value - a.value);
    const all = list.length;
    list = list.slice(0, this.maxWords);
    this.stats.shown = list.length;
    this.stats.hidden = Math.max(0, this.stats.unique - list.length);
    this.stats.total = list.reduce((s, w) => s + w.value, 0);
    this.entries = list;
    this.categories = [
      ...new Set(list.flatMap((w) => (w.category ? [w.category] : []))),
    ];
    if (all > this.maxWords)
      this.emit('data-warning', {
        warnings: [`${all - this.maxWords} words were left out by maxWords`],
      });
    const values = list.map((w) => w.value);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, max);
    const marks = list.map((w, index): WarChartMark => {
      const cat = w.category ? this.categories.indexOf(w.category) : -1;
      const mark: WarChartMark = {
        key: this.fold(w.text),
        label: w.text,
        value: w.value,
        percent: this.stats.total
          ? (w.value / this.stats.total) * 100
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
    });
    return this.sort === 'none' ? marks : this.sortMarks(marks);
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
    const colours = palettes[this.palette]!;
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
    const w = mark.raw as WarWordCloudWord;
    const rank =
      this.entries.findIndex((e) => this.fold(e.text) === mark.key) + 1;
    return `${mark.label}: ${this.formatValue(mark.value)}${mark.percent === undefined ? '' : `, ${this.formatPercent(mark.percent)}`}, rank ${rank}${w.category ? `, ${w.category}` : ''}${this.delta(mark)}`;
  }

  protected override compareValue(mark: WarChartMark): number | undefined {
    if (!this.compareData) return undefined;
    const before = this.compareData.find(
      (r) => this.fold(str(field(r, this.labelField))) === mark.key,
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

  // API

  getStats(): WarWordCloudStats {
    return { ...this.stats };
  }

  /** Every word with its place; words that did not fit have `placed: false`. */
  getLayoutItems(): WarWordCloudLayoutItem[] {
    return this.entries.map((w) => {
      const p = this.placements.get(this.fold(w.text));
      return {
        key: this.fold(w.text),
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
    const text = this.fold(query.trim());
    this.highlightKeys = text
      ? this.marks.filter((m) => m.key.includes(text)).map((m) => m.key)
      : [];
    return this.highlightKeys;
  }

  /** Adds words, adding to the value of words that exist. */
  appendWords(more: WarWordCloudWord[]): void {
    const base = [...(this.words ?? (this.data as WarWordCloudWord[]))];
    for (const w of more) {
      const at = base.findIndex((b) => this.fold(b.text) === this.fold(w.text));
      if (at >= 0)
        base[at] = { ...base[at]!, value: base[at]!.value + w.value };
      else base.push(w);
    }
    this.words = base;
  }

  /** Sets the value of one word, adding it when it is new. */
  upsertWord(word: WarWordCloudWord): void {
    const base = [...(this.words ?? (this.data as WarWordCloudWord[]))];
    const at = base.findIndex(
      (b) => this.fold(b.text) === this.fold(word.text),
    );
    if (at >= 0) base[at] = { ...base[at]!, ...word };
    else base.push(word);
    this.words = base;
  }

  /** Draws the cloud again with another random start. */
  reseed(seed = Math.floor(Math.random() * 1e6)): void {
    this.seed = seed;
  }

  exportData(format: 'json' | 'csv' = 'json'): string {
    return format === 'csv'
      ? this.toCSV()
      : JSON.stringify(
          this.entries.map(({ text, value, category }) => ({
            text,
            value,
            category,
          })),
          null,
          2,
        );
  }

  /** The cloud as a standalone SVG document. */
  exportSvg(): string {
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

  /** A sentence about the biggest words, in the language of the cloud. */
  getSummary(): string {
    const locale = this.resolvedLocale;
    const top = this.entries.slice(0, 3).map((w) => w.text);
    const list = new Intl.ListFormat(locale, {
      style: 'long',
      type: 'conjunction',
    }).format(top);
    return `${this.countText(this.entries.length)}. ${top.length ? list : ''}`.trim();
  }

  protected override activate(mark: WarChartMark, extend = false): void {
    if (this.readOnly) return;
    const href = (mark.raw as WarWordCloudWord).href;
    if (
      href &&
      this.emit('item-click', this.detail(mark), { cancelable: true })
    ) {
      window.open(href, '_blank', 'noopener');
      return;
    }
    super.activate(mark, extend);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('hrefField')) this.linked = !!this.hrefField;
    this.plan();
  }

  private plan(): void {
    const box = this.box();
    const marks = this.visible();
    const family = this.fontFamily || 'system-ui, sans-serif';
    const signature = JSON.stringify([
      marks.map((m) => [m.key, m.value, m.series]),
      box,
      this.shape,
      this.spiral,
      this.padding,
      this.collisionMode,
      this.density,
      this.seed,
      this.minFontSize,
      this.maxFontSize,
      this.fontSizeStep,
      this.scale,
      this.rotationMode,
      this.angles,
      this.rotationProbability,
      this.lineHeight,
      this.overflowStrategy,
      this.centerX,
      this.centerY,
      this.anchorWord,
      this.layoutMode,
      this.direction,
      family,
      this.maxFontWeight,
      this.showDelta,
    ]);
    if (signature === this.signature) return;
    this.signature = signature;
    const clusters =
      this.layoutMode === 'clustered' ? this.categories.length : 1;
    const placed = placeWords(
      marks.map((m) => {
        const w = m.raw as WarWordCloudWord;
        return {
          key: m.key,
          text: m.label,
          value: m.value,
          cluster: Math.max(0, this.categories.indexOf(w.category ?? '')),
          upright: cursive.test(m.label),
          extra: this.showDelta && w.delta ? this.minFontSize : 0,
        };
      }),
      {
        width: box.width,
        height: box.height,
        shape: this.shape,
        spiral: this.spiral,
        collisionMode: this.collisionMode,
        padding: Math.max(
          0,
          this.padding +
            (this.density === 'compact'
              ? -1
              : this.density === 'comfortable'
                ? 4
                : 0),
        ),
        seed: this.seed,
        minFontSize: this.minFontSize,
        maxFontSize: this.maxFontSize,
        fontSizeStep: this.fontSizeStep,
        scale: this.scale,
        angles: anglesFor(this.rotationMode, this.angles),
        rotationProbability:
          this.rotationMode === 'horizontal'
            ? 0
            : this.rotationMode === 'vertical'
              ? 1
              : this.rotationProbability,
        lineHeight: this.lineHeight,
        overflow: this.overflowStrategy,
        centerX: this.centerX,
        centerY: this.centerY,
        anchor: this.fold(this.anchorWord),
        clusters,
        rtl: this.direction === 'rtl',
        measure: measureWith(family, this.maxFontWeight),
      },
    );
    this.placements = new Map(placed.map((p) => [p.key, p]));
    this.wordIndex = undefined;
    this.stats.placed = placed.filter((p) => p.placed).length;
    this.stats.unplaced = placed.length - this.stats.placed;
    this.layoutDone = true;
  }

  private layoutDone = false;
  private reportedLayout = '';

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const key = this.signature;
    if (this.layoutDone && key !== this.reportedLayout) {
      this.reportedLayout = key;
      this.emit('layout-complete', { ...this.stats });
    }
  }

  private box(): ChartBox {
    return this.plotBox();
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const values = marks.map((m) => m.value);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, max);
    const family = this.fontFamily || undefined;
    return [
      svg`<clipPath id="${this.uid}-clip"><rect width=${box.width} height=${box.height}></rect></clipPath>`,
      svg`<g clip-path=${this.overflowStrategy === 'clip' ? `url(#${this.uid}-clip)` : ''}>${marks.flatMap(
        (mark, i) => {
          const p = this.placements.get(mark.key);
          if (!p?.placed) return [];
          const w = mark.raw as WarWordCloudWord;
          const weight = Math.round(
            this.minFontWeight +
              ((mark.value - min) / (max - min || 1)) *
                (this.maxFontWeight - this.minFontWeight),
          );
          const arrow =
            this.showDelta && w.delta ? (w.delta > 0 ? ' ▲' : ' ▼') : '';
          const badge = this.wordDecorator?.(w) ?? '';
          return [
            this.mark(
              mark,
              i,
              svg`<text class="shape word" part="word" text-anchor="middle" dominant-baseline="central"
              style="font-size:${p.size}px;font-weight:${weight};fill:${this.fill(mark, i)};${family ? `font-family:${family};` : ''}"
              >${mark.label}${arrow ? svg`<tspan style="fill:${(w.delta ?? 0) > 0 ? 'var(--war-color-success)' : 'var(--war-color-danger)'};font-size:0.6em" aria-hidden="true">${arrow}</tspan>` : ''}${badge ? svg`<tspan style="font-size:0.55em;opacity:.7" aria-hidden="true"> ${badge}</tspan>` : ''}</text>`,
              `translate(${Math.round(p.x * 10) / 10} ${Math.round(p.y * 10) / 10}) rotate(${p.angle})`,
            ),
          ];
        },
      )}</g>`,
    ];
  }
}

defineWarElement('word-cloud', WarWordCloud);

declare global {
  interface HTMLElementTagNameMap {
    'war-word-cloud': WarWordCloud;
  }
}
