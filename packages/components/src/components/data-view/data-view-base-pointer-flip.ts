import { isRtl, getFieldValue, highlightOptions, highlightText } from './data-view-persisted-highlight.js';
import { getDataViewHost } from './data-view-host.js';
import type {
  WarDataViewItem,
  WarDataViewHighlight,
  WarDataViewTemplateResult,
} from './types.js';
import { updated } from './data-view-flip-media-hooks.js';
import { DataViewResponsivePersistBase } from './data-view-base-responsive-persist.js';

/** Holds the direction, pointer, custom layout, highlight, flip animation and media observing of the data view. */
export class DataViewPointerFlipBase extends DataViewResponsivePersistBase {
  /** Resolved direction: dir='auto' inherits from the nearest ancestor. */
  isRtl(): boolean {
    return isRtl(getDataViewHost(this));
  }

  /** Resolves a mapped field: dotted paths with array indexes ('media.0.url') or an accessor; null-safe. */
  getFieldValue(item: WarDataViewItem, field: string): unknown {
    return getFieldValue(getDataViewHost(this), item, field);
  }

  protected highlightOptions(): Required<WarDataViewHighlight> & {
    on: boolean;
  } {
    return highlightOptions(getDataViewHost(this));
  }

  /** Wraps matches of the query terms in mark elements; text nodes only. */
  highlightText(
    text: string,
    query: string = this.searchText,
  ): WarDataViewTemplateResult {
    return highlightText(getDataViewHost(this), text, query);
  }

  protected override updated(): void {
    updated(getDataViewHost(this));
  }
}
