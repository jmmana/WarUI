import { type PropertyValues } from 'lit';
import type * as Corpus from './features/corpus.js';
import { defineWarElement } from '../../base/registration.js';
import { ratingProviderValues, subscribeRatingConfig } from '../rating/rating-config.js';
import { WarChartElement } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { defineFeatures } from '../../base/features.js';
import { wordCloudStyles } from './word-cloud-styles.js';
import { type WarWordCloudPalette, type WarWordCloudHoverEffect, type WarWordCloudVariant, type WarWordCloudLayoutMode, type WarWordCloudWord, type WarWordCloudStats, type WarWordCloudLayoutItem, type WarWordCloudDiagnostic } from './word-cloud-types.js';
import { WarWordCloudBaseLayout } from './word-cloud-base-layout.js';
import { getWordCloudHost } from './word-cloud-host.js';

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
export class WarWordCloud extends WarWordCloudBaseLayout {
  static override styles = [...WarChartElement.styles, wordCloudStyles];

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    corpus: {
      props: { corpus: '' },
      load: () => import('./features/corpus.js'),
    },
  });

  constructor() {
    super();
    this.labelField = 'text';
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

  /** A sentence about the biggest words, in the language of the cloud. */
  getSummary(): string {
    const host = getWordCloudHost(this);
    const locale = this.resolvedLocale;
    const top = host.entries.slice(0, 3).map((w) => w.text);
    const list = new Intl.ListFormat(locale, {
      style: 'long',
      type: 'conjunction',
    }).format(top);
    return `${this.countText(host.entries.length)}. ${top.length ? list : ''}`.trim();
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
    const host = getWordCloudHost(this);
    super.willUpdate(changed);
    if (changed.has('hrefField')) this.linked = !!this.hrefField;
    host.plan();
  }

  protected override updated(changed: PropertyValues): void {
    const host = getWordCloudHost(this);
    super.updated(changed);
    const key = host.signature;
    if (host.layoutDone && key !== host.reportedLayout) {
      host.reportedLayout = key;
      this.emit('layout-complete', { ...host.stats });
    }
  }
}

defineWarElement('word-cloud', WarWordCloud);

declare global {
  interface HTMLElementTagNameMap {
    'war-word-cloud': WarWordCloud;
  }
}

export { type WarWordCloudPalette, type WarWordCloudHoverEffect, type WarWordCloudVariant, type WarWordCloudLayoutMode, type WarWordCloudWord, type WarWordCloudStats, type WarWordCloudLayoutItem, type WarWordCloudDiagnostic } from './word-cloud-types.js';
