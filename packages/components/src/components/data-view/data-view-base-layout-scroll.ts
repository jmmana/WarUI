import { resolveGap, parseRatio, mediaBox, getLayout, setLayout } from './data-view-facets-search-layout.js';
import { layoutSwitcherTemplate, scheduleMasonry } from './data-view-masonry-strip-index.js';
import { getDataViewHost } from './data-view-host.js';
import type {
  WarDataViewItem,
  WarDataViewTemplateResult,
  WarDataViewLayout,
} from './types.js';
import { nothing } from 'lit';
import { packMasonry, stripEl, syncStrip, stripScrolled, stripBehavior, stripPage } from './data-view-masonry-strip-index.js';
import { DataViewSearchEmptyBase } from './data-view-base-search-empty.js';

/** Holds the gap, media box, layout switching, masonry, strip and scroll handling of the data view. */
export class DataViewLayoutScrollBase extends DataViewSearchEmptyBase {
  /** Token or CSS length -> CSS length; invalid or negative falls back to md and warns. */
  resolveGap(value: string | number | undefined): string {
    return resolveGap(getDataViewHost(this), value);
  }

  /** Accepts 'w/h', 'w:h' or a number; returns a CSS aspect-ratio or undefined for none/invalid. */
  parseRatio(value: string | number | undefined): string | undefined {
    return parseRatio(getDataViewHost(this), value);
  }

  protected mediaBox(
    item: WarDataViewItem,
  ): WarDataViewTemplateResult | typeof nothing {
    return mediaBox(getDataViewHost(this), item);
  }

  getLayout(): WarDataViewLayout {
    return getLayout(getDataViewHost(this));
  }

  /** Changes the layout when allowed; returns whether the mode was applied. */
  setLayout(next: WarDataViewLayout, source: 'user' | 'api' = 'api'): boolean {
    return setLayout(getDataViewHost(this), next, source);
  }

  protected layoutSwitcherTemplate():
    WarDataViewTemplateResult | typeof nothing {
    return layoutSwitcherTemplate(getDataViewHost(this));
  }

  protected scheduleMasonry(): void {
    scheduleMasonry(getDataViewHost(this));
  }

  /** Packs the masonry layout (optional feature, loads on first use). */
  packMasonry(): Promise<void> {
    return packMasonry(getDataViewHost(this));
  }

  protected stripEl(): HTMLElement | null {
    return stripEl(getDataViewHost(this));
  }

  protected syncStrip(): void {
    syncStrip(getDataViewHost(this));
  }

  protected stripScrolled(): void {
    stripScrolled(getDataViewHost(this));
  }

  protected stripBehavior(): ScrollBehavior {
    return stripBehavior(getDataViewHost(this));
  }

  /** Scroll one visible page; direction 1 = forward, -1 = back (mirrors in RTL). */
  stripPage(direction: 1 | -1): void {
    stripPage(getDataViewHost(this), direction);
  }
}
