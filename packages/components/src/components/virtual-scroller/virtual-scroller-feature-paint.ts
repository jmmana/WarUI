import { html, nothing } from 'lit';
import { loadFeature } from '../../base/features.js';
import { VirtualScrollerItemsRender } from './virtual-scroller-items-render.js';
import {
  virtualScrollerAddBuiltInTexts,
  virtualScrollerNeedsTranslations,
} from './virtual-scroller-a11y.js';
import type * as Translations from './features/translations.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/**
 * Holds a render until the features its picture needs have loaded, so it never
 * shows half built and then jumps. A failed load releases it with a Retry.
 */
export abstract class VirtualScrollerFeaturePaint extends VirtualScrollerItemsRender {
  /** Features whose load failed; they no longer hold the paint until Retry. */
  private readonly failedFeatures = new Set<string>();

  protected override scheduleUpdate(): void | Promise<unknown> {
    const missing = this.listNeededFeatures().filter(
      (name) => !this.failedFeatures.has(name) && !this.feature(name),
    );
    if (!missing.length) return super.scheduleUpdate();
    return Promise.all(missing.map((name) => this.loadPaintFeature(name))).then(
      () => super.scheduleUpdate(),
    );
  }

  /** The features the current properties need before they can be drawn. */
  private listNeededFeatures(): string[] {
    const needed: [string, boolean][] = [
      ['grid', this.layout === 'grid'],
      ['rail', this.indexRail],
      ['reorder', this.reorderable],
      ['translations', virtualScrollerNeedsTranslations(this.language)],
    ];
    return needed.filter(([, on]) => on).map(([name]) => name);
  }

  /** Loads one of them and remembers a failure. */
  private async loadPaintFeature(name: string): Promise<void> {
    const loaded = await loadFeature<Partial<typeof Translations>>(
      this,
      name,
    ).catch(() => undefined);
    if (!loaded) this.failedFeatures.add(name);
    else if (loaded.texts) virtualScrollerAddBuiltInTexts(loaded.texts);
  }

  protected override renderFeatureFailure():
    WarVirtualScrollerTemplateResult | typeof nothing {
    const failed = this.listNeededFeatures().some((name) =>
      this.failedFeatures.has(name),
    );
    if (!failed) return nothing;
    return html`<div
      class="state"
      part="error"
      role="alert"
      data-kind="featureerror"
    >
      ${this.t('failed')}
      <button
        type="button"
        @click=${() => {
          this.failedFeatures.clear();
          this.requestUpdate();
        }}
      >
        ${this.t('retry')}
      </button>
    </div>`;
  }
}
